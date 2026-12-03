import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-ui";
import { UpdatePasswordForm } from "@/components/update-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <AuthPage>
      <UpdatePasswordForm />
    </AuthPage>
  );
}
