"use client";

import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard, AuthError, AuthPasswordField, AuthSubmit, PasswordStrength, friendlyAuthError } from "@/components/auth/auth-ui";

const copy = {
  en: {
    title: "Choose a new password",
    subtitle: "Enter a new password for your account.",
    password: "New password",
    passwordHint: "At least 8 characters.",
    confirm: "Confirm new password",
    mismatch: "Passwords don't match.",
    tooShort: "Your password needs at least 8 characters.",
    submit: "Save new password",
    submitting: "Saving…",
  },
  fr: {
    title: "Choisir un nouveau mot de passe",
    subtitle: "Saisissez un nouveau mot de passe pour votre compte.",
    password: "Nouveau mot de passe",
    passwordHint: "Au moins 8 caractères.",
    confirm: "Confirmer le nouveau mot de passe",
    mismatch: "Les mots de passe ne correspondent pas.",
    tooShort: "Votre mot de passe doit contenir au moins 8 caractères.",
    submit: "Enregistrer le mot de passe",
    submitting: "Enregistrement…",
  },
};

export function UpdatePasswordForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const { lang } = useLang();
  const t = copy[lang];
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const mismatch = repeatPassword.length > 0 && password !== repeatPassword;

  const handleUpdatePassword = async (e: React.FormEvent) => {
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
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      // The reset link signs the user in, so send them where they normally land.
      let role = "believer";
      if (data.user?.id) {
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
        role = profile?.role ?? "believer";
      }
      router.push(role === "admin" ? "/admin" : "/dashboard");
    } catch (err: unknown) {
      setError(friendlyAuthError(err, lang));
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <AuthCard title={t.title} subtitle={t.subtitle}>
        <form onSubmit={handleUpdatePassword} className="flex flex-col gap-5">
          <AuthError message={error} />
          <AuthPasswordField
            id="password"
            lang={lang}
            label={t.password}
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            below={
              password ? (
                <PasswordStrength password={password} lang={lang} />
              ) : (
                <p className="text-xs text-muted-foreground">{t.passwordHint}</p>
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
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            below={mismatch ? <p className="text-xs text-destructive">{t.mismatch}</p> : null}
          />
          <AuthSubmit loading={isLoading} label={t.submit} loadingLabel={t.submitting} />
        </form>
      </AuthCard>
    </div>
  );
}
