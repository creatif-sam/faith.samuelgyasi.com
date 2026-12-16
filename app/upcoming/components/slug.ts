export function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
}

/**
 * Gives every event its own link. When several share a title, the first one
 * created keeps the plain link and the others get their date added, so links
 * people have already shared don't change when a title is used again.
 * Pass all published events, not only the ones being shown.
 */
export function withSlugs<T extends { id: string; title: string; event_date: string | null; created_at: string }>(
  events: T[],
): (T & { slug: string })[] {
  const taken = new Set<string>();
  const slugs = new Map<string, string>();
  for (const e of [...events].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const base = slugify(e.title) || "event";
    const options = [base, ...(e.event_date ? [`${base}-${e.event_date}`] : []), `${base}-${e.id.slice(0, 8)}`];
    const slug = options.find((o) => !taken.has(o)) ?? e.id;
    taken.add(slug);
    slugs.set(e.id, slug);
  }
  return events.map((e) => ({ ...e, slug: slugs.get(e.id)! }));
}
