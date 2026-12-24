"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clampPull, drawPull } from "@/lib/cheese-pull";
import { Arrow } from "./Graphics";

const flavors = [
  { id: "cheese", lean: 1 },
  { id: "pepperoni", lean: -1 },
  { id: "margherita", lean: .45 },
  { id: "bbq", lean: -.55 },
] as const;

// Leave a short beat for the separated slice before the next whole pizza.
const liftFraction = .92;
function position(host: HTMLElement, scene: HTMLElement) {
  const pin = parseFloat(getComputedStyle(scene).top) || 0;
  const distance = Math.max(1, host.offsetHeight - scene.offsetHeight);
  const start = window.scrollY + host.getBoundingClientRect().top - pin;
  const step = distance / flavors.length;
  const timeline = clampPull((window.scrollY - start) / distance) * flavors.length;
  const index = Math.min(Math.floor(timeline), flavors.length - 1);
  return { start, step, index, fraction: timeline - index };
}

export function CheesePull({ locale, names }: {
  locale: "ar" | "en";
  names: Record<(typeof flavors)[number]["id"], string>;
}) {
  const [selected, setSelected] = useState(0);
  const { id } = flavors[selected];
  const label = names[id];
  const arabic = locale === "ar";
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLCanvasElement>(null);
  const current = useRef(0);
  const refresh = useRef<(() => void) | null>(null);

  function choose(index: number) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = index;
      setSelected(index);
      refresh.current?.();
      return;
    }
    const { start, step, fraction } = position(section.current!, frame.current!.parentElement!);
    window.scrollTo({
      top: start + step * (index + Math.min(.97, Math.max(.01, fraction))),
      behavior: "instant",
    });
  }

  useEffect(() => {
    const host = section.current!;
    const canvas = frame.current!;
    const scene = canvas.parentElement!;
    const images = scene.querySelectorAll<HTMLImageElement>(":scope > img");
    const context = canvas.getContext("2d");
    if (!context) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let visible = false;
    let previous = -1;
    let lastScrollY = window.scrollY;
    let lastTime = 0;
    let smoothVelocity = 0;
    let lastRenderedVel = 0;
    const meterFill = scene.querySelector<HTMLElement>(".pull-meter-fill");
    const meterPct = scene.querySelector<HTMLElement>(".pull-meter-pct");
    function paint(now = 0) {
      raf = 0;
      if (!visible) return;
      const dt = lastTime ? Math.max(16, now - lastTime) : 16;
      const rawVel = (window.scrollY - lastScrollY) / dt;
      lastScrollY = window.scrollY;
      lastTime = now;
      const clampedVel = Math.max(-2.2, Math.min(2.2, rawVel));
      smoothVelocity += (clampedVel - smoothVelocity) * 0.25;

      const timeline = position(host, scene);
      const index = reduced.matches ? current.current : timeline.index;
      const baseProgress = reduced.matches ? .48 : clampPull(timeline.fraction / liftFraction);
      const velBoost = reduced.matches ? 0 : Math.min(0.14, Math.abs(smoothVelocity) * 0.08);
      const progress = clampPull(baseProgress + (baseProgress > 0.02 && baseProgress < 0.96 ? velBoost * Math.sign(smoothVelocity || 1) : 0));
      const { id, lean } = flavors[index];
      const image = images[index];
      if (!image.complete || !image.naturalWidth) return;
      if (previous === progress && Math.abs(lastRenderedVel - smoothVelocity) < 0.01 && scene.dataset.flavor === id) return;
      if (current.current !== index) {
        current.current = index;
        setSelected(index);
      }
      previous = progress;
      lastRenderedVel = smoothVelocity;
      const dynamicLean = lean + (reduced.matches ? 0 : smoothVelocity * 0.35);
      context!.setTransform(canvas.width / 700, 0, 0, canvas.height / 820, 0, 0);
      drawPull(context!, image, progress, dynamicLean);
      if (scene.dataset.flavor && scene.dataset.flavor !== id && !reduced.matches) {
        canvas.animate([
          { transform: "scale(.88) rotate(" + (-8 * lean) + "deg)", opacity: .5 },
          { transform: "scale(1.03) rotate(" + lean + "deg)", opacity: 1, offset: .72 },
          { transform: "none", opacity: 1 },
        ], { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" });
      }
      scene.dataset.flavor = id;
      scene.style.setProperty("--lift", String(progress));
      scene.style.setProperty("--stretch-v", String(Math.abs(smoothVelocity).toFixed(2)));
      if (meterFill) meterFill.style.transform = `scaleX(${Math.max(0.04, progress)})`;
      if (meterPct) meterPct.textContent = `${Math.round(progress * 100)}%`;
      scene.dataset.painted = "true";
    }
    function request() {
      if (visible && !raf) raf = requestAnimationFrame(paint);
    }
    refresh.current = request;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      request();
    }, { rootMargin: "450px 0px" });
    observer.observe(host);
    const resize = new ResizeObserver(request);
    resize.observe(host);
    resize.observe(scene);
    images.forEach(image => image.addEventListener("load", request));
    window.addEventListener("scroll", request, { passive: true });
    reduced.addEventListener("change", request);
    return () => {
      refresh.current = null;
      observer.disconnect();
      resize.disconnect();
      images.forEach(image => image.removeEventListener("load", request));
      window.removeEventListener("scroll", request);
      reduced.removeEventListener("change", request);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={section} id="cheese-pull" className="pull" aria-labelledby="pull-title">
      <div className="pull-stage">
        <div className="pull-copy">
          <span className="pull-tag" aria-live="polite">
            <span aria-hidden="true">✳</span>
            {label}
          </span>
          <h2 id="pull-title">
            {arabic ? "شدّ" : "Cheese"}{" "}
            <em>{arabic ? "الجبنة" : "Pull"}</em>
          </h2>
          <svg className="pull-swoop" viewBox="0 0 190 92" fill="none" aria-hidden="true">
            <path d="M5 79C61 88 112 42 86 33C58 24 66 116 179 10M143 14Q169 10 183 6L175 41" />
          </svg>
        </div>
        {flavors.map(flavor => {
          const texture = flavor.id === "cheese" ? "/images/cheese-pull.webp" : "/images/pull-" + flavor.id + ".webp";
          return (
            // eslint-disable-next-line @next/next/no-img-element -- load the four textures together near the stage
            <img key={flavor.id} src={texture} alt="" width="1000" height="800" loading="lazy"
              style={{ opacity: flavor.id === "cheese" ? 1 : 0 }}
              onError={event => {
                const img = event.currentTarget;
                if (img.getAttribute("src") === texture) img.src = "/images/menu-" + flavor.id + "-640.webp";
              }} />
          );
        })}
        <canvas ref={frame} width="1400" height="1640" role="img"
          aria-label={arabic ? "شريحة بيتزا بتترفع وخيوط الجبنة بتتمط لحد ما تتقطع" :
            "A slice lifts away from the pizza, stretching strands of melted cheese until they snap."} />
        <div className="pull-actions">
          <div className="pull-cue">
            <span aria-hidden="true">↓</span>
            {arabic ? "انزل عشان ترفع الشريحة" : "Scroll to lift the slice"}
            <i aria-hidden="true" />
          </div>
          <div className="pull-meter" aria-hidden="true">
            <span className="pull-meter-label">
              {arabic ? "قوّة الشدّ" : "Stretch"}
            </span>
            <span className="pull-meter-track">
              <span className="pull-meter-fill" />
            </span>
            <b className="pull-meter-pct" dir="ltr">0%</b>
          </div>
          <div className="pull-picker" role="group" aria-label={arabic ? "اختار البيتزا" : "Choose a pizza"}>
            {flavors.map((flavor, index) => (
              <button key={flavor.id} type="button" aria-pressed={index === selected}
                aria-label={names[flavor.id]} title={names[flavor.id]}
                onClick={() => choose(index)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- existing transparent menu thumbnails */}
                <img loading="lazy" src={`/images/menu-${flavor.id}-320.webp`} alt="" width="80" height="64" />
              </button>
            ))}
          </div>
          <Link href={`/${locale}/menu/${id}`} className="pull-link" scroll={false}>
            {arabic ? "اطلب " + (id === "cheese" ? "الأربع جبن" : label) : "Order " + label} <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
