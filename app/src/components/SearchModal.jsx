import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useDialog } from "../hooks/useDialog";
import { buildSearchIndex, searchItems } from "../utils/searchIndex";

/** `onNavigate(route)` opens the exact case, lesson or learn item. */
export default function SearchModal({ open, onClose, onNavigate, generatedCompanies }) {
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const index = useMemo(() => buildSearchIndex(generatedCompanies), [generatedCompanies]);
  const { dialogRef, dialogProps } = useDialog({ open, onClose });

  const results = useMemo(() => searchItems(index, query), [index, query]);

  const selectResult = useCallback((item) => {
    onClose();
    onNavigate(item.route);
  }, [onClose, onNavigate]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[selectedIndex]) {
      e.preventDefault();
      selectResult(results[selectedIndex]);
    }
  };

  // Cmd+K / Ctrl+K open-toggle is owned by App.jsx, which renders this modal.

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-4 sm:pt-[15vh]" onClick={onClose}>
      <div className="fixed inset-0 bg-black/40" />
      <div
        ref={dialogRef}
        {...dialogProps}
        aria-label="Search"
        className="relative bg-surface-container-lowest rounded-xl shadow-2xl w-full max-w-lg ghost-border overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 border-b border-outline-variant/40">
          <span className="material-symbols-outlined text-[20px] text-on-surface-variant" aria-hidden="true">search</span>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label="Search"
            aria-expanded={results.length > 0}
            aria-controls="search-results"
            aria-activedescendant={results.length > 0 ? `search-result-${selectedIndex}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search cases, lessons, terms"
            className="flex-1 min-w-0 min-h-12 text-base sm:text-sm bg-transparent text-on-surface placeholder:text-on-surface-variant focus:outline-none"
          />
          <button onClick={onClose} className="min-h-10 px-2 text-sm text-on-surface-variant hover:text-on-surface">
            Close
          </button>
        </div>

        <div id="search-results" role="listbox" aria-label="Results" className="max-h-[60vh] sm:max-h-96 overflow-y-auto py-2">
          {results.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-on-surface-variant">
              Nothing matches. Try a company, a lesson, or a term such as DSO.
            </p>
          ) : (
            results.map((item, i) => (
              <button
                key={`${item.type}-${item.title}-${item.route}`}
                id={`search-result-${i}`}
                role="option"
                aria-selected={i === selectedIndex}
                tabIndex={-1}
                onClick={() => selectResult(item)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors ${
                  i === selectedIndex ? "bg-surface-container-high" : "hover:bg-surface-container-low"
                }`}
              >
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant" aria-hidden="true">{item.icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-on-surface truncate">{item.title}</span>
                  <span className="block text-xs text-on-surface-variant truncate">{item.subtitle}</span>
                </span>
                <span className="text-xs text-on-surface-variant capitalize">{item.type}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
