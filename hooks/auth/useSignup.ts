"use client";

import { useRouter } from "next/navigation";
import { useSignupMutation } from "@/redux/services/auth/authApiSlice";
import { useToast } from "@/hooks/use-toast";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

const useSignup = () => {
  const [signup, { isLoading }] = useSignupMutation();
  const { toast } = useToast();
  const router = useRouter();

  const handleSignup = async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => {
    try {
      await signup(data).unwrap();

      toast({
        title: "Account created!",
        description: "You are now signed in.",
        variant: "success",
      });

      router.push("/");
    } catch (err: unknown) {
      let message = "Please try again later.";

      if (typeof err === "object" && err !== null) {
        const error = err as FetchBaseQueryError & {
          data?: { message?: string | string[] };
        };

        if (error.data?.message) {
          message = Array.isArray(error.data.message)
            ? error.data.message.join(", ")
            : String(error.data.message);
        }
      }

      toast({
        title: "Signup failed",
        description: message,
        variant: "error",
      });
    }
  };

  return { handleSignup, isLoading };
};

export default useSignup;
