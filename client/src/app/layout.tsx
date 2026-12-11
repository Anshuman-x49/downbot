import type { Metadata } from "next";
import { Alata, Instrument_Sans, Spline_Sans_Mono } from "next/font/google";
import { AuthProvider } from "@/features/auth";
import "./globals.css";

const alata = Alata({
  weight: "400",
  variable: "--font-alata",
  subsets: ["latin"],
});

const instrumentSans = Instrument_Sans({
  style: ["normal", "italic"],
  variable: "--font-instrument-sans",
  subsets: ["latin"],
});

const splineSansMono = Spline_Sans_Mono({
  variable: "--font-spline-sans-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DownBot",
  description: "Sign in or create an account to access your DownBot workspace.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Ignore one-level root/body attribute injections from browser extensions (e.g. cz-shortcut-listen).
    <html
      lang="en"
      suppressHydrationWarning
      className={`${alata.variable} ${instrumentSans.variable} ${splineSansMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-dvh flex flex-col bg-light-surface text-light-on-surface font-body selection:bg-light-primary/20 selection:text-light-on-surface"
      >
        <div aria-hidden="true" className="downbot-grain-overlay" />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
