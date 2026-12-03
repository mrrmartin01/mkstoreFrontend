"use client";

import Link from "next/link";
import { ExternalLink, LifeBuoy, ShoppingBag } from "lucide-react";
import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAppSelector } from "@/redux/reduxHook";
import { _siteConfig } from "@/config/site";
import { staffNavForRole } from "@/config/staffNav";

const secondaryNav = [
  {
    title: "View storefront",
    url: "/",
    icon: ExternalLink,
  },
  {
    title: "Help",
    url: "/help",
    icon: LifeBuoy,
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const user = useAppSelector((s) => s.auth.user);
  const groups = staffNavForRole(user?.role);

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href="/admin">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <ShoppingBag className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{_siteConfig.name}</span>
                  <span className="truncate text-xs">Staff dashboard</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain groups={groups} />
        <NavSecondary items={secondaryNav} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: user?.fullName || "Staff",
            email: user?.email || "",
            role: user?.role,
          }}
        />
      </SidebarFooter>
    </Sidebar>
  );
}
