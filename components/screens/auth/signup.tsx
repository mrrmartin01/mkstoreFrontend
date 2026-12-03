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
import { useSignup } from "@/hooks/auth";
import { _siteConfig } from "@/config/site";
import AuthShell from "@/components/auth/AuthShell";

const signupFormSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
      "Use upper, lower, number, and special character",
    ),
  firstName: z.string().min(1, "First name is required").max(50),
  lastName: z.string().min(1, "Last name is required").max(50),
});

export default function SignupPreview() {
  const { handleSignup, isLoading } = useSignup();

  const form = useForm<z.infer<typeof signupFormSchema>>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      email: "",
      password: "",
      firstName: "",
      lastName: "",
    },
  });

  async function onSubmit(values: z.infer<typeof signupFormSchema>) {
    await handleSignup(values);
  }

  return (
    <AuthShell
      title={`Create your ${_siteConfig.name} Account`}
      subtitle="One account for shopping, orders, and a quieter checkout."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <div className="auth-field-group divide-y divide-black/[0.08] dark:divide-white/10">
            <div className="grid grid-cols-2 divide-x divide-black/[0.08] dark:divide-white/10">
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <FormControl>
                      <Input
                        placeholder="First name"
                        autoComplete="given-name"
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
                name="lastName"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <FormControl>
                      <Input
                        placeholder="Last name"
                        autoComplete="family-name"
                        className="auth-field rounded-none shadow-none focus-visible:ring-0"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="px-4 pb-2" />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="space-y-0">
                  <FormControl>
                    <Input
                      placeholder="name@example.com"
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
                      placeholder="Password"
                      autoComplete="new-password"
                      className="auth-field rounded-none shadow-none focus-visible:ring-0"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage className="px-4 pb-2" />
                </FormItem>
              )}
            />
          </div>

          <p className="px-1 text-[12px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
            Your password must include upper and lower case letters, a number,
            and a special character.
          </p>

          <Button
            type="submit"
            variant="apple"
            size="lg"
            disabled={isLoading}
            className="h-[44px] w-full text-[17px]"
          >
            {isLoading ? "Creating…" : "Continue"}
          </Button>
        </form>
      </Form>

      <p className="mt-9 text-center text-[14px] text-[#6e6e73] dark:text-[#a1a1a6]">
        Already have an {_siteConfig.name} Account?{" "}
        <Link href="/auth/signin" className="text-link hover:underline">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
