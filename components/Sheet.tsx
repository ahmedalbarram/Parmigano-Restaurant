"use client";
import { useLayoutEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { animate } from "motion/mini";

export function Sheet({
  id,
  closeLabel,
  children,
}: {
  id: string;
  closeLabel: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const closing = useRef(false);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const trigger = document.querySelector<HTMLElement>(
      `[data-product="${CSS.escape(id)}"]`,
    );
    const source = trigger?.querySelector("img")?.getBoundingClientRect();
    const target = dialog.querySelector<HTMLElement>(".food-stage");
    dialog.showModal();
    const dest = target?.getBoundingClientRect();
    const shared =
      source &&
      dest &&
      source.width &&
      dest.width &&
      source.bottom > 0 &&
      source.top < innerHeight &&
      innerWidth >= 760 &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches;
    const transition =
      shared && target && source && dest
        ? animate(
            target,
            {
              transform: [
                `translate(${source.left + source.width / 2 - dest.left - dest.width / 2}px,${source.top + source.height / 2 - dest.top - dest.height / 2}px) scale(${source.width / dest.width}) rotate(-6deg)`,
                "translate(0,0) scale(1) rotate(0deg)",
              ],
            },
            { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
          )
        : null;
    document.documentElement.classList.add("sheet-open");
    return () => {
      transition?.cancel();
      document.documentElement.classList.remove("sheet-open");
      dialog.close();
      requestAnimationFrame(() => {
        if (trigger?.isConnected && !document.querySelector("dialog[open]")) {
          trigger.focus({ preventScroll: true });
          const bounds = trigger.getBoundingClientRect();
          if (bounds.top < 0 || bounds.bottom > innerHeight)
            trigger.scrollIntoView({ block: "center" });
        }
      });
    };
  }, [id]);
  async function close() {
    const dialog = ref.current;
    if (!dialog || closing.current) return;
    closing.current = true;
    dialog.dataset.closing = "true";
    await Promise.allSettled(dialog.getAnimations().map((a) => a.finished));
    if (dialog.isConnected && dialog.open) router.back();
  }
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="product-title"
      onCancel={(e) => {
        e.preventDefault();
        void close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) void close();
      }}
    >
      <div className="sheet-inner">
        <button className="dismiss" onClick={close} aria-label={closeLabel}>
          ×
        </button>
        {children}
      </div>
    </dialog>
  );
}
