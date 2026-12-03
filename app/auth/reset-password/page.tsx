import { Suspense } from "react";
import ResetPasswordScreen from "@/components/screens/auth/reset-password";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading…</div>}>
      <ResetPasswordScreen />
    </Suspense>
  );
}
