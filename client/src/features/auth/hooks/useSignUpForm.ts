"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { parseApiError } from "@/lib/axios";
import type { SignUpInput } from "../types/auth.types";
import { applyParsedApiErrors } from "../utils/auth.utils";
import { useAuth } from "./useAuth";

const SIGN_UP_FIELDS = ["name", "email", "password"] as const;

export function useSignUpForm() {
  const router = useRouter();
  const { status, signUp } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/conversation");
    }
  }, [status, router]);

  const form = useForm<SignUpInput>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const handleSignUp = form.handleSubmit(async (values) => {
    setFormError(null);

    try {
      await signUp({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
      });
      router.replace("/conversation");
    } catch (error) {
      const parsed = parseApiError(error);
      applyParsedApiErrors(
        parsed,
        SIGN_UP_FIELDS,
        (field, message) => form.setError(field, { message }),
        (message) => setFormError(message),
      );
    }
  });

  return {
    register: form.register,
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    formError,
    handleSignUp,
  };
}
