"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  useUploadImageFileMutation,
  useUploadImageUrlMutation,
} from "@/redux/services/uploads/uploadsApiSlice";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type Mode = "upload" | "url";

type ImageFieldProps = {
  label: string;
  value: string;
  onChange: (url: string) => void;
  onBlur?: () => void;
  name?: string;
  disabled?: boolean;
};

function errorMessage(error: unknown, fallback: string) {
  if (
    error &&
    typeof error === "object" &&
    "data" in error &&
    error.data &&
    typeof error.data === "object" &&
    "message" in error.data
  ) {
    const message = (error.data as { message?: string | string[] }).message;
    if (Array.isArray(message)) return message.join(", ");
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}

export default function ImageField({
  label,
  value,
  onChange,
  onBlur,
  name,
  disabled,
}: ImageFieldProps) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<Mode>(value ? "url" : "upload");
  const [draftUrl, setDraftUrl] = useState(value || "");
  const [uploadFile, fileState] = useUploadImageFileMutation();
  const [uploadUrl, urlState] = useUploadImageUrlMutation();
  const busy = fileState.isLoading || urlState.isLoading;

  const setModeSafe = (next: Mode) => {
    setMode(next);
    if (next === "url") setDraftUrl(value || "");
  };

  const applyCloudinaryUrl = (url: string) => {
    onChange(url);
    setDraftUrl(url);
    setMode("url");
  };

  const onPickFile = async (file: File | undefined) => {
    if (!file || disabled) return;
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Not an image",
        description: "Choose a PNG, JPG, WEBP, or GIF file.",
        variant: "error",
      });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Images must be 5 MB or smaller.",
        variant: "error",
      });
      return;
    }
    try {
      const uploaded = await uploadFile(file).unwrap();
      applyCloudinaryUrl(uploaded.url);
      toast({ title: "Image uploaded", description: "Saved to Cloudinary." });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: errorMessage(
          error,
          "Could not upload to Cloudinary. Check your API keys.",
        ),
        variant: "error",
      });
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const onImportUrl = async () => {
    const next = draftUrl.trim();
    if (!next || disabled) return;
    try {
      const uploaded = await uploadUrl(next).unwrap();
      applyCloudinaryUrl(uploaded.url);
      toast({
        title: "Image imported",
        description: "Copied into Cloudinary.",
      });
    } catch (error) {
      // Still allow a direct remote URL if Cloudinary is unavailable.
      onChange(next);
      toast({
        title: "Using image URL",
        description: errorMessage(
          error,
          "Cloudinary import failed - the URL was kept as entered.",
        ),
      });
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium leading-none">{label}</p>
        <div className="inline-flex rounded-full bg-muted p-0.5 text-[12px]">
          <button
            type="button"
            disabled={disabled || busy}
            onClick={() => setModeSafe("upload")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition",
              mode === "upload"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground",
            )}
          >
            <ImagePlus className="size-3.5" />
            Upload
          </button>
          <button
            type="button"
            disabled={disabled || busy}
            onClick={() => setModeSafe("url")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition",
              mode === "url"
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground",
            )}
          >
            <Link2 className="size-3.5" />
            URL
          </button>
        </div>
      </div>

      {mode === "upload" ? (
        <div className="space-y-2">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            disabled={disabled || busy}
            onChange={(e) => void onPickFile(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={disabled || busy}
            onClick={() => inputRef.current?.click()}
            className="flex h-28 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-input bg-muted/40 text-sm text-muted-foreground transition hover:bg-muted/70 disabled:opacity-50"
          >
            {busy ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <ImagePlus className="size-5" />
            )}
            <span>{busy ? "Uploading…" : "Choose an image"}</span>
            <span className="text-[11px]">PNG, JPG, WEBP · max 5 MB</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            name={name}
            value={draftUrl}
            disabled={disabled || busy}
            placeholder="https://"
            onBlur={onBlur}
            onChange={(e) => {
              setDraftUrl(e.target.value);
              onChange(e.target.value);
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={disabled || busy || !draftUrl.trim()}
            onClick={() => void onImportUrl()}
            className="shrink-0 rounded-full"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : "Save to Cloudinary"}
          </Button>
        </div>
      )}

      {value ? (
        <div className="flex items-center gap-3 rounded-2xl border bg-muted/30 p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt=""
            className="size-14 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted-foreground">{value}</p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled || busy}
            aria-label="Clear image"
            onClick={() => {
              onChange("");
              setDraftUrl("");
            }}
          >
            <X className="size-4" />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
