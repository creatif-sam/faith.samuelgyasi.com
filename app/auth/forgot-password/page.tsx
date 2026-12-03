import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-ui";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <AuthPage>
      <ForgotPasswordForm />
    </AuthPage>
  );
}
