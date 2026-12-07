import { NextResponse } from "next/server";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const fail = (error, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return fail("Server is missing GEMINI_API_KEY.", 500);

  let b;
  try { b = await req.json(); } catch { return fail("Invalid request body."); }
  const { mode, examName, examDate, hoursPerDay, syllabus, tasks } = b;
  if (!["generate", "replan"].includes(mode)) return fail("Unknown mode.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(examDate || "")) return fail("A valid exam date is required.");

  const today = new Date().toISOString().slice(0, 10);
  const source =
    mode === "generate"
      ? `Syllabus:\n${String(syllabus || "").slice(0, 8000)}`
      : `These tasks are not finished (some are overdue). Redistribute them:\n${JSON.stringify(
          (tasks || []).map(({ title, subject, minutes, notes }) => ({ title, subject, minutes, notes }))
        ).slice(0, 8000)}`;

  const prompt = `You are a study planner. Today is ${today}. The exam "${examName || "Exam"}" is on ${examDate}.
The student can study ${hoursPerDay || 3} hours per day. Schedule only dates from ${today} up to the day before the exam.
Break topics into small tasks of 20-90 minutes, put harder topics earlier, add revision and a mock test near the end,
and never exceed the daily hour limit. No date may be in the past.
${source}
Return ONLY JSON: {"tasks":[{"title":string,"subject":string,"date":"YYYY-MM-DD","minutes":number,"notes":string}]}`;

  let res;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
      }),
    });
  } catch { return fail("Could not reach the AI service.", 502); }
  if (!res.ok) return fail(`AI service returned ${res.status}. Check your key and quota.`, 502);

  try {
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    const clean = (parsed.tasks || [])
      .filter((t) => t.title && /^\d{4}-\d{2}-\d{2}$/.test(t.date))
      .map((t) => ({
        title: String(t.title).slice(0, 140),
        subject: String(t.subject || "General").slice(0, 60),
        date: t.date < today ? today : t.date,
        minutes: Math.min(600, Math.max(5, Number(t.minutes) || 45)),
        notes: String(t.notes || "").slice(0, 300),
      }));
    if (!clean.length) return fail("The AI returned no usable tasks. Try again.", 502);
    return NextResponse.json({ tasks: clean });
  } catch { return fail("The AI response could not be read. Try again.", 502); }
}
