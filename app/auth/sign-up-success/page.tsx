import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-ui";
import { SignUpSuccess } from "@/components/auth/sign-up-success";

export const metadata: Metadata = {
  title: "Check your email",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <AuthPage>
      <SignUpSuccess />
    </AuthPage>
  );
}
