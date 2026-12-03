"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useApprovePromoMutation,
  useCreatePromoMutation,
  useGetPromosQuery,
  useRejectPromoMutation,
} from "@/redux/services/store/storeApiSlice";
import { useAppSelector } from "@/redux/reduxHook";
import { canAdministerUsers } from "@/types/user";
import type { PromoType } from "@/types/store";
import { useToast } from "@/hooks/use-toast";

export default function AdminPromosScreen() {
  const role = useAppSelector((s) => s.auth.user?.role);
  const isAdmin = canAdministerUsers(role);
  const { data: promos = [], isLoading } = useGetPromosQuery();
  const [createPromo, createState] = useCreatePromoMutation();
  const [approvePromo] = useApprovePromoMutation();
  const [rejectPromo] = useRejectPromoMutation();
  const { toast } = useToast();
  const [code, setCode] = useState("");
  const [type, setType] = useState<PromoType>("PERCENT");
  const [value, setValue] = useState("10");

  const onCreate = async () => {
    try {
      await createPromo({
        code,
        type,
        value: Number(value),
      }).unwrap();
      setCode("");
      toast({
        title: isAdmin ? "Promo approved" : "Promo proposed",
        description: isAdmin
          ? "The code is live at checkout."
          : "An admin must approve this code before it applies.",
        variant: "success",
      });
    } catch (err) {
      const message =
        typeof err === "object" && err && "data" in err
          ? String((err as { data?: { message?: string } }).data?.message ?? "Could not save")
          : "Could not save";
      toast({ title: "Promo not saved", description: message, variant: "error" });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Promotions</h1>
        <p className="mt-1 text-muted-foreground">
          Discount is applied after the subtotal and before tax. Unapproved codes do nothing.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3 rounded-2xl border p-4">
        <label className="space-y-1 text-sm">
          Code
          <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="SAVE10" />
        </label>
        <label className="space-y-1 text-sm">
          Type
          <select
            className="flex h-10 rounded-md border bg-background px-3"
            value={type}
            onChange={(e) => setType(e.target.value as PromoType)}
          >
            <option value="PERCENT">Percent</option>
            <option value="FIXED">Fixed GHS</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          Value
          <Input value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
        <Button disabled={createState.isLoading || !code} onClick={() => void onCreate()}>
          {isAdmin ? "Create and approve" : "Propose"}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : (
        <ul className="space-y-3">
          {promos.map((promo) => (
            <li key={promo.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4">
              <div>
                <p className="font-medium">{promo.code}</p>
                <p className="text-sm text-muted-foreground">
                  {promo.type === "PERCENT" ? `${promo.value}%` : `GHS ${promo.value}`} · {promo.status}
                </p>
              </div>
              {isAdmin && promo.status === "PENDING" && (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => void approvePromo(promo.id)}>
                    Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => void rejectPromo(promo.id)}>
                    Reject
                  </Button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
