"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Heart, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import ThemeToggle from "@/context/theme/theme-toggle";
import { useAppSelector } from "@/redux/reduxHook";
import { useGetCart } from "@/hooks/cart";
import { useSignout } from "@/hooks/auth";
import { _siteConfig } from "@/config/site";
import { primaryNavLinks } from "@/config/storeNav";
import MobileNav from "./MobileNav";
import NotificationBell from "@/components/store/NotificationBell";
import { isStaffRole, staffHomePath } from "@/types/user";

function PrimaryNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shopSort = searchParams.get("sort");
  const shopSale = searchParams.get("onSale") === "true";
  const onShop = pathname === "/products";

  return (
    <nav
      className="mx-auto hidden items-center gap-5 md:flex"
      aria-label="Primary"
    >
      {primaryNavLinks.map((link) => {
        const active =
          link.href === "/products"
            ? onShop && !shopSort && !shopSale
            : link.href === "/products?sort=newest"
              ? onShop && shopSort === "newest"
              : link.href === "/products?onSale=true"
                ? onShop && shopSale
                : pathname === link.href ||
                  pathname.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "text-[12px] transition-opacity",
              active ? "opacity-100" : "opacity-70 hover:opacity-100",
            )}
          >
            {link.title}
          </Link>
        );
      })}
    </nav>
  );
}

export default function StoreHeader() {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  const { cart } = useGetCart();
  const { handleSignout } = useSignout();
  const [scrolled, setScrolled] = useState(false);
  // Auth/cart come from client storage - keep the first paint signed-out so
  // SSR HTML matches hydration, then reveal after mount.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const cartCount = mounted ? (cart?.itemCount ?? 0) : 0;
  const authed = mounted && isAuthenticated;
  const isStaff = mounted && isStaffRole(user?.role);
  const staffHome = staffHomePath(user?.role);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,backdrop-filter] duration-300",
        scrolled
          ? "bg-[#161617]/85 text-white backdrop-blur-2xl dark:bg-black/80"
          : "bg-[#161617] text-white dark:bg-black",
      )}
    >
      <div className="mx-auto flex h-12 max-w-[1120px] items-center gap-3 px-4 md:px-6">
        <MobileNav
          isAuthenticated={authed}
          cartCount={cartCount}
          onSignOut={handleSignout}
        />

        <Link
          href="/"
          className="flex shrink-0 items-center gap-1.5 opacity-90 transition hover:opacity-100"
          aria-label={`${_siteConfig.name} home`}
        >
          <ShoppingBag className="size-4" aria-hidden />
          <span className="text-[12px] font-semibold tracking-wide">
            {_siteConfig.name}
          </span>
        </Link>

        <Suspense
          fallback={
            <nav
              className="mx-auto hidden items-center gap-5 md:flex"
              aria-label="Primary"
            />
          }
        >
          <PrimaryNav />
        </Suspense>

        <div className="ml-auto flex items-center gap-0.5">
          {authed && (
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/wishlist" aria-label="Saved items">
                <Heart className="size-4" />
              </Link>
            </Button>
          )}
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative h-8 w-8 text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/cart" aria-label={`Bag, ${cartCount} items`}>
              <ShoppingBag className="size-4" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-semibold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          </Button>

          {authed ? (
            <div className="text-white [&_button]:text-white [&_button]:hover:bg-white/10 [&_button]:hover:text-white">
              <NotificationBell />
            </div>
          ) : null}

          <div className="text-white [&_button]:text-white [&_button]:hover:bg-white/10 [&_button]:hover:text-white">
            <ThemeToggle />
          </div>

          {authed ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-white hover:bg-white/10 hover:text-white"
                  aria-label="Account menu"
                >
                  <User className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium">{user?.fullName}</span>
                    <span className="text-xs text-muted-foreground">
                      {user?.email}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">Account</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/orders">Orders</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/wishlist">Saved</Link>
                </DropdownMenuItem>
                {isStaff && (
                  <DropdownMenuItem asChild>
                    <Link href={staffHome}>Dashboard</Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignout}>
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="h-8 px-2.5 text-[12px] text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/auth/signin">Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
