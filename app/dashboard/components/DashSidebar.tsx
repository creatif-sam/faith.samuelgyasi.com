"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { DashTab } from "../types";
import type { Translations } from "../translations";

interface NavItem {
  id: DashTab;
  label: string;
  Icon: React.ComponentType<{ size?: number }>;
  count?: number;
}

interface DashSidebarProps {
  activeTab: DashTab;
  t: Translations;
  siteHref: string;
  navItems: NavItem[];
  onTabChange: (tab: DashTab) => void;
}

/** Desktop sidebar. On phones the bottom navigation takes its place. */
export default function DashSidebar({ activeTab, t, siteHref, navItems, onTabChange }: DashSidebarProps) {
  return (
    <aside className="dash-sidebar">
      <div className="dash-brand">
        <Image src="/logo-mark.svg" alt="" width={30} height={28} unoptimized />
        <span className="dash-brand-name">{t.brand}</span>
      </div>

      <nav aria-label={t.brand}>
        {navItems.map(({ id, label, Icon, count }) => (
          <button
            key={id}
            type="button"
            className={`dash-nav-item${activeTab === id ? " active" : ""}`}
            aria-current={activeTab === id ? "page" : undefined}
            onClick={() => onTabChange(id)}
          >
            <Icon size={15} />
            <span>{label}</span>
            {count !== undefined && count > 0 && <span className="dash-nav-badge">{count}</span>}
          </button>
        ))}
      </nav>

      <div className="dash-sidebar-spacer" />

      <Link href={siteHref} className="dash-back-link">
        <ArrowLeft size={14} aria-hidden /> {t.backToSite}
      </Link>
    </aside>
  );
}
