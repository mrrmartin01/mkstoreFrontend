"use client";

import { useEffect, useState } from "react";
import { useAppDispatch } from "@/redux/reduxHook";
import { setAuth, finishInitialLoad, logout } from "@/redux/features/auth/authSlice";
import { useGetUserQuery } from "@/redux/services/auth/authApiSlice";
import {
  clearAuthUser,
  isNetworkAuthError,
  loadAuthUser,
  saveAuthUser,
} from "@/lib/authSession";

function readStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const [token] = useState(() => readStoredToken());
  const hasToken = !!token;

  const { data, error, isError, isSuccess, isFetching } = useGetUserQuery(
    undefined,
    {
      skip: !hasToken,
    },
  );

  // Restore the last known staff/customer profile immediately so POS can
  // mount from IndexedDB while /users/me is unreachable.
  useEffect(() => {
    if (!hasToken) {
      dispatch(finishInitialLoad());
      return;
    }
    const cached = loadAuthUser();
    if (cached) {
      dispatch(setAuth(cached));
    }
  }, [dispatch, hasToken]);

  useEffect(() => {
    if (!hasToken || isFetching) return;

    if (isSuccess && data) {
      saveAuthUser(data);
      dispatch(setAuth(data));
      dispatch(finishInitialLoad());
      return;
    }

    if (isError) {
      if (isNetworkAuthError(error)) {
        const cached = loadAuthUser();
        if (cached) {
          dispatch(setAuth(cached));
          dispatch(finishInitialLoad());
          return;
        }
      }

      localStorage.removeItem("accessToken");
      clearAuthUser();
      dispatch(logout());
      dispatch(finishInitialLoad());
    }
  }, [hasToken, isFetching, isSuccess, isError, data, error, dispatch]);

  return <>{children}</>;
}
