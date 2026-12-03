import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-ui";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <AuthPage>
      <LoginForm />
    </AuthPage>
  );
}
