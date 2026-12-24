"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  builderSizes,
  builderCrusts,
  builderSauces,
  builderCheeses,
  builderToppings,
  calculateBuilderPrice,
  scatterTopping,
  buildRecipeUrl,
  readSavedRecipes,
  writeSavedRecipes,
  type BuilderSize,
  type BuilderCrust,
  type BuilderSauce,
  type BuilderCheese,
  type BuilderTopping,
  type PlacedTopping,
  type PizzaRecipe,
} from "@/lib/builder";
import { PizzaCanvas, type BakePhase } from "./PizzaCanvas";
import dynamic from "next/dynamic";
const Pizza3DPreview = dynamic(
  () => import("./Pizza3DPreview").then((m) => m.Pizza3DPreview),
  { ssr: false },
);
import { ToppingArt } from "./ToppingArt";
import { Arrow } from "./Graphics";
import { playSizzle } from "@/lib/sound";
import { useRouter } from "next/navigation";
import { useCart } from "./Cart";
import { type CustomLine, lineSchema } from "@/lib/cart";
import { RecipeArt, recipeSummary } from "./RecipeArt";
import { packLayout, recipePieces } from "@/lib/builder";
import type ar from "@/messages/ar.json";

type BuilderLabels = typeof ar.builder;

function subscribeRecipes(fn: () => void) {
  window.addEventListener("forn:recipes", fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener("forn:recipes", fn);
    window.removeEventListener("storage", fn);
  };
}

function recipesSnapshot() {
  return JSON.stringify(readSavedRecipes());
}

function randomPreset(defaultName: string) {
  const pick = <T,>(arr: readonly T[]): T =>
    arr[Math.floor(Math.random() * arr.length)];
  const shuffled = [...builderToppings]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3 + Math.floor(Math.random() * 2))
    .map((t) => t.id);
  return {
    name: `${defaultName} ✨`,
    size: pick(builderSizes).id,
    crust: pick(builderCrusts).id,
    sauce: pick(builderSauces).id,
    cheese: pick(builderCheeses).id,
    toppings: shuffled,
  };
}

export function PizzaBuilder({
  locale,
  currency,
  labels: l,
  initial,
  editToken,
  initialQuantity,
}: {
  locale: string;
  currency: string;
  labels: BuilderLabels;
  editToken: string;
  initialQuantity: number;
  initial: {
    layout: string;
    name: string;
    size: BuilderSize;
    crust: BuilderCrust;
    sauce: BuilderSauce;
    cheese: BuilderCheese;
    toppings: BuilderTopping[];
  };
}) {
  const reduced = useReducedMotion();
  const [name, setName] = useState(initial.name);
  const [size, setSize] = useState<BuilderSize>(initial.size);
  const [crust, setCrust] = useState<BuilderCrust>(initial.crust);
  const [sauce, setSauce] = useState<BuilderSauce>(initial.sauce);
  const [cheese, setCheese] = useState<BuilderCheese>(initial.cheese);
  const [selectedToppings, setSelectedToppings] = useState<BuilderTopping[]>(
    initial.toppings,
  );
  const [placed, setPlaced] = useState<PlacedTopping[]>(() => recipePieces(initial));
  const [view3d, setView3d] = useState(false);
  const [showSlices, setShowSlices] = useState(false);
  const [phase, setPhase] = useState<BakePhase>("design");
  const [bakeProgress, setBakeProgress] = useState(0);
  const [toast, setToast] = useState("");
  const savedJson = useSyncExternalStore(
    subscribeRecipes,
    recipesSnapshot,
    () => "[]",
  );
  const savedRecipes = JSON.parse(savedJson) as PizzaRecipe[];
  const timerRef = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const fmt = (piastres: number) =>
    currency.replace("{amount}", String(piastres / 100));

  const total = calculateBuilderPrice({
    size,
    crust,
    sauce,
    cheese,
    toppings: selectedToppings,
  });

  const displayName = name.trim() || l.defaultName;

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  }

  const cart = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(initialQuantity);
  const [editing, setEditing] = useState(editToken);
  const [busy, setBusy] = useState(false);
  const readyDialog = useRef<HTMLDialogElement>(null);
  const recipe = { name: displayName, size, crust, sauce, cheese,
    toppings: selectedToppings, layout: packLayout(placed) };
  const recipeUrl = buildRecipeUrl(locale, { ...recipe, name });

  useEffect(() => {
    if (busy) return;
    const edit = editing ? "&edit=" + editing : "";
    const qty = quantity === 1 ? "" : "&qty=" + quantity;
    window.history.replaceState(null, "", recipeUrl + edit + qty);
  }, [recipeUrl, editing, quantity, busy]);

  useEffect(() => {
    if (phase !== "ready") return;
    const dialog = readyDialog.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, [phase]);

  function resetBake() {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setPhase("design");
    setBakeProgress(0);
  }

  function purchase(checkout: boolean) {
    if (busy || !cart.ready) return;
    const line: CustomLine = { id: "custom", size: null, extras: [], quantity, recipe };
    let previous: CustomLine | undefined;
    if (editing) {
      try {
        const result = lineSchema.safeParse(JSON.parse(sessionStorage.getItem("forn.edit." + editing) ?? "null"));
        if (!result.success || result.data.id !== "custom") return showToast(cart.order.changed);
        previous = result.data;
      } catch {
        return showToast(cart.order.storage);
      }
    }
    const error = cart.change(previous ? {type: "edit", previous, line} : {type: "add", line});
    if (error) return showToast(cart.order[error]);
    if (editing) {
      sessionStorage.removeItem("forn.edit." + editing);
      setEditing("");
    }
    readyDialog.current?.close();
    resetBake();
    setToast("");
    if (checkout) {
      window.history.replaceState(null, "", recipeUrl);
      setBusy(true);
      router.push(cart.root + "/checkout");
    } else {
      setQuantity(1);
      cart.open();
    }
  }

  function toggleTopping(id: BuilderTopping) {
    if (phase !== "design") resetBake();
    if (selectedToppings.includes(id)) {
      const next = selectedToppings.filter((t) => t !== id);
      setSelectedToppings(next);
      setPlaced((prev) => prev.filter((p) => p.id !== id));
    } else {
      if (placed.length > 93) return showToast(l.pieceLimit);
      const next = [...selectedToppings, id];
      setSelectedToppings(next);
      setPlaced((prev) => [
        ...prev,
        ...scatterTopping(id, selectedToppings.length),
      ]);
      playSizzle();
    }
  }

  function handleDropTopping(id: BuilderTopping, nx: number, ny: number) {
    if (phase !== "design" || !builderToppings.some(t => t.id === id)) return;
    if (placed.length >= 100) return showToast(l.pieceLimit);
    if (!selectedToppings.includes(id)) {
      const next = [...selectedToppings, id];
      setSelectedToppings(next);

    }
    setPlaced((prev) => [
      ...prev,
      {
        uid: `${id}-drop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        id,
        x: nx,
        y: ny,
        rot: Math.floor(Math.random() * 140 - 70),
        scale: 1.08,
      },
    ]);
    playSizzle();
  }

  function clearToppings() {
    resetBake();
    setSelectedToppings([]);
    setPlaced([]);

  }

  function applyPreset(preset: {
    name: string;
    size: BuilderSize;
    crust: BuilderCrust;
    sauce: BuilderSauce;
    cheese: BuilderCheese;
    toppings: BuilderTopping[];
  }) {
    setName(preset.name);
    setSize(preset.size);
    setCrust(preset.crust);
    setSauce(preset.sauce);
    setCheese(preset.cheese);
    setSelectedToppings(preset.toppings);
    setPlaced(
      preset.toppings.flatMap((id, idx) => scatterTopping(id, idx, idx * 3)),
    );
    resetBake();
  }

  const presets: Array<{
    key: "classic" | "fire" | "sea" | "cheese";
    size: BuilderSize;
    crust: BuilderCrust;
    sauce: BuilderSauce;
    cheese: BuilderCheese;
    toppings: BuilderTopping[];
  }> = [
    {
      key: "classic",
      size: 32,
      crust: "classic",
      sauce: "tomato",
      cheese: "mozzarella",
      toppings: ["basil", "cherry"],
    },
    {
      key: "fire",
      size: 32,
      crust: "garlic",
      sauce: "tomato",
      cheese: "extra",
      toppings: ["pepperoni", "jalapeno", "onion"],
    },
    {
      key: "sea",
      size: 32,
      crust: "garlic",
      sauce: "cream",
      cheese: "mozzarella",
      toppings: ["shrimp", "basil", "olives"],
    },
    {
      key: "cheese",
      size: 38,
      crust: "stuffed",
      sauce: "cream",
      cheese: "four",
      toppings: ["mushrooms", "corn"],
    },
  ];

  function startBake() {
    if (phase === "baking") return;
    setToast("");
    document.querySelector(".builder-stage")?.scrollIntoView({block: "center", behavior: reduced ? "instant" : "smooth"});
    if (reduced) {
      setBakeProgress(100);
      setPhase("ready");
      return;
    }
    setPhase("baking");
    setBakeProgress(0);
    if (timerRef.current) window.clearInterval(timerRef.current);
    const start = performance.now();
    const duration = 2600;
    timerRef.current = window.setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setBakeProgress(pct);
      if (pct >= 100) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setPhase("ready");
      }
    }, 30);
  }

  function saveCurrentRecipe() {
    const recipe: PizzaRecipe = {
      id: Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
      name: displayName,
      size,
      crust,
      sauce,
      cheese,
      toppings: Array.from(new Set(selectedToppings)),
      layout: packLayout(placed),
      createdAt: new Date().toISOString(),
    };
    const next = [recipe, ...savedRecipes].slice(0, 12);
    writeSavedRecipes(next);
    window.dispatchEvent(new Event("forn:recipes"));
    showToast(l.saved);
  }

  function loadRecipe(recipe: PizzaRecipe) {
    setName(recipe.name);
    setSize(recipe.size);
    setCrust(recipe.crust);
    setSauce(recipe.sauce);
    setCheese(recipe.cheese);
    setSelectedToppings(recipe.toppings);
    setPlaced(recipePieces(recipe));
    resetBake();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteRecipe(id: string) {
    const next = savedRecipes.filter((r) => r.id !== id);
    writeSavedRecipes(next);
    window.dispatchEvent(new Event("forn:recipes"));
  }

  async function shareRecipe(customUrl?: string) {
    const rel = customUrl ?? recipeUrl;
    const full = new URL(rel, window.location.origin).href;

    try {
      await navigator.clipboard.writeText(full);
      showToast(l.copied);
    } catch {
      showToast(l.copyFail);
    }
  }

  const ordering = (
    <div className="pie-order">
      <div className="pie-count">
        <div role="group" aria-label={l.qty}>
          <button disabled={quantity <= 1 || busy} aria-label={cart.order.decrease + " " + displayName}
            onClick={() => setQuantity(quantity - 1)}>−</button>
          <b>{quantity}</b>
          <button disabled={quantity >= 10 || busy} aria-label={cart.order.increase + " " + displayName}
            onClick={() => setQuantity(quantity + 1)}>+</button>
        </div>
        <motion.bdi aria-live="polite" key={total * quantity}
          initial={reduced ? false : { y: 5, opacity: 0.35 }}
          animate={{ y: 0, opacity: 1 }}>{fmt(total * quantity)}</motion.bdi>
      </div>
      <div className="pie-ctas">
        <motion.button className="pie-add" disabled={!cart.ready || busy || phase === "baking"}
          whileTap={reduced ? undefined : { scale: 0.96 }} onClick={() => purchase(false)}>
          <svg width="21" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M5 8h14l2 13H3L5 8Zm3 1V6a4 4 0 0 1 8 0v3M9 14h6m-3-3v6"/>
          </svg>
          {editing ? l.updatePie : l.addPie}
        </motion.button>
        <motion.button className="pie-now" disabled={!cart.ready || busy || phase === "baking"}
          whileTap={reduced ? undefined : { scale: 0.96 }} onClick={() => purchase(true)}>
          {l.orderNow} <Arrow />
        </motion.button>
      </div>
    </div>
  );
  const secondary = (
    <div className="pie-links">
      <button onClick={() => saveCurrentRecipe()}>{l.save}</button>
      <button onClick={() => void shareRecipe()}>{l.share}</button>
      {phase === "ready" && <button onClick={resetBake}>{l.editAgain}</button>}
    </div>
  );

  return (
    <main id="main" className="wrap builder-page">
      <div className="builder-hero-head">
        <div>
          <span className="builder-eyebrow">{l.eyebrow}</span>
          <h1>{l.title}</h1>
          <p className="builder-subtitle">{l.subtitle}</p>
        </div>
        <div className="builder-live-price" aria-live="polite">
          <span>{l.total}</span>
          <motion.bdi
            key={total * quantity}
            initial={reduced ? false : { y: 6, scale: 0.9, opacity: 0.6 }}
            animate={reduced ? undefined : { y: 0, scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 24 }}
          >
            {fmt(total * quantity)}
          </motion.bdi>
        </div>
      </div>

      <div className="builder-presets-bar">
        <span className="builder-presets-label">{l.presetsTitle}</span>
        <div className="builder-presets-list">
          {presets.map((pr) => (
            <button
              key={pr.key}
              type="button"
              className="preset-chip"
              onClick={() =>
                applyPreset({
                  name: l.presets[pr.key],
                  size: pr.size,
                  crust: pr.crust,
                  sauce: pr.sauce,
                  cheese: pr.cheese,
                  toppings: pr.toppings,
                })
              }
            >
              {l.presets[pr.key]}
            </button>
          ))}
          <button
            type="button"
            className="preset-chip preset-chip-surprise"
            onClick={() => applyPreset(randomPreset(l.defaultName))}
          >
            <span aria-hidden="true">🎲</span> {l.surprise}
          </button>
        </div>
      </div>

      <div className="builder-grid">
        {/* Sticky Visual Pizza Canvas + Wood-Fired Oven Stage */}
        <div className="builder-canvas-col">
          <div className="p3d-mode-bar" role="group" aria-label={locale === "ar" ? "وضع المعاينة" : "Preview mode"}>
            <button
              type="button"
              className={`p3d-mode-btn ${!view3d ? "is-active" : ""}`}
              onClick={() => setView3d(false)}
            >
              2D
            </button>
            <button
              type="button"
              className={`p3d-mode-btn ${view3d ? "is-active" : ""}`}
              onClick={() => setView3d(true)}
            >
              {locale === "ar" ? "3D تفاعلي 360°" : "3D Spin 360°"}
            </button>
          </div>
          {view3d ? (
            <Pizza3DPreview
              crust={crust}
              sauce={sauce}
              cheese={cheese}
              toppings={selectedToppings}
              locale={locale}
            />
          ) : (
            <PizzaCanvas
              size={size}
              crust={crust}
              sauce={sauce}
              cheese={cheese}
              placed={placed}
              toppingCount={selectedToppings.length}
              toppingsLabel={selectedToppings.length === 1 ? l.one : l.toppingsCount}
              phase={phase}
              bakeProgress={bakeProgress}
              pizzaName={displayName}
              dropPrompt={l.dropPrompt}
              tempLabel={l.temp}
              readyBadge={l.readyBadge}
              showSlices={showSlices}
              onDropTopping={handleDropTopping}
            />
          )}
          <button
            type="button"
            className="slice-guide-toggle"
            aria-pressed={showSlices}
            onClick={() => setShowSlices((v) => !v)}
          >
            <span aria-hidden="true">🍕</span> {l.sliceToggle}
          </button>

          {phase === "ready" && (
            <dialog ref={readyDialog} className="pie-ready" aria-labelledby="pie-title"
              onCancel={resetBake} onClick={e => { if (e.target === e.currentTarget) resetBake(); }}>
              <div className="pie-sheet">
                <button className="pie-close" aria-label={l.back} onClick={resetBake}>×</button>
                <div className="pie-marquee">
                  <div className="pie-rays" aria-hidden="true" />
                  <RecipeArt recipe={recipe} />
                  <span>{recipe.size} {l.cm}</span>
                </div>
                <div className="pie-copy">
                  <strong>{l.readyTitle}</strong>
                  <h2 id="pie-title" dir="auto">{displayName}</h2>
                  <p>{recipeSummary(recipe,l)}</p>
                  {ordering}
                  {secondary}
                  {toast && <p className="pie-note" role="status">{toast}</p>}
                </div>
              </div>
            </dialog>
          )}
        </div>

        {/* Interactive Controls Column */}
        <div className="builder-controls-col">
          {/* Name your pizza */}
          <section className="builder-card">
            <label htmlFor="pizza-name-input" className="builder-card-title">
              {l.nameLabel}
            </label>
            <input
              id="pizza-name-input"
              type="text"
              maxLength={40}
              className="builder-name-input"
              value={name}
              placeholder={l.namePlaceholder}
              onChange={(e) => setName(e.target.value)}
            />
          </section>

          {/* 01 Dough Size */}
          <section className="builder-card">
            <div className="builder-card-head">
              <span className="builder-step-num" dir="ltr">
                01
              </span>
              <h2>{l.sizeTitle}</h2>
            </div>
            <div className="builder-pill-grid cols-3">
              {builderSizes.map((s) => {
                const active = size === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={active}
                    className="builder-opt-btn"
                    onClick={() => {
                      setSize(s.id);
                      if (phase !== "design") resetBake();
                    }}
                  >
                    {active && !reduced && (
                      <motion.span
                        layoutId="builder-size-bg"
                        className="builder-opt-bg"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="builder-opt-content">
                      <strong>
                        {l.sizes[String(s.id) as "25" | "32" | "38"]}
                      </strong>
                      <small dir="ltr">
                        {s.id} {l.cm}
                      </small>
                      <bdi>{fmt(s.price)}</bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 02 Crust Style */}
          <section className="builder-card">
            <div className="builder-card-head">
              <span className="builder-step-num" dir="ltr">
                02
              </span>
              <h2>{l.crustTitle}</h2>
            </div>
            <div className="builder-pill-grid cols-3">
              {builderCrusts.map((c) => {
                const active = crust === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    className="builder-opt-btn"
                    onClick={() => {
                      setCrust(c.id);
                      if (phase !== "design") resetBake();
                    }}
                  >
                    {active && !reduced && (
                      <motion.span
                        layoutId="builder-crust-bg"
                        className="builder-opt-bg"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="builder-opt-content">
                      <strong>{l.crusts[c.id]}</strong>
                      <bdi>{c.price === 0 ? l.free : `+ ${fmt(c.price)}`}</bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 03 Sauce */}
          <section className="builder-card">
            <div className="builder-card-head">
              <span className="builder-step-num" dir="ltr">
                03
              </span>
              <h2>{l.sauceTitle}</h2>
            </div>
            <div className="builder-pill-grid cols-2">
              {builderSauces.map((s) => {
                const active = sauce === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={active}
                    className="builder-opt-btn builder-sauce-btn"
                    onClick={() => {
                      setSauce(s.id);
                      if (phase !== "design") resetBake();
                    }}
                  >
                    {active && !reduced && (
                      <motion.span
                        layoutId="builder-sauce-bg"
                        className="builder-opt-bg"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="builder-opt-content sauce-row">
                      <span
                        className="sauce-swatch"
                        style={{ background: s.color }}
                        aria-hidden="true"
                      />
                      <span>
                        <strong>{l.sauces[s.id]}</strong>
                        <bdi>
                          {s.price === 0 ? l.free : `+ ${fmt(s.price)}`}
                        </bdi>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 04 Cheese */}
          <section className="builder-card">
            <div className="builder-card-head">
              <span className="builder-step-num" dir="ltr">
                04
              </span>
              <h2>{l.cheeseTitle}</h2>
            </div>
            <div className="builder-pill-grid cols-2">
              {builderCheeses.map((c) => {
                const active = cheese === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={active}
                    className="builder-opt-btn"
                    onClick={() => {
                      setCheese(c.id);
                      if (phase !== "design") resetBake();
                    }}
                  >
                    {active && !reduced && (
                      <motion.span
                        layoutId="builder-cheese-bg"
                        className="builder-opt-bg"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    )}
                    <span className="builder-opt-content">
                      <strong>{l.cheeses[c.id]}</strong>
                      <bdi>{c.price === 0 ? l.free : `+ ${fmt(c.price)}`}</bdi>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 05 Draggable Toppings */}
          <section className="builder-card">
            <div className="builder-card-head toppings-head">
              <div className="builder-card-title-group">
                <span className="builder-step-num" dir="ltr">
                  05
                </span>
                <h2>{l.toppingsTitle}</h2>
              </div>
              {selectedToppings.length > 0 && (
                <button
                  type="button"
                  className="builder-clear-btn"
                  onClick={clearToppings}
                >
                  {l.clearToppings}
                </button>
              )}
            </div>
            <p className="builder-hint">{l.toppingsHint}</p>

            <div className="toppings-tray">
              {builderToppings.map((t) => {
                const active = selectedToppings.includes(t.id);
                return (
                  <motion.button
                    key={t.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      const dt = (e as unknown as React.DragEvent).dataTransfer;
                      if (dt) {
                        dt.setData("text/forn-topping", t.id);
                        dt.effectAllowed = "copy";
                      }
                    }}
                    whileTap={reduced ? undefined : { scale: 0.94 }}
                    aria-pressed={active}
                    className="topping-chip"
                    onClick={() => toggleTopping(t.id)}
                  >
                    <span className="topping-chip-icon">
                      <ToppingArt id={t.id} />
                    </span>
                    <span className="topping-chip-info">
                      <strong>{l.toppings[t.id]}</strong>
                      <bdi>+ {fmt(t.price)}</bdi>
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </section>

          {/* Primary Actions Bar */}
          <div className="builder-action-bar pie-ticket">
            <div className="pie-intro">
              <RecipeArt recipe={recipe} />
              <div>
                <strong dir="auto">{displayName}</strong>
                <p>{recipeSummary(recipe, l)}</p>
              </div>
            </div>
            {ordering}
            <button className="pie-preview" disabled={phase === "baking" || busy} onClick={startBake}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>
              </svg>
              {phase === "baking" ? l.baking : l.preview}
            </button>
            {secondary}
          </div>
        </div>
      </div>

      {/* Saved Recipes Shelf */}
      <section className="saved-recipes-section">
        <h2>{l.savedTitle}</h2>
        {savedRecipes.length === 0 ? (
          <p className="saved-empty">{l.savedEmpty}</p>
        ) : (
          <ul className="saved-recipes-grid">
            {savedRecipes.map((rec) => {
              const p = calculateBuilderPrice(rec);
              return (
                <li key={rec.id} className="saved-recipe-card">
                  <div className="saved-recipe-top">
                    <strong>{rec.name}</strong>
                    <bdi>{fmt(p)}</bdi>
                  </div>
                  <p className="saved-recipe-meta">
                    {rec.size} {l.cm} · {l.sauces[rec.sauce]} ·{" "}
                    {l.cheeses[rec.cheese]}
                  </p>
                  {rec.toppings.length > 0 && (
                    <p className="saved-recipe-tops">
                      {rec.toppings.map((id) => l.toppings[id]).join(" · ")}
                    </p>
                  )}
                  <div className="saved-recipe-actions">
                    <button
                      type="button"
                      className="builder-btn-outline"
                      onClick={() => loadRecipe(rec)}
                    >
                      {l.load}
                    </button>
                    <button
                      type="button"
                      className="builder-btn-ghost"
                      onClick={() =>
                        void shareRecipe(buildRecipeUrl(locale, rec))
                      }
                    >
                      {l.share}
                    </button>
                    <button
                      type="button"
                      className="builder-clear-btn"
                      onClick={() => deleteRecipe(rec.id)}
                    >
                      {l.delete}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <AnimatePresence>
        {phase !== "ready" && toast && (
          <motion.div
            role="status"
            aria-live="polite"
            className="builder-toast"
            initial={reduced ? false : { opacity: 0, y: 18, scale: 0.94 }}
            animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? undefined : { opacity: 0, y: 12 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
