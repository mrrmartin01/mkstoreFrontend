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
import { useForgotPasswordMutation } from "@/redux/services/auth/authApiSlice";
import { useToast } from "@/hooks/use-toast";
import AuthShell from "@/components/auth/AuthShell";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
});

export default function ForgotPasswordScreen() {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
  const { toast } = useToast();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      await forgotPassword(values).unwrap();
      toast({
        title: "Check your email",
        description: "If an account exists, a reset link is on its way.",
        variant: "success",
      });
    } catch {
      toast({
        title: "Check your email",
        description: "If an account exists, a reset link is on its way.",
        variant: "success",
      });
    }
  };

  return (
    <AuthShell
      title="Forgot your password?"
      subtitle="Enter your email. We will send a reset link if the account exists."
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="Email"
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
            {isLoading ? "Sending…" : "Send reset link"}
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
