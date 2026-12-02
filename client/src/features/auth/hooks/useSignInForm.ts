"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { parseApiError } from "@/lib/axios";
import type { SignInInput } from "../types/auth.types";
import { applyParsedApiErrors } from "../utils/auth.utils";
import { useAuth } from "./useAuth";

const SIGN_IN_FIELDS = ["email", "password"] as const;

export function useSignInForm() {
  const router = useRouter();
  const { status, signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [nextPath, setNextPath] = useState("/conversation");
  const [forgotNotice, setForgotNotice] = useState(false);

  const syncQueryParams = useCallback(
    (params: { nextPath: string; oauthError: string | null }) => {
      setNextPath(params.nextPath);
      setOauthError(params.oauthError);
    },
    [],
  );

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(nextPath);
    }
  }, [status, nextPath, router]);

  const form = useForm<SignInInput>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleSignIn = form.handleSubmit(async (values) => {
    setFormError(null);
    setOauthError(null);
    setForgotNotice(false);

    try {
      await signIn({
        email: values.email.trim(),
        password: values.password,
      });
      router.replace(nextPath);
    } catch (error) {
      const parsed = parseApiError(error);
      applyParsedApiErrors(
        parsed,
        SIGN_IN_FIELDS,
        (field, message) => form.setError(field, { message }),
        (message) => setFormError(message),
      );
    }
  });

  return {
    register: form.register,
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    formError: formError ?? oauthError,
    forgotNotice,
    toggleForgotNotice: () => setForgotNotice((prev) => !prev),
    syncQueryParams,
    handleSignIn,
  };
}
