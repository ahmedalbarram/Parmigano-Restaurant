"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { normalizeSearch } from "@/lib/product";
import type { ShowcaseItem } from "@/lib/presentation";
import { categories } from "@/lib/catalog";
import { Food } from "./Food";
import { Arrow } from "./Graphics";
import { triggerSharedImageFlight } from "./SharedImageFlight";

type BadgeKind = "best" | "hot" | "new";

const ITEM_BADGES: Partial<Record<string, BadgeKind>> = {
  margherita: "best",
  pepperoni: "best",
  bbq: "best",
  cheese: "best",
  sausage: "hot",
  diavola: "hot",
  buffalo: "hot",
  truffle: "new",
  pesto: "new",
  burrata: "new",
  hibiscus: "new",
  cannoli: "new",
  caprese: "new",
};

type Props = {
  items: ShowcaseItem[];
  root: string;
  initialCompact: boolean;
  initialSearch: string;
  initialGroup: string;
  availableGroups?: string[];
  labels: Record<string, string | Record<BadgeKind, string> | undefined> & {
    badges?: Record<BadgeKind, string>;
  };
};

function ShowcaseCard({
  item,
  index,
  compact,
  root,
  labels,
}: {
  item: ShowcaseItem;
  index: number;
  compact: boolean;
  root: string;
  labels: Props["labels"];
}) {
  const reducedMotion = useReducedMotion();
  const reduced = reducedMotion || compact;
  const cardRef = useRef<HTMLLIElement>(null);
  const reversed = index % 2 === 1;
  const num = String(index + 1).padStart(2, "0");

  // Editorial tone cycle for visual depth & rhythm
  const tone =
    item.group === "drinks" || item.group === "coldDrinks"
      ? "sage"
      : item.group === "hotDrinks"
        ? "dark"
        : item.group === "desserts"
          ? "butter"
          : index % 4 === 0
            ? "cream"
            : index % 4 === 1
              ? "dark"
              : index % 4 === 2
                ? "butter"
                : "sage";

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.34,
  });

  const isRound = item.group === "pizza";
  const dishY = useTransform(smooth, [0, 1], [24, -24]);
  const dishRotate = useTransform(
    smooth,
    [0, 0.5, 1],
    isRound ? (reversed ? [14, 0, -10] : [-14, 0, 10]) : [3, 0, -3],
  );
  const dishScale = useTransform(smooth, [0, 0.45, 0.85, 1], [0.88, 1.04, 1, 0.94]);
  const indexY = useTransform(smooth, [0, 1], [-28, 36]);
  const copyY = useTransform(smooth, [0, 0.5, 1], [12, 0, -10]);
  const orbitRotate = useTransform(smooth, [0, 1], [0, reversed ? -90 : 90]);

  const inner = (
    <>
      <motion.span
        className="showcase-index"
        aria-hidden="true"
        style={reduced ? undefined : { y: indexY }}
      >
        {num}
      </motion.span>

      <div className="showcase-media-col">
        <motion.div
          className="showcase-orbit"
          aria-hidden="true"
          style={reduced ? undefined : { rotate: orbitRotate }}
        />
        <svg className="dish-rays" aria-hidden="true" viewBox="0 0 76 68">
          <path d="M7 33 14 6M26 42 51 13M36 58 68 51" />
        </svg>
        <div className="showcase-glow" aria-hidden="true" />
        <motion.div
          className="showcase-dish-wrap"
          style={
            reduced
              ? undefined
              : { y: dishY, rotate: dishRotate, scale: dishScale }
          }
        >
          <Food item={item} large />
        </motion.div>
      </div>

      <motion.div
        className="showcase-copy-col"
        style={reduced ? undefined : { y: copyY }}
      >
        <div className="showcase-meta-row">
          <span className="showcase-group-pill">
            {item.groupLabel ?? (labels[item.group] as string)}
          </span>
          {(item.badgeKind ?? ITEM_BADGES[item.id]) && labels.badges && (
            <span
              className="stamp-badge"
              data-kind={item.badgeKind ?? ITEM_BADGES[item.id]}
            >
              {labels.badges[(item.badgeKind ?? ITEM_BADGES[item.id])!]}
            </span>
          )}
          <span className="showcase-num-chip" dir="ltr" aria-hidden="true">
            #{num}
          </span>
        </div>

        <h2 className="showcase-title">{item.name}</h2>
        <p className="showcase-desc">{item.ingredients}</p>

        <div className="showcase-variants">
          {item.variants.map((v) => (
            <div key={v.label} className="showcase-variant-chip">
              {v.label && <span>{v.label}</span>}
              <bdi>{v.price}</bdi>
            </div>
          ))}
        </div>

        <div className="showcase-cta-row">
          <span className="showcase-cta-pill">
            {item.soldOut
              ? (labels.soldOut as string)
              : item.group === "pizza"
                ? (labels.sizes as string)
                : (labels.details as string)}
            {!item.soldOut && <Arrow />}
          </span>
        </div>
      </motion.div>
    </>
  );

  return (
    <motion.li
      ref={cardRef}
      key={item.id}
      id={item.id}
      layout={!reduced}
      className="showcase-item"
      data-reversed={reversed ? "true" : undefined}
      initial={reduced ? false : { opacity: 0, y: 54, scale: 0.97 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.95, y: -18 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
    >
        <Link
          className="menu-dish showcase-card"
          data-tone={tone}
          data-product={item.id}
          data-sold-out={item.soldOut || undefined}
          href={root + "/menu/" + item.id}
          scroll={false}
          onClick={(e) => {
            const img = e.currentTarget.querySelector("img");
            triggerSharedImageFlight(img);
          }}
        >
          {inner}
        </Link>
    </motion.li>
  );
}

export function Catalog({
  items,
  root,
  labels,
  initialCompact,
  initialSearch,
  initialGroup,
  availableGroups,
}: Props) {
  const reduced = useReducedMotion();
  const searchRef = useRef<HTMLInputElement>(null);
  const [compact, setCompact] = useState(initialCompact);
  const filters: string[] = ["all", ...(availableGroups ?? categories)];
  const [term, setTerm] = useState(initialSearch);
  const [group, setGroup] = useState<string>(
    filters.find((id) => id === initialGroup) ?? "all",
  );

  const words = normalizeSearch(term).split(" ");
  const visible = items.filter(
    (item) =>
      (group === "all" || item.group === group) &&
      words.every((word) => item.search.includes(word)),
  );

  function update(value: string, selected: string, dense = compact) {
    setCompact(dense);
    setTerm(value);
    setGroup(selected);
    const query = new URLSearchParams();
    if (value) query.set("q", value);
    if (selected !== "all") query.set("group", selected);
    if (dense) query.set("view", "compact");
    history.replaceState(
      null,
      "",
      root + "/menu" + (query.size ? "?" + query : ""),
    );
  }

  function reset() {
    update("", "all");
    searchRef.current?.focus();
  }

  return (
    <>
      <div className="menu-tools">
        <div className="lookup" role="search">
          <svg
            aria-hidden="true"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 7 7" />
          </svg>
          <input
            ref={searchRef}
            value={term}
            maxLength={80}
            aria-label={labels.search as string}
            placeholder={root === "/ar" ? "دوّر في المنيو" : "Search menu"}
            onChange={(e) => update(e.target.value, "all")}
            onKeyDown={(e) => {
              if (e.key === "Escape") reset();
            }}
          />
          {term && (
            <button type="button" onClick={reset} aria-label={labels.clear as string}>
              ×
            </button>
          )}
        </div>

        <div className="menu-views">
          {(["showcase", "compact"] as const).map(view => (
            <button type="button" key={view} aria-pressed={compact === (view === "compact")}
              title={labels[view] as string} aria-label={labels[view] as string}
              onClick={() => update(term, group, view === "compact")}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                {view === "showcase" ? (
                  <path d="M2 3h20v7H2zm0 11h20v7H2z" />
                ) : (
                  <path d="M2 2h8v8H2zm12 0h8v8h-8zM2 14h8v8H2zm12 0h8v8h-8z" />
                )}
              </svg>
            </button>
          ))}
        </div>
      </div>
      <nav
        className="menu-filters menu-filters-kinetic"
        aria-label={labels.categories as string}
      >
        <div className="menu-filters-row">
          {filters.map((id) => {
            const active = group === id;
            const count =
              id === "all"
                ? items.length
                : items.filter((it) => it.group === id).length;
            return (
              <button
                type="button"
                key={id}
                aria-pressed={active}
                className="menu-filter-btn"
                onClick={(e) => {
                  update(term, id);
                  e.currentTarget.scrollIntoView({
                    block: "nearest",
                    inline: "nearest",
                  });
                }}
              >
                {active && !reduced && (
                  <motion.span
                    layoutId="menu-filter-pill"
                    className="menu-filter-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {active && reduced && (
                  <span className="menu-filter-pill" aria-hidden="true" />
                )}
                <span className="menu-filter-label">
                  {labels[id] as string}{" "}
                  <span className="menu-filter-count" aria-hidden="true">
                    {count}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <p role="status" className="sr-only">
        {labels.results as string} {visible.length}
      </p>

      {!visible.length && (
        <motion.div
          className="empty-result"
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32 }}
        >
          <h2>{labels.noResults as string}</h2>
          <button className="cta" onClick={reset}>
            {labels.reset as string}
          </button>
        </motion.div>
      )}

      <ul key={compact ? "grid" : "large"} className="product-list product-list-showcase" data-compact={compact}>
        <AnimatePresence mode="popLayout">
          {visible.map((item, idx) => (
            <ShowcaseCard
              key={item.id}
              item={item}
              index={idx}
              compact={compact}
              root={root}
              labels={labels}
            />
          ))}
        </AnimatePresence>
      </ul>
      {visible.length > 2 && (
        <button type="button" className="menu-return" onClick={() => {
          window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
          searchRef.current?.focus({ preventScroll: true });
        }}>
          <span aria-hidden="true">↑</span> {labels.backToMenu as string}
        </button>
      )}
    </>
  );
}
