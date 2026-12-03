"use client";

import { useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useAppSelector } from "@/redux/reduxHook";
import { useGetUsers, useUserMutations } from "@/hooks/users";
import { formatDate } from "@/lib/format";
import type { UserRole } from "@/types/user";

const roles: UserRole[] = ["ADMIN", "SALES_MANAGER", "CASHIER", "CUSTOMER"];

const createSchema = z.object({
  firstName: z.string().min(1).max(50),
  lastName: z.string().min(1).max(50),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, {
      message: "Use upper, lower, number, and special character",
    }),
  role: z.enum(["ADMIN", "SALES_MANAGER", "CASHIER", "CUSTOMER"]),
});

type CreateValues = z.infer<typeof createSchema>;

const roleLabel = (role: UserRole) => role.replace("_", " ").toLowerCase();

export default function AdminUsersScreen() {
  const actorId = useAppSelector((s) => s.auth.user?.id);
  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [open, setOpen] = useState(false);
  const { users, isLoading } = useGetUsers({
    page: 1,
    limit: 50,
    search: appliedSearch || undefined,
  });
  const { handleCreate, handleUpdate, handleDeactivate, isCreating, isUpdating } =
    useUserMutations();

  const form = useForm<CreateValues>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      role: "CASHIER",
    },
  });

  const onCreate = async (values: CreateValues) => {
    const user = await handleCreate(values);
    if (user) {
      form.reset();
      setOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Users</h1>
          <p className="mt-1 text-muted-foreground">
            Create staff accounts and deactivate access. Accounts are kept, not
            deleted.
          </p>
        </div>
        <Button type="button" onClick={() => setOpen(true)}>
          <Plus className="size-4" aria-hidden />
          New user
        </Button>
      </div>

      <form
        className="flex flex-wrap items-center gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          setAppliedSearch(search.trim());
        }}
      >
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email"
          className="max-w-xs"
          aria-label="Search users"
        />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      <div className="overflow-x-auto rounded-2xl border">
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3.5 font-medium">Name</th>
              <th className="p-3.5 font-medium">Role</th>
              <th className="p-3.5 font-medium">Status</th>
              <th className="p-3.5 font-medium">Joined</th>
              <th className="p-3.5 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="p-6 text-muted-foreground">
                  Loading…
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-muted-foreground">
                  No users match.
                </td>
              </tr>
            ) : (
              users.map((user) => {
                const self = user.id === actorId;
                return (
                  <tr key={user.id} className="border-b last:border-0">
                    <td className="p-3.5">
                      <div>{user.fullName}</div>
                      <div className="text-xs text-muted-foreground">
                        {user.email}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <select
                        className="h-8 rounded-full border bg-background px-3 text-xs capitalize"
                        value={user.role}
                        disabled={isUpdating}
                        aria-label={`Role for ${user.fullName}`}
                        onChange={(e) =>
                          void handleUpdate(user.id, {
                            role: e.target.value as UserRole,
                          })
                        }
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {roleLabel(role)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3.5">
                      <Badge variant="outline">
                        {user.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="p-3.5 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="p-3.5">
                      {user.isActive ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={self || isUpdating}
                          onClick={() =>
                            void (self
                              ? Promise.resolve()
                              : handleDeactivate(user.id))
                          }
                        >
                          {self ? "This is you" : "Deactivate"}
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isUpdating}
                          onClick={() =>
                            void handleUpdate(user.id, { isActive: true })
                          }
                        >
                          Reactivate
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New user</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={form.handleSubmit(onCreate)}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First name</FormLabel>
                      <FormControl>
                        <Input {...field} autoComplete="given-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last name</FormLabel>
                      <FormControl>
                        <Input {...field} autoComplete="family-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} autoComplete="email" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        {...field}
                        autoComplete="new-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <FormControl>
                      <select
                        className="flex h-9 w-full rounded-md border bg-transparent px-3 text-sm capitalize"
                        {...field}
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {roleLabel(role)}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isCreating}>
                {isCreating ? "Creating…" : "Create user"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
