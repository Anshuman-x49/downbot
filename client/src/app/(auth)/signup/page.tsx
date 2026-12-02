import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, SignUpForm } from "@/features/auth";

export const metadata: Metadata = {
  title: "Sign Up — DownBot",
  description: "Create your account and start conversing with DownBot.",
};

export default function SignUpPage() {
  return (
    <AuthShell
      eyebrow="DownBot • New Workspace"
      editorialTitle="Start conversing and building with clarity."
      editorialSubtitle="Create your DownBot identity once—protected by hashed refresh sessions and short-lived bearer tokens."
      cardTitle="Create your account"
      cardSubtitle="Start conversing and building with DownBot."
      footer={
        <>
          <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Already have an account?
          </span>
          <Link
            href="/signin"
            className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface underline decoration-light-primary dark:decoration-dark-primary underline-offset-4 hover:text-light-primary dark:hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm transition-colors duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
          >
            Sign in
          </Link>
        </>
      }
    >
      <SignUpForm />
    </AuthShell>
  );
}
