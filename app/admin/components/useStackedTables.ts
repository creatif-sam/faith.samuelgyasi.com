"use client";
import { useEffect, type RefObject } from "react";

/**
 * On phones the admin tables are shown as stacked cards (see .adm-main table rules in
 * adminThemeCss). Each cell needs its column name to label itself, so copy the header
 * text into data-label on every cell, and keep doing it as tabs and rows change.
 */
export function useStackedTables(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let queued = false;
    const label = () => {
      queued = false;
      for (const table of root.querySelectorAll("table")) {
        const heads = [...table.querySelectorAll("thead th")].map((th) => th.textContent?.trim() ?? "");
        for (const row of table.querySelectorAll("tbody tr")) {
          let col = 0;
          for (const cell of row.children) {
            const name = heads[col] ?? "";
            if (cell.getAttribute("data-label") !== name) cell.setAttribute("data-label", name);
            col += (cell as HTMLTableCellElement).colSpan || 1;
          }
        }
      }
    };
    const observer = new MutationObserver(() => {
      if (!queued) { queued = true; requestAnimationFrame(label); }
    });
    observer.observe(root, { childList: true, subtree: true });
    label();
    return () => observer.disconnect();
  }, [ref]);
}
