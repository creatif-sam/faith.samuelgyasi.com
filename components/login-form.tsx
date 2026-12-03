"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Mail } from "lucide-react";
import { AuthCard, AuthError, AuthField, AuthPasswordField, AuthSubmit, friendlyAuthError, safeNext } from "@/components/auth/auth-ui";

const copy = {
  en: {
    title: "Welcome back",
    subtitle: "Sign in to your account to continue.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    forgot: "Forgot password?",
    submit: "Sign in",
    submitting: "Signing in…",
    noAccount: "New here?",
    signUp: "Create an account",
  },
  fr: {
    title: "Bon retour",
    subtitle: "Connectez-vous à votre compte pour continuer.",
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    password: "Mot de passe",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    submitting: "Connexion…",
    noAccount: "Nouveau ici ?",
    signUp: "Créer un compte",
  },
};

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { lang } = useLang();
  const t = copy[lang];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    setIsLoading(true);
    setError(null);

    try {
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;

      // Check profile role for redirect
      const userId = signInData.user?.id;
      let role = "believer";
      if (userId) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).single();
        role = profile?.role ?? "believer";
      }

      // Honour a ?next= param (e.g. from dashboard guard), otherwise use role-based default.
      // The button stays in its loading state until the next page opens.
      const next = safeNext(new URLSearchParams(window.location.search).get("next"));
      router.push(next ?? (role === "admin" ? "/admin" : "/dashboard"));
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
            {t.noAccount}{" "}
            <Link href="/auth/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
              {t.signUp}
            </Link>
          </>
        }
      >
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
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
          <AuthPasswordField
            id="password"
            lang={lang}
            label={t.password}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            labelAside={
              <Link href="/auth/forgot-password" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
                {t.forgot}
              </Link>
            }
          />
          <AuthSubmit loading={isLoading} label={t.submit} loadingLabel={t.submitting} />
        </form>
      </AuthCard>
    </div>
  );
}
