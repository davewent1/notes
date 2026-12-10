import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grid Goal",
  description: "One big goal, 8 pillars, 64 actions, and a daily check-in.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-slate-50 text-slate-900 antialiased">
        <div className="mx-auto w-full max-w-md px-4 pb-16">{children}</div>
      </body>
    </html>
  );
}
