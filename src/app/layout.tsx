import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NOCTHARIS — ELDRAVEN",
  description: "Enter ELDRAVEN, a living reality shaped through discovery, with AETHREN as its foundational intelligence.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
