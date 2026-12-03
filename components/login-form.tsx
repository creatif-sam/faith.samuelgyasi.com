"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";

const copy = {
  en: {
    title: "Welcome back",
    subtitle: "Sign in to your account to continue.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    forgot: "Forgot password?",
    show: "Show password",
    hide: "Hide password",
    submit: "Sign in",
    submitting: "Signing in…",
    noAccount: "New here?",
    signUp: "Create an account",
    errInvalid: "The email or password is incorrect.",
    errUnconfirmed: "Please confirm your email first. Check your inbox for the link.",
    errRate: "Too many attempts. Please wait a moment and try again.",
    errGeneric: "Something went wrong. Please try again.",
  },
  fr: {
    title: "Bon retour",
    subtitle: "Connectez-vous à votre compte pour continuer.",
    email: "Adresse e-mail",
    emailPlaceholder: "vous@exemple.com",
    password: "Mot de passe",
    forgot: "Mot de passe oublié ?",
    show: "Afficher le mot de passe",
    hide: "Masquer le mot de passe",
    submit: "Se connecter",
    submitting: "Connexion…",
    noAccount: "Nouveau ici ?",
    signUp: "Créer un compte",
    errInvalid: "L'e-mail ou le mot de passe est incorrect.",
    errUnconfirmed: "Veuillez d'abord confirmer votre e-mail. Le lien est dans votre boîte de réception.",
    errRate: "Trop de tentatives. Patientez un instant puis réessayez.",
    errGeneric: "Une erreur est survenue. Veuillez réessayer.",
  },
};

// Only same-site paths: "//host" or "/\host" would send the user to another site.
function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

export function LoginForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { lang } = useLang();
  const t = copy[lang];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  function friendlyError(err: unknown): string {
    const message = err instanceof Error ? err.message.toLowerCase() : "";
    if (message.includes("invalid login credentials")) return t.errInvalid;
    if (message.includes("email not confirmed")) return t.errUnconfirmed;
    if (message.includes("rate limit") || message.includes("too many")) return t.errRate;
    return t.errGeneric;
  }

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
      setError(friendlyError(err));
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="rounded-2xl border bg-card px-6 py-8 shadow-sm sm:px-8 sm:py-10">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src="/favicon.png"
            alt="Samuel Kobina Gyasi"
            width={64}
            height={64}
            className="mb-4 h-16 w-16"
            priority
          />
          <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold tracking-tight text-foreground">
            {t.title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{t.subtitle}</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="email">{t.email}</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder={t.emailPlaceholder}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 pl-10"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t.password}</Label>
              <Link
                href="/auth/forgot-password"
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {t.forgot}
              </Link>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 pl-10 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                aria-label={showPassword ? t.hide : t.show}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="mt-1 h-11 w-full text-sm font-semibold" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="animate-spin" />
                {t.submitting}
              </>
            ) : (
              t.submit
            )}
          </Button>
        </form>

        <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">
          {t.noAccount}{" "}
          <Link href="/auth/sign-up" className="font-medium text-primary underline-offset-4 hover:underline">
            {t.signUp}
          </Link>
        </div>
      </div>
    </div>
  );
}
