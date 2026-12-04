"use client";

// Account control for the site header.
//
// Signed out: a "Sign in" button. Signed in: the visitor's photo or initial,
// opening a small menu with their dashboard, the admin area for admins, and
// sign out. The mobile menu uses <AccountLinks /> instead. Both get their
// data from useAccount(), which the navbar calls once.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LayoutDashboard, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";

type Account = { name: string; email: string; avatar: string | null; isAdmin: boolean };
/** undefined = still checking, null = signed out */
export type AccountState = Account | null | undefined;
export type AccountApi = { account: AccountState; signOut: () => Promise<void> };

const copy = {
  en: {
    signIn: "Sign in",
    account: "Your account",
    dashboard: "My dashboard",
    admin: "Admin",
    signOut: "Sign out",
    signingOut: "Signing out…",
  },
  fr: {
    signIn: "Se connecter",
    account: "Votre compte",
    dashboard: "Mon tableau de bord",
    admin: "Administration",
    signOut: "Se déconnecter",
    signingOut: "Déconnexion…",
  },
};

/** Who is signed in. Call once (in the navbar) and pass the result down. */
export function useAccount(signedInHint: boolean): AccountApi {
  const router = useRouter();
  const [account, setAccount] = useState<AccountState>(signedInHint ? undefined : null);

  useEffect(() => {
    const db = createClient();
    let cancelled = false;

    async function load(userId: string | undefined, email: string, metaName: string | undefined) {
      if (!userId) {
        if (!cancelled) setAccount(null);
        return;
      }
      const { data } = await db
        .from("profiles")
        .select("full_name,avatar_url,role")
        .eq("id", userId)
        .maybeSingle();
      if (cancelled) return;
      setAccount({
        name: (data?.full_name as string | null)?.trim() || metaName?.trim() || email.split("@")[0],
        email,
        avatar: (data?.avatar_url as string | null) ?? null,
        isAdmin: data?.role === "admin",
      });
    }

    db.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user;
      void load(u?.id, u?.email ?? "", u?.user_metadata?.full_name as string | undefined);
    });

    const { data: sub } = db.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        const u = session?.user;
        void load(u?.id, u?.email ?? "", u?.user_metadata?.full_name as string | undefined);
      }
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  async function signOut() {
    await createClient().auth.signOut();
    setAccount(null);
    router.refresh();
  }

  return { account, signOut };
}

function initials(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

function Avatar({ account, size }: { account: Account; size: number }) {
  if (account.avatar) {
    // eslint-disable-next-line @next/next/no-img-element -- user-uploaded image from Supabase Storage
    return <img src={account.avatar} alt="" width={size} height={size} className="acct-avatar" />;
  }
  return (
    <span className="acct-avatar acct-avatar--initials" style={{ width: size, height: size }} aria-hidden>
      {initials(account.name)}
    </span>
  );
}

export function AccountMenu({ account, signOut }: AccountApi) {
  const { lang } = useLang();
  const t = copy[lang];
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<HTMLDivElement>(null);

  // Close on outside click or Escape; focus the first item when opening.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    itemsRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function onMenuKey(e: React.KeyboardEvent) {
    const items = Array.from(itemsRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      items[e.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  // Still checking a likely session: hold the space so nothing jumps.
  if (account === undefined) {
    return <span className="acct-placeholder" aria-hidden />;
  }

  if (account === null) {
    return (
      <Link href="/auth/login" className="acct-signin">
        <LogIn size={15} strokeWidth={1.9} aria-hidden />
        <span className="acct-signin-text">{t.signIn}</span>
      </Link>
    );
  }

  return (
    <div ref={rootRef} className="acct-menu">
      <button
        ref={buttonRef}
        type="button"
        className="acct-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.account}: ${account.name}`}
        title={account.name}
        onClick={() => setOpen((v) => !v)}
      >
        <Avatar account={account} size={28} />
      </button>
      {open && (
        <div className="acct-pop" role="menu" aria-label={t.account} ref={itemsRef} onKeyDown={onMenuKey}>
          <div className="acct-head">
            <Avatar account={account} size={36} />
            <div className="acct-id">
              <div className="acct-name">{account.name}</div>
              <div className="acct-email">{account.email}</div>
            </div>
          </div>
          <Link href="/dashboard" role="menuitem" className="acct-item" onClick={() => setOpen(false)}>
            <LayoutDashboard size={15} strokeWidth={1.8} aria-hidden /> {t.dashboard}
          </Link>
          {account.isAdmin && (
            <Link href="/admin" role="menuitem" className="acct-item" onClick={() => setOpen(false)}>
              <ShieldCheck size={15} strokeWidth={1.8} aria-hidden /> {t.admin}
            </Link>
          )}
          <div className="acct-sep" role="separator" />
          <button
            type="button"
            role="menuitem"
            className="acct-item"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await signOut();
              setBusy(false);
              setOpen(false);
              buttonRef.current?.focus();
            }}
          >
            <LogOut size={15} strokeWidth={1.8} aria-hidden /> {busy ? t.signingOut : t.signOut}
          </button>
        </div>
      )}
    </div>
  );
}

/** Account links for the mobile menu. */
export function AccountLinks({ account, signOut, onNavigate }: AccountApi & { onNavigate?: () => void }) {
  const { lang } = useLang();
  const t = copy[lang];

  if (account === undefined) return null;

  if (account === null) {
    return (
      <Link href="/auth/login" className="nd-account-btn nd-account-btn--primary" onClick={onNavigate}>
        <LogIn size={16} strokeWidth={1.9} aria-hidden /> {t.signIn}
      </Link>
    );
  }

  return (
    <div className="nd-account">
      <div className="nd-account-who">
        <Avatar account={account} size={32} />
        <span>{account.name}</span>
      </div>
      <Link href="/dashboard" className="nd-account-btn" onClick={onNavigate}>
        <LayoutDashboard size={16} strokeWidth={1.8} aria-hidden /> {t.dashboard}
      </Link>
      {account.isAdmin && (
        <Link href="/admin" className="nd-account-btn" onClick={onNavigate}>
          <ShieldCheck size={16} strokeWidth={1.8} aria-hidden /> {t.admin}
        </Link>
      )}
      <button type="button" className="nd-account-btn" onClick={() => void signOut()}>
        <LogOut size={16} strokeWidth={1.8} aria-hidden /> {t.signOut}
      </button>
    </div>
  );
}
