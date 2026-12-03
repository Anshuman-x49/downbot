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
      className={`${alata.variable} ${instrumentSans.variable} ${splineSansMono.variable} dark h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-dvh flex flex-col bg-light-surface dark:bg-dark-surface-dim text-light-on-surface dark:text-dark-on-surface font-body selection:bg-dark-primary/30 selection:text-dark-on-surface"
      >
        <div aria-hidden="true" className="downbot-grain-overlay" />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
