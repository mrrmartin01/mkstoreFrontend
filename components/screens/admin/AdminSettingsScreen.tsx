"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useGetSettingsQuery,
  useUpdateSettingsMutation,
} from "@/redux/services/store/storeApiSlice";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettingsScreen() {
  const { data } = useGetSettingsQuery();
  const [update, state] = useUpdateSettingsMutation();
  const { toast } = useToast();
  const [deliveryFee, setDeliveryFee] = useState("0");
  const [taxPercent, setTaxPercent] = useState("0");
  const [vatPercent, setVatPercent] = useState("0");

  useEffect(() => {
    if (!data) return;
    setDeliveryFee(String(data.deliveryFee));
    setTaxPercent(String(data.taxPercent));
    setVatPercent(String(data.vatPercent ?? 0));
  }, [data]);

  const onSave = async () => {
    try {
      await update({
        deliveryFee: Number(deliveryFee),
        taxPercent: Number(taxPercent),
        vatPercent: Number(vatPercent),
      }).unwrap();
      toast({ title: "Settings saved", variant: "success" });
    } catch {
      toast({ title: "Could not save settings", variant: "error" });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Store settings</h1>
        <p className="mt-1 text-muted-foreground">
          Delivery, tax, and VAT are calculated on the server. Online checkout
          includes delivery; POS applies tax and VAT only.
        </p>
      </div>
      <div className="flex max-w-md flex-col gap-4">
        <label className="space-y-1 text-sm">
          Delivery fee (GHS)
          <Input
            value={deliveryFee}
            onChange={(e) => setDeliveryFee(e.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          Tax percent
          <Input
            value={taxPercent}
            onChange={(e) => setTaxPercent(e.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          VAT percent
          <Input
            value={vatPercent}
            onChange={(e) => setVatPercent(e.target.value)}
          />
        </label>
        <Button disabled={state.isLoading} onClick={() => void onSave()}>
          {state.isLoading ? "Saving…" : "Save"}
        </Button>
      </div>
    </div>
  );
}
