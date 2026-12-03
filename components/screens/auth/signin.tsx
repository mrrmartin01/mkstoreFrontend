"use client";

import Link from "next/link";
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
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useSignin } from "@/hooks/auth";
import { _siteConfig } from "@/config/site";
import AuthShell from "@/components/auth/AuthShell";

const signinSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export default function LoginPreview() {
  const { handleSignin, isLoading } = useSignin();
  const form = useForm<z.infer<typeof signinSchema>>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof signinSchema>) {
    await handleSignin(values.email, values.password);
  }

  return (
    <AuthShell
      title={`Sign in to ${_siteConfig.name}`}
      subtitle="Use your MK Account to manage bag, orders, and checkout."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="auth-field-group divide-y divide-black/[0.08] dark:divide-white/10">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-0">
                  <FormControl>
                    <Input
                      id="email"
                      placeholder="Email or phone number"
                      type="email"
                      autoComplete="email"
                      className="auth-field rounded-none shadow-none focus-visible:ring-0"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="px-4 pb-2" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem className="space-y-0">
                  <FormControl>
                    <PasswordInput
                      id="password"
                      placeholder="Password"
                      autoComplete="current-password"
                      className="auth-field rounded-none shadow-none focus-visible:ring-0"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="px-4 pb-2" />
                </FormItem>
              )}
            />
          </div>

          <Button
            type="submit"
            variant="apple"
            size="lg"
            disabled={isLoading}
            className="h-[44px] w-full text-[17px]"
          >
            {isLoading ? "Signing in…" : "Continue"}
          </Button>
        </form>
      </Form>

      <p className="mt-6 text-center text-[14px]">
        <Link href="/auth/forgot-password" className="text-link hover:underline">
          Forgot password?
        </Link>
      </p>

      <p className="mt-6 text-center text-[14px] text-[#6e6e73] dark:text-[#a1a1a6]">
        Don’t have an MK Account?{" "}
        <Link href="/auth/signup" className="text-link hover:underline">
          Create yours now.
        </Link>
      </p>
    </AuthShell>
  );
}
