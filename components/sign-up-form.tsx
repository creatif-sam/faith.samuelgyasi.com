"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail, User } from "lucide-react";
import { AuthCard, AuthError, AuthField, AuthPasswordField, AuthSubmit, PasswordStrength, friendlyAuthError } from "@/components/auth/auth-ui";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://faith.samuelgyasi.com";

const copy = {
  en: {
    title: "Create your account",
    subtitle: "Join to track your reading, growth and reflections.",
    name: "Full name",
    namePlaceholder: "Your name",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordHint: "At least 8 characters.",
    confirm: "Confirm password",
    mismatch: "Passwords don't match.",
    tooShort: "Your password needs at least 8 characters.",
    submit: "Create account",
    submitting: "Creating account…",
    agree: "By creating an account you agree to our",
    privacy: "Privacy Policy",
    haveAccount: "Already have an account?",
    signIn: "Sign in",
  },
  fr: {
    title: "Créer votre compte",
    subtitle: "Rejoignez-nous pour suivre vos lectures, votre croissance et vos réflexions.",
    name: "Nom complet",
    namePlaceholder: "Votre nom",
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    password: "Mot de passe",
    passwordHint: "Au moins 8 caractères.",
    confirm: "Confirmer le mot de passe",
    mismatch: "Les mots de passe ne correspondent pas.",
    tooShort: "Votre mot de passe doit contenir au moins 8 caractères.",
    submit: "Créer le compte",
    submitting: "Création du compte…",
    agree: "En créant un compte, vous acceptez notre",
    privacy: "Politique de confidentialité",
    haveAccount: "Vous avez déjà un compte ?",
    signIn: "Se connecter",
  },
};

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { lang } = useLang();
  const t = copy[lang];
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const mismatch = repeatPassword.length > 0 && password !== repeatPassword;

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(t.tooShort);
      return;
    }
    if (password !== repeatPassword) {
      setError(t.mismatch);
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${siteUrl}/dashboard`,
          data: { full_name: fullName.trim() },
        },
      });
      if (error) throw error;
      // Loading state stays on until the confirmation screen opens.
      router.push("/auth/sign-up-success");
    } catch (err: unknown) {
      setError(friendlyAuthError(err, lang));
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <AuthCard
        title={t.title}
        subtitle={t.subtitle}
        footer={
          <>
            {t.haveAccount}{" "}
            <Link href="/auth/login" className="font-medium text-primary underline-offset-4 hover:underline">
              {t.signIn}
            </Link>
          </>
        }
      >
        <form onSubmit={handleSignUp} className="flex flex-col gap-5">
          <AuthError message={error} />
          <AuthField
            id="full-name"
            label={t.name}
            icon={User}
            type="text"
            autoComplete="name"
            placeholder={t.namePlaceholder}
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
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
          <AuthPasswordField
            id="password"
            lang={lang}
            label={t.password}
            autoComplete="new-password"
            required
            aria-describedby="password-hint"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            below={
              password ? (
                <PasswordStrength password={password} lang={lang} />
              ) : (
                <p id="password-hint" className="text-xs text-muted-foreground">{t.passwordHint}</p>
              )
            }
          />
          <AuthPasswordField
            id="repeat-password"
            lang={lang}
            label={t.confirm}
            autoComplete="new-password"
            required
            aria-invalid={mismatch || undefined}
            aria-describedby={mismatch ? "repeat-error" : undefined}
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            below={mismatch ? <p id="repeat-error" className="text-xs text-destructive">{t.mismatch}</p> : null}
          />
          <AuthSubmit loading={isLoading} label={t.submit} loadingLabel={t.submitting} />
          <p className="text-center text-xs leading-relaxed text-muted-foreground">
            {t.agree}{" "}
            <Link href={localizedHref(lang, "/privacy")} className="underline underline-offset-4 hover:text-foreground">
              {t.privacy}
            </Link>
            .
          </p>
        </form>
      </AuthCard>
    </div>
  );
}
