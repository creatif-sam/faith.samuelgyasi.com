"use client";

// Shared building blocks for the sign-in, sign-up and password pages, so all
// account screens look and behave the same.
import Image from "next/image";
import { useState, type ComponentProps, type ReactNode } from "react";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, type LucideIcon } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/** Card with the portrait mark, a serif title and a subtitle. */
export function AuthCard({
  title,
  subtitle,
  icon: Icon,
  children,
  footer,
}: {
  title: string;
  subtitle?: ReactNode;
  /** Shown instead of the portrait, e.g. a mail icon on "check your email" screens. */
  icon?: LucideIcon;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border bg-card px-6 py-8 shadow-sm sm:px-8 sm:py-10">
      <div className="mb-8 flex flex-col items-center text-center">
        {Icon ? (
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon className="h-7 w-7" />
          </div>
        ) : (
          <Image src="/logo-mark.svg" alt="Samuel Kobina Gyasi" width={60} height={56} className="mb-5 h-14 w-auto" priority unoptimized />
        )}
        <h1 className="font-[family-name:var(--font-playfair)] text-3xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
      {footer && <div className="mt-8 border-t pt-6 text-center text-sm text-muted-foreground">{footer}</div>}
    </div>
  );
}

export function AuthError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

type FieldProps = Omit<ComponentProps<"input">, "id"> & {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Extra element on the label row, e.g. a "Forgot password?" link. */
  labelAside?: ReactNode;
  /** Shown under the input (hint, strength meter, mismatch message). */
  below?: ReactNode;
  /** Button placed inside the right edge of the input. */
  trailing?: ReactNode;
};

export function AuthField({ id, label, icon: Icon, labelAside, below, trailing, className, ...inputProps }: FieldProps) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input id={id} className={cn("h-11 pl-10", className)} {...inputProps} />
        {trailing}
      </div>
      {below}
    </div>
  );
}

export function AuthPasswordField({
  lang,
  className,
  ...props
}: Omit<FieldProps, "icon" | "type" | "trailing"> & { lang: Lang }) {
  const [visible, setVisible] = useState(false);
  const label = visible
    ? lang === "fr" ? "Masquer le mot de passe" : "Hide password"
    : lang === "fr" ? "Afficher le mot de passe" : "Show password";
  return (
    <AuthField
      {...props}
      icon={Lock}
      type={visible ? "text" : "password"}
      className={cn("pr-11", className)}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={label}
          aria-pressed={visible}
          aria-controls={props.id}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      }
    />
  );
}

export function AuthSubmit({ loading, label, loadingLabel }: { loading: boolean; label: string; loadingLabel: string }) {
  return (
    <Button type="submit" className="mt-1 h-11 w-full text-sm font-semibold" disabled={loading}>
      {loading ? (
        <>
          <Loader2 className="animate-spin" />
          {loadingLabel}
        </>
      ) : (
        label
      )}
    </Button>
  );
}

/** Three-segment strength meter shown under a new password. */
export function PasswordStrength({ password, lang }: { password: string; lang: Lang }) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const level = score <= 1 ? 0 : score <= 3 ? 1 : 2;
  const labels = lang === "fr" ? ["Faible", "Correct", "Fort"] : ["Weak", "Okay", "Strong"];
  const colors = ["#e05252", "#d9a23a", "#3fa864"];

  return (
    <div className="flex items-center gap-2" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{ backgroundColor: i <= level ? colors[level] : "hsl(var(--border))" }}
          />
        ))}
      </div>
      <span className="text-xs font-medium" style={{ color: colors[level] }}>
        {labels[level]}
      </span>
    </div>
  );
}

/** Turns Supabase auth errors into short, readable messages. */
export function friendlyAuthError(err: unknown, lang: Lang): string {
  const m = err instanceof Error ? err.message.toLowerCase() : "";
  const fr = lang === "fr";
  if (m.includes("invalid login credentials"))
    return fr ? "L'e-mail ou le mot de passe est incorrect." : "The email or password is incorrect.";
  if (m.includes("email not confirmed"))
    return fr
      ? "Veuillez d'abord confirmer votre e-mail. Le lien est dans votre boîte de réception."
      : "Please confirm your email first. Check your inbox for the link.";
  if (m.includes("already registered") || m.includes("already been registered"))
    return fr ? "Un compte existe déjà avec cet e-mail. Connectez-vous plutôt." : "An account with this email already exists. Try signing in instead.";
  if (m.includes("password should be at least") || m.includes("weak password"))
    return fr ? "Le mot de passe est trop court ou trop simple. Utilisez au moins 8 caractères." : "That password is too short or too simple. Use at least 8 characters.";
  if (m.includes("same password") || m.includes("different from the old"))
    return fr ? "Choisissez un mot de passe différent de l'ancien." : "Choose a password different from your current one.";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes"))
    return fr ? "Trop de tentatives. Patientez un instant puis réessayez." : "Too many attempts. Please wait a moment and try again.";
  if (m.includes("auth session missing") || m.includes("expired"))
    return fr
      ? "Ce lien a expiré. Demandez un nouveau lien de réinitialisation."
      : "This link has expired. Please request a new reset link.";
  return fr ? "Une erreur est survenue. Veuillez réessayer." : "Something went wrong. Please try again.";
}

/** Same-site paths only: "//host" or "/\host" would leave the site. */
export function safeNext(next: string | null): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

/** Shared page wrapper: width plus room under the fixed site menu. */
export function AuthPage({ children }: { children: ReactNode }) {
  return <div className="w-full max-w-md pb-8 pt-20 md:pt-24">{children}</div>;
}
