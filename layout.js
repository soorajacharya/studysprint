import "./globals.css";
import { StudyProvider } from "@/context/StudyContext";
import Navbar from "@/components/Navbar";

export const metadata = { title: "StudySprint", description: "Turn your syllabus into a day-by-day study plan." };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StudyProvider>
          <Navbar />
          <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>
        </StudyProvider>
      </body>
    </html>
  );
}
