"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Mail, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthCard, AuthError, AuthField, AuthSubmit, friendlyAuthError } from "@/components/auth/auth-ui";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://faith.samuelgyasi.com";

const copy = {
  en: {
    title: "Forgot your password?",
    subtitle: "Enter your email and we'll send you a link to choose a new one.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    submit: "Send reset link",
    submitting: "Sending…",
    back: "Back to sign in",
    sentTitle: "Check your email",
    sentBody: (email: string) =>
      `If an account exists for ${email}, you'll receive a link to reset your password. It can take a minute, so check your spam folder too.`,
    resend: "Didn't get it? Try again",
  },
  fr: {
    title: "Mot de passe oublié ?",
    subtitle: "Saisissez votre e-mail et nous vous enverrons un lien pour en choisir un nouveau.",
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    submit: "Envoyer le lien",
    submitting: "Envoi…",
    back: "Retour à la connexion",
    sentTitle: "Vérifiez votre e-mail",
    sentBody: (email: string) =>
      `Si un compte existe pour ${email}, vous recevrez un lien pour réinitialiser votre mot de passe. Cela peut prendre une minute ; vérifiez aussi vos spams.`,
    resend: "Rien reçu ? Réessayer",
  },
};

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { lang } = useLang();
  const t = copy[lang];
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      // The link in the email must be allowed in Supabase → Auth → URL configuration.
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${siteUrl}/auth/update-password`,
      });
      if (error) throw error;
      setSuccess(true);
    } catch (err: unknown) {
      setError(friendlyAuthError(err, lang));
    } finally {
      setIsLoading(false);
    }
  };

  const backLink = (
    <Link href="/auth/login" className="inline-flex items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline">
      <ArrowLeft className="h-3.5 w-3.5" />
      {t.back}
    </Link>
  );

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      {success ? (
        <AuthCard icon={MailCheck} title={t.sentTitle} subtitle={t.sentBody(email.trim())} footer={backLink}>
          <Button type="button" variant="outline" className="h-11 w-full" onClick={() => setSuccess(false)}>
            {t.resend}
          </Button>
        </AuthCard>
      ) : (
        <AuthCard title={t.title} subtitle={t.subtitle} footer={backLink}>
          <form onSubmit={handleForgotPassword} className="flex flex-col gap-5">
            <AuthError message={error} />
            <AuthField
              id="email"
              label={t.email}
              icon={Mail}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder={t.emailPlaceholder}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <AuthSubmit loading={isLoading} label={t.submit} loadingLabel={t.submitting} />
          </form>
        </AuthCard>
      )}
    </div>
  );
}
