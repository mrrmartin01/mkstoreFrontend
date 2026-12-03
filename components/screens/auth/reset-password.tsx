"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { useResetPasswordMutation } from "@/redux/services/auth/authApiSlice";
import { useToast } from "@/hooks/use-toast";
import AuthShell from "@/components/auth/AuthShell";

const schema = z.object({
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Need an uppercase letter")
    .regex(/[a-z]/, "Need a lowercase letter")
    .regex(/\d/, "Need a number")
    .regex(/[@$!%*?&]/, "Need a special character"),
});

export default function ResetPasswordScreen() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: "" },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    if (!token) {
      toast({
        title: "Missing reset link",
        description: "Request a new password reset email.",
        variant: "error",
      });
      return;
    }
    try {
      await resetPassword({ token, password: values.password }).unwrap();
      toast({
        title: "Password updated",
        description: "Sign in with your new password.",
        variant: "success",
      });
      router.push("/auth/signin");
    } catch (err) {
      const message =
        typeof err === "object" && err && "data" in err
          ? String((err as { data?: { message?: string } }).data?.message ?? "Try again.")
          : "Try again.";
      toast({ title: "Could not reset password", description: message, variant: "error" });
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Use a strong password you have not used here before.">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <PasswordInput
                    autoComplete="new-password"
                    placeholder="New password"
                    className="h-12 rounded-2xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            variant="apple"
            size="lg"
            disabled={isLoading}
            className="h-[44px] w-full text-[17px]"
          >
            {isLoading ? "Saving…" : "Update password"}
          </Button>
        </form>
      </Form>
      <p className="mt-9 text-center text-[14px] text-[#6e6e73]">
        <Link href="/auth/signin" className="text-link hover:underline">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
