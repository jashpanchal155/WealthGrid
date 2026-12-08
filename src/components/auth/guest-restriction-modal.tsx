"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { clearGuestCookie } from "@/lib/auth/guest";

export interface GuestRestrictionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function GuestRestrictionModal({
  open,
  onOpenChange,
}: GuestRestrictionModalProps) {
  const router = useRouter();

  function handleSignIn() {
    clearGuestCookie();
    onOpenChange(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-6 sm:max-w-md">
        <DialogHeader className="space-y-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-[#EEF5FC] text-[#1F3A5F] ring-1 ring-[#1F3A5F]/15 dark:bg-[#193152] dark:text-[#34D399] dark:ring-[#284366]">
            <Lock className="size-5" />
          </div>
          <div className="space-y-1.5">
            <DialogTitle className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-slate-100">
              Guest Mode — Saving Disabled
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              You can use every calculator and chart freely as a guest, but plans
              are not saved anywhere. Sign in to save, manage, and sync your
              portfolios across devices.
            </DialogDescription>
          </div>
        </DialogHeader>

        <DialogFooter className="-mx-6 -mb-6 mt-2 flex-col-reverse gap-2 px-6 py-4 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-slate-200 text-[#1F3A5F] hover:bg-slate-50 dark:border-[#263D5E] dark:bg-[#111E33] dark:text-slate-200 dark:hover:bg-[#16263F]"
          >
            Continue as Guest
          </Button>
          <Button
            type="button"
            onClick={handleSignIn}
            className="gap-1.5 bg-[#16A36A] text-white shadow-[0_6px_16px_-4px_rgba(22,163,106,0.4)] hover:bg-[#128556]"
          >
            <LogIn className="size-4" />
            <span>Sign In to Save</span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
