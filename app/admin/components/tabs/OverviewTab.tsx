import {
  ArrowRight, CalendarCheck, CheckCircle2, Eye, Heart, Mail, MailOpen, MessageCircle,
  MessageSquare, MessageSquarePlus, Plus, Users,
} from "lucide-react";
import type {
  BlogPost, Subscriber, Message, EmailLog, AnalyticsData, Tab, InboundEmail, PrayerSubmission,
  BlogComment, Feedback, EventRegistration, UpcomingEvent,
} from "../types";
import MiniBarChart from "../MiniBarChart";

interface OverviewTabProps {
  posts: BlogPost[];
  subs: Subscriber[];
  msgs: Message[];
  logs: EmailLog[];
  analytics: AnalyticsData | null;
  inbox: InboundEmail[];
  prayers: PrayerSubmission[];
  comments: BlogComment[];
  feedbacks: Feedback[];
  registrations: EventRegistration[];
  upcomingEvents: UpcomingEvent[];
  onNav: (t: Tab) => void;
  onOpenPost: (p: BlogPost | null) => void;
}

type Attention = {
  key: string; tab: Tab; count: number; label: string; preview: string | null;
  Icon: React.ComponentType<{ size?: number }>; urgent?: boolean;
};

const DAY = 86400000;

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function OverviewTab({
  posts, subs, msgs, logs, analytics, inbox, prayers, comments, feedbacks, registrations, upcomingEvents, onNav, onOpenPost,
}: OverviewTabProps) {
  const published = posts.filter((p) => p.published).length;
  const drafts = posts.length - published;
  const opened = logs.filter((l) => l.opened_at).length;
  const openRate = logs.length ? Math.round((opened / logs.length) * 100) : null;
  const since = (iso: string, days: number) => Date.now() - new Date(iso).getTime() < days * DAY;
  const newSubs = subs.filter((s) => since(s.created_at, 30)).length;

  const unreadMsgs = msgs.filter((m) => !m.read);
  const unreadInbox = inbox.filter((e) => !e.read);
  const pendingPrayers = prayers.filter((p) => !p.prayed_for);
  const urgentPrayers = pendingPrayers.filter((p) => p.is_urgent);
  const pendingComments = comments.filter((c) => !c.approved);
  const openFeedback = feedbacks.filter((f) => !f.resolved);
  const recentRegs = registrations.filter((r) => r.type !== "recording" && since(r.created_at, 7));
  const eventTitle = (id: string) => upcomingEvents.find((e) => e.id === id)?.title;

  const attention = ([
    { key: "prayer", tab: "prayer-submissions", count: pendingPrayers.length, Icon: Heart, urgent: urgentPrayers.length > 0,
      label: urgentPrayers.length ? `prayer request${pendingPrayers.length > 1 ? "s" : ""} · ${urgentPrayers.length} urgent` : `prayer request${pendingPrayers.length > 1 ? "s" : ""} waiting`,
      preview: (urgentPrayers[0] ?? pendingPrayers[0]) ? `${(urgentPrayers[0] ?? pendingPrayers[0]).name}: ${(urgentPrayers[0] ?? pendingPrayers[0]).prayer_topic}` : null },
    { key: "msgs", tab: "messages", count: unreadMsgs.length, Icon: MessageSquare,
      label: `unread message${unreadMsgs.length > 1 ? "s" : ""}`,
      preview: unreadMsgs[0] ? `${unreadMsgs[0].name}: ${unreadMsgs[0].subject || unreadMsgs[0].message}` : null },
    { key: "inbox", tab: "mail", count: unreadInbox.length, Icon: Mail,
      label: `unread email${unreadInbox.length > 1 ? "s" : ""}`,
      preview: unreadInbox[0] ? `${unreadInbox[0].from_name || unreadInbox[0].from_email}: ${unreadInbox[0].subject ?? "(no subject)"}` : null },
    { key: "comments", tab: "comments", count: pendingComments.length, Icon: MessageCircle,
      label: `comment${pendingComments.length > 1 ? "s" : ""} to approve`,
      preview: pendingComments[0] ? `${pendingComments[0].commenter_name}: “${pendingComments[0].comment_text}”` : null },
    { key: "feedback", tab: "feedback", count: openFeedback.length, Icon: MessageSquarePlus,
      label: `open feedback report${openFeedback.length > 1 ? "s" : ""}`,
      preview: openFeedback[0] ? openFeedback[0].message : null },
    { key: "regs", tab: "event-registrations", count: recentRegs.length, Icon: CalendarCheck,
      label: `registration${recentRegs.length > 1 ? "s" : ""} this week`,
      preview: recentRegs[0] ? `${recentRegs[0].name}${eventTitle(recentRegs[0].event_id) ? ` for ${eventTitle(recentRegs[0].event_id)}` : ""}` : null },
  ] satisfies Attention[]).filter((a) => a.count > 0);

  const avgDay = analytics ? Math.round((analytics.totalViews / 30) * 10) / 10 : null;
  const last14 = analytics?.dailyViews.reduce((n, d) => n + d.count, 0) ?? 0;

  const STATS: { value: string | number; label: string; sub: string; tab: Tab; Icon: React.ComponentType<{ size?: number }> }[] = [
    { value: analytics?.uniqueVisitors ?? "—", label: "Visitors", sub: "last 30 days", tab: "analytics", Icon: Users },
    { value: analytics?.totalViews ?? "—", label: "Page views", sub: avgDay !== null ? `${avgDay} a day on average` : "last 30 days", tab: "analytics", Icon: Eye },
    { value: subs.length, label: "Subscribers", sub: newSubs ? `+${newSubs} in the last 30 days` : "no new sign-ups this month", tab: "subscribers", Icon: Mail },
    { value: openRate === null ? "—" : `${openRate}%`, label: "Email open rate", sub: `${logs.length} email${logs.length === 1 ? "" : "s"} sent`, tab: "mail", Icon: MailOpen },
  ];

  const topPages = analytics?.topPages.slice(0, 5) ?? [];
  const topMax = Math.max(...topPages.map((p) => p.count), 1);

  return (
    <div className="adm-ov">
      <header className="adm-ov-head">
        <div>
          <p className="adm-ov-date">{new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="adm-ov-title">{greeting()}, Samuel</h1>
        </div>
        <button type="button" className="adm-btn-primary" onClick={() => { onNav("posts"); onOpenPost(null); }}>
          <Plus size={15} /> New post
        </button>
      </header>

      <section aria-labelledby="ov-attn">
        <h2 id="ov-attn" className="adm-ov-h2">Needs your attention</h2>
        {attention.length === 0 ? (
          <div className="adm-ov-clear">
            <CheckCircle2 size={18} />
            <span>You’re all caught up. No unread messages, prayer requests or comments waiting.</span>
          </div>
        ) : (
          <div className="adm-ov-attn">
            {attention.map((a) => (
              <button key={a.key} type="button" className={`adm-ov-attn-card${a.urgent ? " is-urgent" : ""}`} onClick={() => onNav(a.tab)}>
                <span className="adm-ov-attn-icon"><a.Icon size={16} /></span>
                <span className="adm-ov-attn-body">
                  <span className="adm-ov-attn-line"><strong>{a.count}</strong> {a.label}</span>
                  {a.preview && <span className="adm-ov-attn-preview">{a.preview}</span>}
                </span>
                <ArrowRight size={15} className="adm-ov-arrow" />
              </button>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Key numbers" className="adm-ov-stats">
        {STATS.map(({ value, label, sub, tab, Icon }) => (
          <button key={label} type="button" className="adm-ov-stat" onClick={() => onNav(tab)}>
            <span className="adm-ov-stat-label"><Icon size={14} /> {label}</span>
            <span className="adm-ov-stat-value">{value}</span>
            <span className="adm-ov-stat-sub">{sub}</span>
          </button>
        ))}
      </section>

      {analytics && (
        <section className="adm-ov-card" aria-labelledby="ov-views">
          <div className="adm-ov-card-head">
            <div>
              <h2 id="ov-views" className="adm-ov-h2 !mb-0">Page views</h2>
              <p className="adm-ov-card-sub">{last14} in the last 14 days</p>
            </div>
            <button type="button" className="adm-ov-link" onClick={() => onNav("analytics")}>Full report <ArrowRight size={14} /></button>
          </div>
          <MiniBarChart data={analytics.dailyViews} />
        </section>
      )}

      <div className="adm-ov-split">
        <section className="adm-ov-card" aria-labelledby="ov-posts">
          <div className="adm-ov-card-head">
            <div>
              <h2 id="ov-posts" className="adm-ov-h2 !mb-0">Recent posts</h2>
              <p className="adm-ov-card-sub">{published} published{drafts ? ` · ${drafts} draft${drafts > 1 ? "s" : ""}` : ""}</p>
            </div>
            <button type="button" className="adm-ov-link" onClick={() => onNav("posts")}>All posts <ArrowRight size={14} /></button>
          </div>
          {posts.length === 0 ? (
            <p className="adm-ov-empty">No posts yet.</p>
          ) : (
            <ul className="adm-ov-list">
              {posts.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <button type="button" className="adm-ov-row" onClick={() => { onNav("posts"); onOpenPost(p); }}>
                    <span className="adm-ov-row-main">
                      <span className="adm-ov-row-title">{p.title}</span>
                      <span className="adm-ov-row-meta">
                        {p.category.replace(/-/g, " ")} · {new Date(p.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </span>
                    <span className={`adm-pill${p.published ? " is-live" : ""}`}>{p.published ? "Published" : "Draft"}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="adm-ov-card" aria-labelledby="ov-pages">
          <div className="adm-ov-card-head">
            <div>
              <h2 id="ov-pages" className="adm-ov-h2 !mb-0">Top pages</h2>
              <p className="adm-ov-card-sub">last 30 days</p>
            </div>
          </div>
          {topPages.length === 0 ? (
            <p className="adm-ov-empty">No visits recorded yet.</p>
          ) : (
            <ul className="adm-ov-list">
              {topPages.map((p) => (
                <li key={p.path} className="adm-ov-page">
                  <span className="adm-ov-page-path" title={p.path}>{p.path}</span>
                  <span className="adm-ov-page-count">{p.count}</span>
                  <span className="adm-ov-page-bar" aria-hidden><span style={{ width: `${(p.count / topMax) * 100}%` }} /></span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
