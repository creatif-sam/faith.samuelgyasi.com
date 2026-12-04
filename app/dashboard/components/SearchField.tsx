"use client";
import { Search, X } from "lucide-react";

/** Search box for the My Trainings and Browse tabs. */
export default function SearchField({
  value, onChange, label, placeholder, clearLabel,
}: { value: string; onChange: (v: string) => void; label: string; placeholder: string; clearLabel: string }) {
  return (
    <div className="dash-search-wrap dash-search-inline" role="search">
      <Search size={15} aria-hidden />
      <input
        type="search"
        className="dash-search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button type="button" className="dash-search-clear" aria-label={clearLabel} onClick={() => onChange("")}>
          <X size={14} aria-hidden />
        </button>
      )}
    </div>
  );
}
