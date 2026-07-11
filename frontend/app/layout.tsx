import React from "react";
import "./globals.css";

export const metadata = {
  title: "Live Quran ASR Portal",
  description: "Continuous real-time automatic speech recognition for Holy Quran verse recitation",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center p-4">
        {children}
      </body>
    </html>
  );
}
