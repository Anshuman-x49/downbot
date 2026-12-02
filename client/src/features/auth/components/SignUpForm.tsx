"use client";

import { useSignUpForm } from "../hooks/useSignUpForm";
import { MailIcon, UserIcon } from "./AuthIcons";
import { PasswordField } from "./PasswordField";
import { PrimaryPillButton } from "./PrimaryPillButton";
import { SocialAuthButtons } from "./SocialAuthButtons";
import { TextField } from "./TextField";

export function SignUpForm() {
  const { register, errors, isSubmitting, formError, handleSignUp } =
    useSignUpForm();

  return (
    <>
      <SocialAuthButtons />

      <div className="flex items-center gap-gutter-md">
        <div className="h-px flex-1 bg-black/[0.07] dark:bg-white/[0.08]" />
        <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          or sign up with email
        </span>
        <div className="h-px flex-1 bg-black/[0.07] dark:bg-white/[0.08]" />
      </div>

      <form
        onSubmit={handleSignUp}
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
          id="signup-name"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Elena Vance"
          leadingIcon={<UserIcon className="w-4 h-4" />}
          error={errors.name?.message}
          {...register("name", {
            setValueAs: (value: string) => value.trim(),
            required: "Full name is required",
            minLength: {
              value: 3,
              message: "Full name must be at least 3 characters",
            },
            maxLength: {
              value: 50,
              message: "Full name must be 50 characters or fewer",
            },
          })}
        />

        <TextField
          id="signup-email"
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
          id="signup-password"
          label="Password"
          autoComplete="new-password"
          placeholder="Create a password"
          hint="At least 8 characters"
          error={errors.password?.message}
          {...register("password", {
            required: "Password is required",
            minLength: {
              value: 8,
              message: "Password must be at least 8 characters",
            },
          })}
        />

        <div className="pt-gutter-xs">
          <PrimaryPillButton
            isLoading={isSubmitting}
            loadingLabel="Creating account..."
          >
            Create account
          </PrimaryPillButton>
        </div>

        <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center text-pretty">
          By creating an account, you agree to our Terms and Privacy Policy.
        </p>
      </form>
    </>
  );
}
