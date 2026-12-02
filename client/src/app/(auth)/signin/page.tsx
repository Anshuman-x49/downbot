import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, SignInForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Sign In — DownBot",
  description: "Sign in to continue to your DownBot workspace.",
};

export default function SignInPage() {
  return (
    <AuthShell
      eyebrow="DownBot • Workspace Access"
      editorialTitle="Intelligence, machined for calm focus."
      editorialSubtitle="Pick up right where your threads left off with encrypted session rotation and instant streaming."
      cardTitle="Welcome back"
      cardSubtitle="Sign in to continue to your DownBot workspace."
      footer={
        <>
          <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Don&apos;t have an account?
          </span>
          <Link
            href="/signup"
            className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface underline decoration-light-primary dark:decoration-dark-primary underline-offset-4 hover:text-light-primary dark:hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm transition-colors duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
          >
            Sign up
          </Link>
        </>
      }
    >
      <SignInForm />
    </AuthShell>
  );
}
