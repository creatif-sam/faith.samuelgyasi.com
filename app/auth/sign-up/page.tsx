import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-ui";
import { SignUpForm } from "@/components/sign-up-form";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <AuthPage>
      <SignUpForm />
    </AuthPage>
  );
}
