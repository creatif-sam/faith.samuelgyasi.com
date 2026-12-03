"use client";

import Link from "next/link";
import { MailCheck } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { AuthCard } from "./auth-ui";

const copy = {
  en: {
    title: "Check your email",
    body: "We've sent you a confirmation link. Open it to activate your account, then sign in. If you don't see it within a few minutes, check your spam folder.",
    signIn: "Go to sign in",
    home: "Back to the homepage",
  },
  fr: {
    title: "Vérifiez votre e-mail",
    body: "Nous vous avons envoyé un lien de confirmation. Ouvrez-le pour activer votre compte, puis connectez-vous. Si vous ne le voyez pas d'ici quelques minutes, vérifiez vos spams.",
    signIn: "Aller à la connexion",
    home: "Retour à l'accueil",
  },
};

export function SignUpSuccess() {
  const { lang } = useLang();
  const t = copy[lang];
  return (
    <AuthCard
      icon={MailCheck}
      title={t.title}
      subtitle={t.body}
      footer={
        <Link href="/" className="font-medium text-primary underline-offset-4 hover:underline">
          {t.home}
        </Link>
      }
    >
      <Button asChild className="h-11 w-full text-sm font-semibold">
        <Link href="/auth/login">{t.signIn}</Link>
      </Button>
    </AuthCard>
  );
}
