"use client";

import { useCallback, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  fetchProfileThunk,
  restoreSessionThunk,
  signInThunk,
  signOutThunk,
  signUpThunk,
} from "../actions/auth.actions";
import {
  selectAuthStatus,
  selectAuthUser,
  selectSessionError,
} from "../slice/authSlice";
import type { SignInInput, SignUpInput, UseAuthResult } from "../types/auth.types";

export function useAuth(): UseAuthResult {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const status = useAppSelector(selectAuthStatus);
  const sessionError = useAppSelector(selectSessionError);

  const signIn = useCallback(
    (input: SignInInput) => dispatch(signInThunk(input)).unwrap(),
    [dispatch],
  );

  const signUp = useCallback(
    (input: SignUpInput) => dispatch(signUpThunk(input)).unwrap(),
    [dispatch],
  );

  const signOut = useCallback(
    () => dispatch(signOutThunk()).unwrap(),
    [dispatch],
  );

  const refreshSession = useCallback(
    () => dispatch(restoreSessionThunk()).unwrap(),
    [dispatch],
  );

  const fetchProfile = useCallback(
    () => dispatch(fetchProfileThunk()).unwrap(),
    [dispatch],
  );

  return useMemo(
    () => ({
      user,
      status,
      sessionError,
      signIn,
      signUp,
      signOut,
      refreshSession,
      fetchProfile,
    }),
    [
      user,
      status,
      sessionError,
      signIn,
      signUp,
      signOut,
      refreshSession,
      fetchProfile,
    ],
  );
}
