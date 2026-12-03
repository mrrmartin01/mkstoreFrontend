"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { _siteConfig } from "@/config/site";
import { mobileNavLinks } from "@/config/storeNav";

type MobileNavProps = {
  isAuthenticated: boolean;
  cartCount: number;
  onSignOut: () => void;
};

const links = mobileNavLinks;

export default function MobileNav({
  isAuthenticated,
  cartCount,
  onSignOut,
}: MobileNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-white hover:bg-white/10 hover:text-white md:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-4" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(100%,20rem)] border-0 p-0">
        <SheetHeader className="border-b px-5 py-4 text-left">
          <SheetTitle className="text-[17px] font-semibold">
            {_siteConfig.name}
          </SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col gap-1 p-3" aria-label="Mobile">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);
            const label =
              link.href === "/cart" && cartCount > 0
                ? `${link.title} (${cartCount})`
                : link.title;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto border-t p-4">
          {isAuthenticated ? (
            <Button
              variant="outline"
              className="w-full"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
            >
              Sign out
            </Button>
          ) : (
            <Button asChild variant="apple" className="w-full">
              <Link href="/auth/signin" onClick={() => setOpen(false)}>
                Sign in
              </Link>
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
