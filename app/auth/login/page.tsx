import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <div className="w-full max-w-md pb-8 pt-20 md:pt-24">
      <LoginForm />
    </div>
  );
}
