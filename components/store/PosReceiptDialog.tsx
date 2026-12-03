"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/format";
import {
  formatReceiptWhen,
  printPosReceipt,
  type PosReceiptData,
} from "@/lib/posReceipt";
import { _siteConfig } from "@/config/site";

type PosReceiptDialogProps = {
  receipt: PosReceiptData | null;
  onClose: () => void;
};

export default function PosReceiptDialog({
  receipt,
  onClose,
}: PosReceiptDialogProps) {
  return (
    <Dialog open={!!receipt} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md rounded-[28px] border-0 p-0 shadow-2xl">
        {receipt ? (
          <>
            <div className="bg-[#f5f5f7] px-6 pb-3 pt-6 dark:bg-[#111]">
              <DialogHeader>
                <DialogTitle className="text-[28px] font-semibold tracking-[-0.04em]">
                  {receipt.statusLabel === "Paid" ? "Paid." : "Queued."}
                </DialogTitle>
              </DialogHeader>
              <p className="mt-1 text-[14px] text-[#6e6e73]">
                {_siteConfig.name} · in-store receipt
              </p>
            </div>

            <div className="space-y-5 px-6 py-5">
              <div className="space-y-1 text-[13px]">
                <p className="font-medium">{receipt.customerName}</p>
                <p className="text-[#6e6e73]">
                  {receipt.paymentMethod === "CASH" ? "Cash" : "Card"} ·{" "}
                  {formatReceiptWhen(receipt.createdAt)}
                </p>
                <p className="font-mono text-[11px] text-[#86868b]">{receipt.id}</p>
              </div>

              <ul className="space-y-3 border-y border-black/[0.06] py-4 dark:border-white/10">
                {receipt.lines.map((line) => (
                  <li
                    key={line.id}
                    className="flex justify-between gap-3 text-[14px]"
                  >
                    <span className="min-w-0">
                      <span className="font-medium">{line.name}</span>
                      <span className="block text-[12px] text-[#86868b]">
                        {line.detail
                          ? `${line.detail} × ${line.quantity}`
                          : `× ${line.quantity}`}
                      </span>
                    </span>
                    <span className="tabular-nums">
                      {formatPrice(line.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between text-[17px] font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatPrice(receipt.total)}</span>
              </div>

              {receipt.note ? (
                <p className="text-[13px] text-[#6e6e73]">{receipt.note}</p>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-full"
                  onClick={() => printPosReceipt(receipt)}
                >
                  <Printer className="mr-1.5 size-4" aria-hidden />
                  Print
                </Button>
                <Button
                  type="button"
                  className="h-11 rounded-full"
                  onClick={onClose}
                >
                  New sale
                </Button>
              </div>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
