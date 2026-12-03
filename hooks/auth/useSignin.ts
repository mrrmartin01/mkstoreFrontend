"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { useSigninMutation } from "@/redux/services/auth/authApiSlice";
import { isStaffRole, staffHomePath } from "@/types/user";

const useSignin = () => {
  const [signin, { isLoading }] = useSigninMutation();
  const { toast } = useToast();
  const router = useRouter();

  const handleSignin = async (email: string, password: string) => {
    try {
      const session = await signin({ email, password }).unwrap();
      const destination = isStaffRole(session.user.role)
        ? staffHomePath(session.user.role)
        : "/";

      toast({
        title: "Welcome back!",
        description: isStaffRole(session.user.role)
          ? "Opening your staff dashboard."
          : "You are now logged in.",
        variant: "success",
      });

      router.push(destination);
    } catch (err: unknown) {
      let message = "Please try again later.";

      if (typeof err === "object" && err !== null) {
        const error = err as FetchBaseQueryError & {
          data?: { message?: string | string[]; detail?: string };
        };

        if (error.data?.message) {
          message = Array.isArray(error.data.message)
            ? error.data.message.join(", ")
            : String(error.data.message);
        } else if (error.data?.detail) {
          message = String(error.data.detail);
        }
      }

      toast({
        title: "Login failed",
        description: message,
        variant: "error",
      });
    }
  };

  return { handleSignin, isLoading };
};

export default useSignin;
