"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import "./search-select.css";

export type SearchSelectOption = { value: string; label: string; hint?: string };

interface SearchSelectProps {
  options: SearchSelectOption[];
  value: string; // "" = nothing chosen
  onChange: (value: string) => void;
  id?: string; // on the trigger, so <label htmlFor> works
  name?: string; // renders <input type="hidden" name value> for plain forms
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  disabled?: boolean;
  required?: boolean;
  clearable?: boolean;
  className?: string;
  /** "compact": no box of its own, so it can sit inside a filter pill or a filter cell (text and chevron only). */
  variant?: "default" | "compact";
  /** Value that means "no filter" (e.g. "any"). When selected, the trigger and that row use the lighter placeholder color. */
  defaultValue?: string;
  /** false: no visible search box (short lists such as Experience or Pay). Keyboard use is unchanged. */
  searchable?: boolean;
}

type Row = { kind: "clear" } | { kind: "option"; option: SearchSelectOption };

const PAGE_STEP = 8;

function fold(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Folded copy of `text` plus, for each folded char, the index of its source char in `text`. */
function foldWithMap(text: string): { folded: string; map: number[] } {
  let folded = "";
  const map: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const piece = fold(text[i]);
    for (let k = 0; k < piece.length; k++) {
      folded += piece[k];
      map.push(i);
    }
  }
  return { folded, map };
}

function highlight(text: string, query: string): ReactNode {
  if (!query) return text;
  const { folded, map } = foldWithMap(text);
  const at = folded.indexOf(query);
  if (at < 0) return text;
  const start = map[at];
  const end = map[at + query.length - 1] + 1;
  return (
    <>
      {text.slice(0, start)}
      <mark className="ss-mark">{text.slice(start, end)}</mark>
      {text.slice(end)}
    </>
  );
}

export function SearchSelect({
  options,
  value,
  onChange,
  id,
  name,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No matches",
  ariaLabel,
  ariaLabelledBy,
  disabled = false,
  required = false,
  clearable = false,
  className,
  variant = "default",
  defaultValue,
  searchable = true,
}: SearchSelectProps) {
  const uid = useId();
  const listId = `${uid}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [typed, setTyped] = useState(false);
  const [active, setActive] = useState(0);
  const [up, setUp] = useState(false);

  const selected = useMemo(() => options.find((o) => o.value === value), [options, value]);

  const isDefault = !selected || (defaultValue !== undefined && value === defaultValue);

  const foldedQuery = fold(query.trim());

  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    if (clearable && selected && !foldedQuery) out.push({ kind: "clear" });
    for (const option of options) {
      if (
        !foldedQuery ||
        fold(option.label).includes(foldedQuery) ||
        (option.hint ? fold(option.hint).includes(foldedQuery) : false)
      ) {
        out.push({ kind: "option", option });
      }
    }
    return out;
  }, [options, foldedQuery, clearable, selected]);

  const optionCount = rows.filter((r) => r.kind === "option").length;
  const activeIndex = rows.length ? Math.min(active, rows.length - 1) : -1;
  const optId = (i: number) => `${uid}-opt-${i}`;

  const openPanel = useCallback(
    (initialQuery = "") => {
      if (disabled) return;
      const q = initialQuery;
      const fq = fold(q.trim());
      const hasClear = clearable && !!selected && !fq;
      const visible = options.filter(
        (o) => !fq || fold(o.label).includes(fq) || (o.hint ? fold(o.hint).includes(fq) : false),
      );
      let idx = 0;
      if (!fq && selected) {
        const at = visible.findIndex((o) => o.value === selected.value);
        idx = (hasClear ? 1 : 0) + Math.max(at, 0);
      }
      setQuery(q);
      setTyped(false);
      setUp(false);
      setActive(idx);
      setOpen(true);
    },
    [disabled, clearable, selected, options],
  );

  const closePanel = useCallback((returnFocus: boolean) => {
    setOpen(false);
    setQuery("");
    setTyped(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  const pick = useCallback(
    (row: Row | undefined) => {
      if (!row) return;
      const next = row.kind === "clear" ? "" : row.option.value;
      closePanel(true);
      if (next !== value) onChange(next);
    },
    [closePanel, onChange, value],
  );

  // Focus the search box when the panel opens. The panel always opens downward (owner, 9 Dec 2026);
  // if it runs past the bottom of the window, scroll the page just enough to show it.
  useLayoutEffect(() => {
    if (!open) return;
    setUp(false);
    const panel = panelRef.current;
    if (panel) {
      const r = panel.getBoundingClientRect();
      // On phones a bar is fixed to the bottom of the screen (about 80px), so keep the list clear of it.
      const guard = window.innerWidth <= 768 ? 84 : 0;
      const overflow = r.bottom + 12 + guard - window.innerHeight;
      if (overflow > 0) window.scrollBy({ top: overflow, behavior: "smooth" });
    }
    // Compact filter pills: center the panel under the whole pill, kept at least 8px from each screen edge.
    if (panel && variant === "compact") {
      const anchor = (rootRef.current?.closest(".fc-tag-pill, .jb-f") as HTMLElement | null) ?? rootRef.current;
      if (anchor && rootRef.current) {
        const a = anchor.getBoundingClientRect();
        const rootLeft = rootRef.current.getBoundingClientRect().left;
        const w = panel.getBoundingClientRect().width;
        const vw = document.documentElement.clientWidth;
        const want = a.left + a.width / 2 - w / 2;
        const left = Math.max(8, Math.min(want, vw - 8 - w));
        panel.style.left = `${left - rootLeft}px`;
      }
    }
    inputRef.current?.focus({ preventScroll: true });
  }, [open, variant]);

  // Keep the active row visible inside the list (no page scrolling).
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const list = listRef.current;
    const el = document.getElementById(optId(activeIndex));
    if (!list || !el) return;
    const top = el.offsetTop;
    const bottom = top + el.offsetHeight;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex, rows]);

  // Outside pointer press closes without change.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!rootRef.current || rootRef.current.contains(t)) return;
      // A press on this select's own label or filter pill is a toggle (handled by its click), not an outside press.
      const anchor = variant === "compact" ? (rootRef.current.closest(".fc-tag-pill, .jb-f") as HTMLElement | null) : null;
      if (anchor?.contains(t)) return;
      const lab = id ? document.querySelector(`label[for="${CSS.escape(id)}"]`) : null;
      if (lab?.contains(t)) return;
      closePanel(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, closePanel, variant, id]);

  // Filter pills: a click anywhere on the pill (its small label too) toggles the dropdown like a click on the value.
  useEffect(() => {
    if (variant !== "compact" || disabled) return;
    const anchor = rootRef.current?.closest(".fc-tag-pill, .jb-f") as HTMLElement | null;
    if (!anchor) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current?.contains(e.target as Node)) return;
      if (open) closePanel(false);
      else {
        openPanel();
      }
    };
    anchor.addEventListener("click", onClick);
    return () => anchor.removeEventListener("click", onClick);
  }, [variant, disabled, open, closePanel, openPanel]);

  const move = (delta: number) => {
    if (!rows.length) return;
    setActive((activeIndex + delta + rows.length * 8) % rows.length);
  };
  const moveClamped = (delta: number) => {
    if (!rows.length) return;
    setActive(Math.max(0, Math.min(rows.length - 1, activeIndex + delta)));
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (open && e.key === "Escape") {
      // Focus can stay on the trigger after a label click: Escape still closes only this list (not a dialog around it).
      e.preventDefault();
      e.stopPropagation();
      closePanel(true);
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPanel();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      openPanel(e.key);
      setTyped(true);
    }
  };

  const onSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(-1);
        break;
      case "Home":
        if (!query) {
          e.preventDefault();
          setActive(0);
        }
        break;
      case "End":
        if (!query) {
          e.preventDefault();
          setActive(Math.max(rows.length - 1, 0));
        }
        break;
      case "PageDown":
        e.preventDefault();
        moveClamped(PAGE_STEP);
        break;
      case "PageUp":
        e.preventDefault();
        moveClamped(-PAGE_STEP);
        break;
      case "Enter":
        e.preventDefault();
        if (activeIndex >= 0) pick(rows[activeIndex]);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        closePanel(true);
        break;
      case "Tab":
        // Put focus on the trigger first so the browser's Tab moves on from the component.
        triggerRef.current?.focus();
        closePanel(false);
        break;
    }
  };

  const shown = selected?.label ?? "";
  const triggerLabel = ariaLabel ? (shown ? `${ariaLabel}: ${shown}` : `${ariaLabel}: ${placeholder}`) : undefined;
  const liveText = open && typed ? (optionCount === 0 ? emptyText : `${optionCount} ${optionCount === 1 ? "result" : "results"}`) : "";

  return (
    <div
      ref={rootRef}
      className={`ss-root${variant === "compact" ? " ss-compact" : ""}${searchable ? "" : " ss-no-search"}${className ? ` ${className}` : ""}`}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null;
        if (open && next && rootRef.current && !rootRef.current.contains(next)) closePanel(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={triggerLabel}
        aria-labelledby={ariaLabelledBy}
        aria-required={required || undefined}
        disabled={disabled}
        className={`ss-trigger${open ? " is-open" : ""}`}
        onClick={() => (open ? closePanel(false) : openPanel())}
        onKeyDown={onTriggerKeyDown}
      >
        <span className={`ss-value${isDefault ? " is-placeholder" : ""}`}>{selected ? selected.label : placeholder}</span>
        <svg className="ss-chev" viewBox="0 0 12 12" fill="none" stroke="#64748B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="2.5 4.5 6 8 9.5 4.5" />
        </svg>
      </button>
      {name ? <input type="hidden" name={name} value={selected ? selected.value : ""} disabled={disabled} /> : null}
      <div className="ss-hidden-live" aria-live="polite" role="status">
        {liveText}
      </div>

      {open ? (
        <div
          ref={panelRef}
          className={`ss-panel${up ? " is-up" : ""}`}
          // Inside a <label>, a click on the panel would otherwise re-click the trigger.
          onClick={(e) => e.preventDefault()}
        >
          <div className="ss-search">
            <svg className="ss-search-icon" viewBox="0 0 16 16" fill="none" stroke="#64748B" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="7" cy="7" r="4.5" />
              <line x1="10.5" y1="10.5" x2="14" y2="14" />
            </svg>
            <input
              ref={inputRef}
              type="text"
              className="ss-search-input"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded="true"
              aria-controls={listId}
              aria-activedescendant={activeIndex >= 0 ? optId(activeIndex) : undefined}
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setTyped(true);
                setActive(0);
              }}
              onKeyDown={onSearchKeyDown}
            />
          </div>
          <ul ref={listRef} id={listId} role="listbox" className="ss-list" aria-label={ariaLabel ?? searchPlaceholder}>
            {rows.map((row, i) => {
              const isSelected = row.kind === "option" && row.option.value === value;
              const cls = `ss-option${i === activeIndex ? " is-active" : ""}${isSelected ? " is-selected" : ""}${row.kind === "clear" ? " ss-clear" : ""}${row.kind === "option" && defaultValue !== undefined && row.option.value === defaultValue ? " is-default" : ""}`;
              return (
                <li
                  key={row.kind === "clear" ? "__clear" : row.option.value}
                  id={optId(i)}
                  role="option"
                  aria-selected={isSelected}
                  className={cls}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseMove={() => i !== active && setActive(i)}
                  onClick={() => pick(row)}
                >
                  {row.kind === "clear" ? (
                    <span className="ss-option-text">Clear selection</span>
                  ) : (
                    <span className="ss-option-text">
                      {highlight(row.option.label, foldedQuery)}
                      {row.option.hint ? <span className="ss-hint">{highlight(row.option.hint, foldedQuery)}</span> : null}
                    </span>
                  )}
                  {isSelected ? (
                    <svg className="ss-check" viewBox="0 0 16 16" fill="none" stroke="#1D4ED8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
                    </svg>
                  ) : null}
                </li>
              );
            })}
            {optionCount === 0 ? (
              <li className="ss-empty" role="presentation">
                {emptyText}
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
