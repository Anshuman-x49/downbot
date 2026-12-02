"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useSignInForm } from "../hooks/useSignInForm";
import { getSafeRedirectPath } from "../utils/auth.utils";
import { MailIcon } from "./AuthIcons";
import { PasswordField } from "./PasswordField";
import { PrimaryPillButton } from "./PrimaryPillButton";
import { SocialAuthButtons } from "./SocialAuthButtons";
import { TextField } from "./TextField";

function SignInQuerySync({
  onSync,
}: {
  onSync: (params: { nextPath: string; oauthError: string | null }) => void;
}) {
  const searchParams = useSearchParams();
  const nextPath = getSafeRedirectPath(
    searchParams.get("next") ?? searchParams.get("redirect"),
    "/conversation",
  );
  const oauthError =
    searchParams.get("error") === "google"
      ? "Google sign-in could not be completed. Please try again or continue with email."
      : null;

  useEffect(() => {
    onSync({ nextPath, oauthError });
  }, [nextPath, oauthError, onSync]);

  return null;
}

export function SignInForm() {
  const {
    register,
    errors,
    isSubmitting,
    formError,
    forgotNotice,
    toggleForgotNotice,
    syncQueryParams,
    handleSignIn,
  } = useSignInForm();

  return (
    <>
      <Suspense fallback={null}>
        <SignInQuerySync onSync={syncQueryParams} />
      </Suspense>

      <SocialAuthButtons />

      <div className="flex items-center gap-gutter-md">
        <div className="h-px flex-1 bg-black/[0.07] dark:bg-white/[0.08]" />
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          or continue with email
        </span>
        <div className="h-px flex-1 bg-black/[0.07] dark:bg-white/[0.08]" />
      </div>

      <form
        onSubmit={handleSignIn}
        noValidate
        className="flex flex-col gap-gutter-lg"
      >
        {formError && (
          <div
            role="alert"
            className="rounded-xl px-gutter-md py-gutter-sm bg-light-error-container/70 dark:bg-dark-error-container/40 ring-1 ring-light-error/30 dark:ring-dark-error/40 font-body text-body-md text-light-on-error-container dark:text-dark-on-error-container"
          >
            {formError}
          </div>
        )}

        <TextField
          id="signin-email"
          label="Email address"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="name@company.com"
          leadingIcon={<MailIcon className="w-4 h-4" />}
          error={errors.email?.message}
          {...register("email", {
            required: "Email address is required",
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: "Enter a valid email address",
            },
          })}
        />

        <PasswordField
          id="signin-password"
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          labelRight={
            <button
              type="button"
              onClick={toggleForgotNotice}
              className="font-label text-label-sm text-light-on-surface dark:text-dark-on-surface underline decoration-light-primary dark:decoration-dark-primary underline-offset-4 hover:text-light-primary dark:hover:text-dark-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-sm transition-colors duration-[250ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
            >
              Forgot password?
            </button>
          }
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 6,
              message: "Password must be at least 6 characters",
            },
          })}
        />

        {forgotNotice && (
          <p
            role="status"
            className="rounded-xl px-gutter-md py-gutter-sm bg-light-surface-container/90 dark:bg-dark-surface-container-lowest/80 ring-1 ring-light-primary/25 dark:ring-dark-primary/30 font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty"
          >
            Password reset is not configured on this backend yet. Use your
            existing credentials or create a new account.
          </p>
        )}

        <div className="pt-gutter-xs">
          <PrimaryPillButton
            isLoading={isSubmitting}
            loadingLabel="Signing in..."
          >
            Sign in
          </PrimaryPillButton>
        </div>
      </form>
    </>
  );
}
