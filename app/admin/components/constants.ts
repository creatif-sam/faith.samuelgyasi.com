import {
  LayoutDashboard, BarChart3, FileText, Users, MessageSquare,
  Mail, BookOpen, Star, Calendar, MessageSquarePlus,
  GraduationCap, Images, UserCheck, Heart, List, ClipboardCheck, Tag, ScrollText, MessageCircle, Flame, Megaphone, Feather, BookUser, Inbox, GalleryHorizontalEnd
} from "lucide-react";
import { Tab } from "./types";

export const CATEGORIES = ["faith", "problems-and-solutions", "wisdom", "leadership"] as const;
export type DefaultCategory = typeof CATEGORIES[number];
export type AnyCategory = DefaultCategory | (string & {});

export function slugify(t: string) {
  return t.toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").slice(0, 80);
}

export const NAV = [
  { id: "overview",             label: "Overview",             Icon: LayoutDashboard   },
  { id: "analytics",            label: "Analytics",            Icon: BarChart3         },
  { id: "announcements",        label: "Announcements",        Icon: Megaphone         },
  { id: "users",                label: "Users",                Icon: Users             },
  { id: "logs",                 label: "Logs",                 Icon: ScrollText        },
  { id: "posts",                label: "Blog Posts",           Icon: FileText          },
  { id: "series",               label: "Blog Series",          Icon: List              },
  { id: "tags",                 label: "Blog Tags",            Icon: Tag               },
  { id: "discipleship",         label: "Discipleship",         Icon: BookOpen          },
  { id: "event-registrations",  label: "Event Registrations",  Icon: UserCheck         },
  { id: "faith-tests",          label: "Faith Analyzer",       Icon: ClipboardCheck    },
  { id: "feedback",             label: "Feedback",             Icon: MessageSquarePlus },
  { id: "gallery",              label: "Gallery",              Icon: Images            },
  { id: "library",              label: "Library",              Icon: BookOpen          },
  { id: "mail",                 label: "Mail",                 Icon: Mail              },
  { id: "messages",             label: "Messages",             Icon: MessageSquare     },
  { id: "comments",             label: "Blog Comments",         Icon: MessageCircle     },
  { id: "prayer-submissions",   label: "Prayer Submissions",   Icon: Heart             },
  { id: "subscribers",          label: "Subscribers",          Icon: Users             },
  { id: "testimonials",         label: "Testimonials",         Icon: Star              },
  { id: "trainings",            label: "Trainings",            Icon: GraduationCap     },
  { id: "upcoming",             label: "Upcoming",             Icon: Calendar          },
  { id: "participant-habits",   label: "Participant Habits",   Icon: Flame             },
  { id: "credo",                label: "Credo",                Icon: Feather           },
  { id: "my-story",             label: "My Story",             Icon: BookUser          },
  { id: "requests",             label: "Requests",             Icon: Inbox             },
  { id: "hero-photos",          label: "Hero Photos",          Icon: GalleryHorizontalEnd },
] as const satisfies readonly { id: Tab; label: string; Icon: React.ComponentType<{ size?: number }> }[];

export const NAV_SORTED = [...NAV].sort((a, b) => {
  // Keep Overview and Analytics at top
  if (a.id === "overview") return -1;
  if (b.id === "overview") return 1;
  if (a.id === "analytics") return -1;
  if (b.id === "analytics") return 1;
  // Sort rest alphabetically by label
  return a.label.localeCompare(b.label);
});

// Sidebar sections. Every NAV id appears in exactly one group.
export const NAV_GROUPS: { label: string | null; ids: Tab[] }[] = [
  { label: null,        ids: ["overview", "analytics"] },
  { label: "Inbox",     ids: ["messages", "requests", "mail", "prayer-submissions", "comments", "feedback"] },
  { label: "Content",   ids: ["posts", "series", "tags", "library", "gallery", "testimonials", "announcements"] },
  { label: "Ministry",  ids: ["discipleship", "trainings", "participant-habits", "faith-tests", "upcoming", "event-registrations"] },
  { label: "People",    ids: ["users", "subscribers", "logs"] },
  { label: "Site pages", ids: ["hero-photos", "credo", "my-story"] },
];

export const NAV_BY_ID = Object.fromEntries(NAV.map((n) => [n.id, n])) as Record<Tab, (typeof NAV)[number]>;

// TAILWIND CLASS CONSTANTS
export const TW = {
  // Buttons
  btn:     "inline-flex items-center gap-2 font-poppins text-[11px] font-medium cursor-pointer rounded-lg transition-all duration-200 active:scale-[.97] border-0",
  gold:    "bg-gradient-to-br from-[#546cfa] to-[#546cfa] text-[#fff] px-5 py-2.5 shadow-[0_2px_12px_rgba(84,108,250,.25)] hover:from-[#3d54e0] hover:to-[#3d54e0] hover:shadow-[0_4px_18px_rgba(84,108,250,.4)]",
  ghost:   "bg-white/5 text-white/50 border border-white/10 px-5 py-2.5 hover:bg-white/[.09] hover:text-white/85 hover:border-white/[.18]",
  danger:  "bg-red-500/10 text-red-400 border border-red-500/20 px-5 py-2.5 hover:bg-red-500/[.18] hover:border-red-500/30",
  sm:      "!px-3 !py-1.5 !text-[10px] !rounded-lg gap-1",
  // Badges
  badge:   "font-poppins text-[10px] font-medium px-2.5 py-0.5 inline-block rounded-full",
  bPub:    "bg-[rgba(84,108,250,.12)] text-[#546cfa] border border-[rgba(84,108,250,.2)]",
  bDft:    "bg-white/[.06] text-white/40 border border-white/[.08]",
  bSent:   "bg-blue-500/10 text-blue-400 border border-blue-500/20",
  bOpen:   "bg-green-500/10 text-green-400 border border-green-500/20",
  bNew:    "bg-[rgba(84,108,250,.16)] text-[#546cfa] border border-[rgba(84,108,250,.25)]",
  bSending:"bg-blue-500/10 text-blue-400 border border-blue-500/20",
  bFailed: "bg-red-500/10 text-red-400 border border-red-500/20",
  // Form
  field:   "mb-5",
  label:   "font-poppins text-[11px] font-medium text-white/50 block mb-2",
  input:   "w-full bg-white/[.04] border border-white/[.09] rounded-lg text-[#eef0f5] font-poppins text-sm px-4 py-3 outline-none transition-all focus:border-[rgba(84,108,250,.5)] focus:bg-white/[.06] focus:shadow-[0_0_0_3px_rgba(84,108,250,.08)]",
  select:  "w-full bg-white/[.04] border border-white/[.09] rounded-lg text-[#eef0f5] font-poppins text-sm px-4 py-3 outline-none transition-all focus:border-[rgba(84,108,250,.5)] focus:bg-white/[.06] focus:shadow-[0_0_0_3px_rgba(84,108,250,.08)]",
  tarea:   "w-full bg-white/[.04] border border-white/[.09] rounded-lg text-[#eef0f5] font-poppins text-sm px-4 py-3 outline-none transition-all focus:border-[rgba(84,108,250,.5)] focus:bg-white/[.06] focus:shadow-[0_0_0_3px_rgba(84,108,250,.08)] resize-y min-h-[200px]",
  // Typography
  pgTitle: "font-poppins text-[22px] sm:text-[30px] font-bold text-[#eef0f5] leading-tight tracking-tight",
  pgSub:   "font-poppins text-[12px] sm:text-[13px] text-white/40 mt-1.5",
  sTitle:  "font-poppins text-[16px] sm:text-[18px] font-semibold text-[#eef0f5]",
  sHead:   "flex flex-wrap justify-between items-center gap-3 mb-6",
  // Table
  tWrap:   "overflow-x-auto rounded-lg border border-white/[.06] overflow-hidden -mx-4 px-4 sm:mx-0 sm:px-0",
  th:      "font-poppins text-[11px] font-semibold text-white/[.35] px-3 sm:px-5 py-3.5 text-left border-b border-white/[.06] bg-white/[.025] whitespace-nowrap",
  td:      "px-3 sm:px-5 py-4 text-sm text-white/60 border-b border-white/[.04] align-middle font-poppins",
  // Actions
  actRow:  "flex gap-1.5 items-center flex-wrap",
  // Empty
  empty:   "font-poppins text-base text-white/25 py-16 text-center",
  // Overlay / modal
  overlay: "fixed inset-0 bg-black/[.82] backdrop-blur-xl z-[9000] flex items-center justify-center p-0 sm:p-5",
  modal:   "bg-[#0b0c12] border-0 sm:border sm:border-white/[.08] rounded-none sm:rounded-lg w-full h-full sm:h-auto max-w-none sm:max-w-[720px] max-h-none sm:max-h-[90vh] overflow-y-auto p-5 sm:p-10 shadow-[0_32px_80px_rgba(0,0,0,.7),0_0_0_1px_rgba(255,255,255,.04)]",
  panel:   "bg-[#0b0c12] border-0 sm:border sm:border-white/[.08] rounded-none sm:rounded-lg w-full h-full sm:h-auto max-w-none sm:max-w-[640px] max-h-none sm:max-h-[90vh] overflow-y-auto flex flex-col shadow-[0_32px_80px_rgba(0,0,0,.7),0_0_0_1px_rgba(255,255,255,.04)]",
  pHead:   "flex justify-between items-center px-4 sm:px-7 py-5 sm:py-6 border-b border-white/[.06] flex-shrink-0",
  pBody:   "p-4 sm:p-7 flex-1 overflow-y-auto",
  pFoot:   "flex flex-wrap gap-2.5 justify-end px-4 sm:px-7 py-4 sm:py-5 border-t border-white/[.055] bg-black/[.12] flex-shrink-0 rounded-b-2xl",
  fTitle:  "font-poppins text-[17px] sm:text-[20px] font-bold text-[#eef0f5]",
  // Message cards
  msgCard: "bg-[#0b0c12] border border-white/[.06] border-l-[3px] border-l-transparent rounded-lg p-5 transition-all duration-200 mb-2 hover:border-l-[rgba(84,108,250,.35)] hover:shadow-[0_4px_20px_rgba(0,0,0,.25)]",
  msgNew:  "!bg-[rgba(84,108,250,.03)] !border-[rgba(84,108,250,.15)] !border-l-[rgba(84,108,250,.6)]",
  msgHead: "flex justify-between items-start gap-4 flex-wrap",
  msgName: "font-poppins text-[15px] font-semibold text-[#eef0f5] flex items-center gap-2 flex-wrap",
  msgMeta: "font-poppins text-[11px] text-white/[.35] mt-1",
  msgSubj: "font-poppins text-[12px] italic text-white/45 mt-1",
  msgBody: "mt-4 pt-4 border-t border-white/[.05] font-poppins text-sm leading-[1.8] text-white/[.65] break-words",
  // Mail sub-nav (utility tabs: Compose / Inbox / Sent)
  mNav:    "flex gap-1 mb-6 overflow-x-auto bg-white/[.03] border border-white/[.06] rounded-lg p-1 w-fit",
  mTab:    "flex items-center gap-2 px-4 py-2.5 font-poppins text-[12px] font-medium text-white/40 bg-transparent border-0 cursor-pointer rounded-lg flex-shrink-0 transition-all whitespace-nowrap hover:text-white/75 hover:bg-white/5",
  mAct:    "!text-[#546cfa] !bg-[rgba(84,108,250,.1)]",
  // Mail section switcher (big segmented toggle: Email Campaigns | Email Templates)
  mSeg:    "flex gap-1 mb-7 bg-white/[.03] border border-white/[.06] rounded-lg p-1.5",
  mSegTab: "flex-1 flex items-center justify-center gap-1.5 sm:gap-2.5 px-2 sm:px-6 py-3 sm:py-3.5 font-poppins text-[11px] sm:text-[13px] font-semibold text-white/45 bg-transparent border-0 cursor-pointer rounded-lg transition-all whitespace-nowrap hover:text-white/75 hover:bg-white/5",
  mSegAct: "!text-[#fff] !bg-gradient-to-r !from-[#546cfa] !to-[#546cfa] !shadow-[0_2px_16px_rgba(84,108,250,.3)] hover:!text-[#fff]",
  // Filter chips (All / Drafts / Sent)
  chipRow: "flex gap-2 items-center",
  chip:    "font-poppins text-[11px] font-medium px-4 py-2 rounded-lg cursor-pointer transition-all border bg-white/[.03] text-white/45 border-white/[.08] hover:text-white/75 hover:bg-white/[.06]",
  chipAct: "!bg-[rgba(84,108,250,.12)] !text-[#546cfa] !border-[rgba(84,108,250,.25)]",
  // Progress (recipients sent / total)
  progWrap:"w-full h-1.5 bg-white/[.06] rounded-full overflow-hidden mt-1.5 min-w-[80px]",
  progBar: "h-full bg-gradient-to-r from-[#546cfa] to-[#8b9cff] rounded-full transition-all duration-500",
  // Stats
  stat:    "bg-[#0b0c12] p-4 sm:p-6 border border-white/[.06] rounded-lg relative overflow-hidden cursor-default transition-all duration-[250ms] group hover:border-[rgba(84,108,250,.22)] hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,.4),0_0_0_1px_rgba(84,108,250,.1)]",
  statNum: "adm-stat-num font-poppins text-[24px] sm:text-[32px] font-bold leading-none mb-2 tabular-nums",
  statLbl: "font-poppins text-[11px] sm:text-[12px] font-medium text-white/[.40]",
  // Icon button
  iconBtn: "bg-white/5 border border-white/[.08] text-white/40 cursor-pointer p-2 rounded-lg flex items-center transition-all hover:bg-white/10 hover:text-white/80",
  // Quick reply
  qReply:  "mt-4 p-5 bg-white/[.02] border-t border-white/5 border-l-[3px] border-l-[rgba(84,108,250,.25)] rounded-b-xl",
  // WA
  waCard:  "bg-[#0b0c12] border border-white/[.06] rounded-lg p-7",
  // Compose
  compose: "max-w-[780px]",
  // Form row
  fRow:    "grid grid-cols-1 sm:grid-cols-2 gap-4",
};
