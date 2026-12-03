"use client";

import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import StorePage from "@/components/layout/StorePage";

const schema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  email: z.string().email("Enter a valid email"),
  topic: z.string().min(1, "Choose a topic"),
  message: z.string().min(10, "Tell us a little more").max(2000),
});

const topics = [
  "Order or delivery",
  "Size or product",
  "Returns",
  "Store visit",
  "Something else",
];

export default function ContactScreen() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", email: "", topic: "Order or delivery", message: "" },
  });

  const onSubmit = (values: z.infer<typeof schema>) => {
    const subject = encodeURIComponent(`MK Store - ${values.topic}`);
    const body = encodeURIComponent(
      `${values.message}\n\n- ${values.name}\n${values.email}`,
    );
    window.location.assign(`mailto:hello@mkstore.com?subject=${subject}&body=${body}`);
    setSent(true);
    toast({
      title: "Opening your email app",
      description: "Send the message from there. We reply to the address you entered.",
      variant: "success",
    });
  };

  return (
    <StorePage
      title="Contact."
      lede="Write to the shop. We reply by email - usually within one working day."
    >
      <div className="mx-auto grid max-w-3xl gap-12 md:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6 text-[15px] leading-relaxed text-[#6e6e73] dark:text-[#a1a1a6]">
          <div>
            <h2 className="text-[15px] font-semibold text-foreground">Email</h2>
            <a href="mailto:hello@mkstore.com" className="text-link hover:underline">
              hello@mkstore.com
            </a>
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-foreground">Shop</h2>
            <p>MK Store</p>
            <p>Accra, Ghana</p>
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-foreground">Hours</h2>
            <p>Monday–Saturday, 9:00–18:00</p>
            <p>Sunday closed</p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <div className="auth-field-group divide-y divide-black/[0.08] dark:divide-white/10">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <FormControl>
                      <Input
                        className="auth-field rounded-none shadow-none focus-visible:ring-0"
                        placeholder="Your name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="px-4 pb-2" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <FormControl>
                      <Input
                        type="email"
                        className="auth-field rounded-none shadow-none focus-visible:ring-0"
                        placeholder="Email"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="px-4 pb-2" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="topic"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <FormControl>
                      <select
                        className="auth-field h-12 w-full rounded-none border-0 bg-transparent px-4 text-[17px] shadow-none outline-none"
                        aria-label="Topic"
                        {...field}
                      >
                        {topics.map((topic) => (
                          <option key={topic} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage className="px-4 pb-2" />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="message"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <textarea
                      rows={6}
                      className="w-full rounded-2xl border-0 bg-[#f5f5f7] px-4 py-3 text-[17px] shadow-none outline-none ring-1 ring-black/[0.06] focus-visible:ring-2 focus-visible:ring-[var(--apple-blue)] dark:bg-[#1d1d1f] dark:ring-white/10"
                      placeholder="How can we help?"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" variant="apple" size="lg" className="h-11 px-8">
              {sent ? "Open email again" : "Write to us"}
            </Button>
          </form>
        </Form>
      </div>
    </StorePage>
  );
}
