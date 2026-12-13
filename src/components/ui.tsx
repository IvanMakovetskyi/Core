import { X, Plus, Trash2, ChevronRight } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
export function Page({
  title,
  meta,
  children,
  actions,
}: {
  title: string;
  meta?: ReactNode;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <main>
      <header>
        <div>
          <h1>{title}</h1>
          {meta && <p>{meta}</p>}
        </div>
        <div className="row">{actions}</div>
      </header>
      {children}
    </main>
  );
}
export function Card({
  title,
  icon: Icon,
  actions,
  children,
  className = "",
}: {
  title?: ReactNode;
  icon?: LucideIcon;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={"card " + className}>
      {(title || actions) && (
        <div className="cardhead">
          <h2>
            {Icon && <Icon />}
            {title}
          </h2>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}
export function Add({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="primary" onClick={onClick}>
      <Plus />
      {children}
    </button>
  );
}
export function Delete({
  onDelete,
  label = "Delete",
}: {
  onDelete: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      className="rose"
      title={label}
      aria-label={label}
      onClick={() => {
        if (confirm(label + "? This cannot be undone.")) onDelete();
      }}
    >
      <Trash2 />
    </button>
  );
}
export function Tabs({
  items,
  value,
  onChange,
}: {
  items: readonly string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="tabs">
      {items.map((t) => (
        <button key={t} aria-pressed={value === t} onClick={() => onChange(t)}>
          {t}
        </button>
      ))}
    </div>
  );
}
export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      {label}
      {children}
    </label>
  );
}
export function Select({
  items,
  value,
  onChange,
  label,
  placeholder,
}: {
  items: readonly (string | { id: string; title: string })[];
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {items.map((a) =>
        typeof a === "string" ? (
          <option key={a}>{a}</option>
        ) : (
          <option key={a.id} value={a.id}>
            {a.title}
          </option>
        ),
      )}
    </select>
  );
}
export function Modal({
  children,
  title,
  close,
  drawer = false,
}: {
  children: ReactNode;
  title: string;
  close: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    el.querySelector<HTMLElement>(
      "input:not([type=checkbox]),textarea",
    )?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={drawer ? "drawer" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
      aria-label={title}
    >
      <div className="stack">
        <div className="between">
          <h2>{title}</h2>
          <button onClick={close} aria-label="Close">
            <X />
          </button>
        </div>
        {children}
        <Feedback />
      </div>
    </dialog>
  );
}
import { useStore } from "@/services/workspace";
export function Feedback() {
  const { error, toast } = useStore();
  return error || toast ? (
    <div role="status" className="toast">
      {error || toast}
    </div>
  ) : null;
}
export function Empty({
  children = "Nothing here yet.",
}: {
  children?: ReactNode;
}) {
  return <p className="empty">{children}</p>;
}
export function Meter({
  value,
  color = "var(--accent)",
}: {
  value: number;
  color?: string;
}) {
  return (
    <div className="meter">
      <div
        style={{
          width: Math.min(100, Math.max(0, value * 100)) + "%",
          background: color,
        }}
      />
    </div>
  );
}
export function Row({
  title,
  meta,
  open,
}: {
  title: string;
  meta?: ReactNode;
  open: () => void;
}) {
  return (
    <button className="flat grow text-left" onClick={open}>
      <span className="grow">
        {title}
        <small>{meta}</small>
      </span>
      <ChevronRight />
    </button>
  );
}
export function download(
  name: string,
  text: string,
  type = "application/json",
) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
