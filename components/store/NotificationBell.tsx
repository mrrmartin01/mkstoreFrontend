"use client";

import Link from "next/link";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useGetNotificationsQuery,
  useGetUnreadNotificationCountQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/redux/services/notifications/notificationsApiSlice";
import { useAppSelector } from "@/redux/reduxHook";
import { cn } from "@/lib/utils";

function formatWhen(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function NotificationBell() {
  const { isAuthenticated } = useAppSelector((s) => s.auth);
  const { data: unread } = useGetUnreadNotificationCountQuery(undefined, {
    skip: !isAuthenticated,
    pollingInterval: 60_000,
  });
  const { data: items = [] } = useGetNotificationsQuery(
    { limit: 12 },
    { skip: !isAuthenticated },
  );
  const [markRead] = useMarkNotificationReadMutation();
  const [markAll] = useMarkAllNotificationsReadMutation();

  if (!isAuthenticated) return null;

  const count = unread?.count ?? 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative size-9 rounded-full"
          aria-label={
            count > 0 ? `Notifications, ${count} unread` : "Notifications"
          }
        >
          <Bell className="size-4" aria-hidden />
          {count > 0 ? (
            <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--apple-blue)] px-1 text-[10px] font-semibold text-white">
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[320px] p-0">
        <div className="flex items-center justify-between px-3 py-2">
          <DropdownMenuLabel className="p-0 text-[13px]">
            Updates
          </DropdownMenuLabel>
          {count > 0 ? (
            <button
              type="button"
              className="text-[12px] text-[var(--apple-blue)]"
              onClick={() => void markAll()}
            >
              Mark all read
            </button>
          ) : null}
        </div>
        <DropdownMenuSeparator />
        <div className="max-h-[360px] overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-[13px] text-[#6e6e73]">
              Order status, payments, tax/VAT totals, and returns show up here.
            </p>
          ) : (
            items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                asChild
                className="cursor-pointer rounded-none px-3 py-2.5 focus:bg-[#f5f5f7] dark:focus:bg-[#1d1d1f]"
              >
                <Link
                  href={item.href || "/orders"}
                  onClick={() => {
                    if (!item.readAt) void markRead(item.id);
                  }}
                  className="block w-full"
                >
                  <span
                    className={cn(
                      "block text-[13px]",
                      item.readAt
                        ? "font-medium text-[#6e6e73]"
                        : "font-semibold text-[#1d1d1f] dark:text-white",
                    )}
                  >
                    {item.title}
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-[#6e6e73]">
                    {item.body}
                  </span>
                  <span className="mt-1 block text-[11px] text-[#86868b]">
                    {formatWhen(item.createdAt)}
                  </span>
                </Link>
              </DropdownMenuItem>
            ))
          )}
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild className="justify-center py-2.5">
          <Link href="/orders" className="text-[13px] text-[var(--apple-blue)]">
            Order history
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
