"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  
  useScroll,
  useSpring,
  useTransform} from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { PARMEJANO_VIDEOS, type VenueVideo } from "@/lib/parmejano-gallery";

function ReelCard({
  video,
  index,
  locale,
  activeId,
  globalMuted,
  onActivate,
  onToggleMute,
  onOpenCinema,
}: {
  video: VenueVideo;
  index: number;
  locale: "ar" | "en";
  activeId: string | null;
  globalMuted: boolean;
  onActivate: (id: string) => void;
  onToggleMute: () => void;
  onOpenCinema: (video: VenueVideo) => void;
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const cardRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hovered, setHovered] = useState(false);
  const [progress, setProgress] = useState(0);
  const isPlaying = hovered || activeId === video.id;

  // Subtle vertical scroll parallax rhythm (staggered columns feel alive)
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.35,
  });
  const offsetY = useTransform(
    smooth,
    [0, 1],
    index % 3 === 1 ? [28, -28] : index % 3 === 2 ? [-18, 22] : [14, -14],
  );

  // Auto-activate when scrolled nicely into viewport center
  useEffect(() => {
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.62) {
            onActivate(video.id);
          }
        }
      },
      { threshold: [0.62, 0.8] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [video.id, onActivate]);

  // Play / pause video smoothly based on hover or scroll-active state
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isPlaying) {
      el.muted = globalMuted;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Fallback: retry muted if browser blocks unmuted autoplay
          el.muted = true;
          el.play().catch(() => {});
        });
      }
    } else {
      el.pause();
    }
  }, [isPlaying, globalMuted]);

  const num = String(index + 1).padStart(2, "0");

  return (
    <motion.article
      ref={cardRef}
      className={`rc-card ${isPlaying ? "is-playing" : ""} ${hovered ? "is-hovered" : ""}`}
      style={reduced ? undefined : { y: offsetY }}
      initial={reduced ? false : { opacity: 0, y: 42, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.62,
        delay: (index % 3) * 0.08,
        ease: [0.22, 1, 0.36, 1],
      }}
      onMouseEnter={() => {
        setHovered(true);
        onActivate(video.id);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setHovered(true);
        onActivate(video.id);
      }}
      onBlur={() => setHovered(false)}
    >
      <div className="rc-media" onClick={() => onOpenCinema(video)}>
        <video
          ref={videoRef}
          src={video.src}
          poster={video.poster}
          muted={globalMuted}
          loop
          playsInline
          preload="metadata"
          className="rc-video"
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration > 0) {
              setProgress((v.currentTime / v.duration) * 100);
            }
          }}
        />
        <div className="rc-scrim" aria-hidden="true" />

        {/* Top badges */}
        <div className="rc-top">
          <span className="rc-index" dir="ltr">
            {video.badgeAr ? (isAr ? video.badgeAr : video.badgeEn) : num}
          </span>
          <span className={`rc-live-pill ${isPlaying ? "is-on" : ""}`}>
            <span className="rc-live-dot" aria-hidden="true" />
            {isPlaying
              ? isAr
                ? "شغّال الآن"
                : "Playing"
              : isAr
                ? "مرّر للتشغيل"
                : "Hover to play"}
          </span>
        </div>

        {/* Center play ring when paused */}
        <span className={`rc-play-ring ${isPlaying ? "is-hidden" : ""}`} aria-hidden="true">
          ▶
        </span>

        {/* Bottom caption + quick actions */}
        <div className="rc-bottom">
          <h3>{isAr ? video.titleAr : video.titleEn}</h3>
          <p>{isAr ? video.captionAr : video.captionEn}</p>

          <div className="rc-actions">
            <button
              type="button"
              className="rc-action-btn is-primary"
              onClick={(e) => {
                e.stopPropagation();
                onOpenCinema(video);
              }}
            >
              {isAr ? "شاشة كاملة ↗" : "Full screen ↗"}
            </button>
            <button
              type="button"
              className="rc-action-btn"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMute();
              }}
              aria-label={globalMuted ? (isAr ? "تشغيل الصوت" : "Unmute") : (isAr ? "كتم الصوت" : "Mute")}
            >
              {globalMuted ? "🔇" : "🔊"}
            </button>
          </div>
        </div>

        {/* Live playback progress bar */}
        <div className="rc-progress" aria-hidden="true">
          <span style={{ width: `${isPlaying ? progress : 0}%` }} />
        </div>
      </div>
    </motion.article>
  );
}

export function VideoReel({
  locale,
  videos = PARMEJANO_VIDEOS,
}: {
  locale: "ar" | "en";
  videos?: VenueVideo[];
}) {
  const isAr = locale === "ar";
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState<string | null>(videos[0]?.id ?? null);
  const [globalMuted, setGlobalMuted] = useState(true);
  const [cinema, setCinema] = useState<VenueVideo | null>(null);

  const activeIdx = cinema ? videos.findIndex((v) => v.id === cinema.id) : -1;

  function stepCinema(dir: 1 | -1) {
    if (activeIdx < 0 || videos.length === 0) return;
    const next = (activeIdx + dir + videos.length) % videos.length;
    setCinema(videos[next]);
  }

  return (
    <section className="rc-section" id="reels">
      <div className="rc-glow" aria-hidden="true" />
      <div className="wrap rc-wrap">
        <div className="rc-head">
          <div>
            <span className="pj-eyebrow-pill">
              <span className="pj-dot" aria-hidden="true" />
              {isAr ? "فيديوهات حقيقية · كفر عبده" : "Real footage · Kafr Abdo"}
            </span>
            <h2 className="rc-title">
              {isAr ? "بارميجانو " : "Inside Parmejano "}
              <span className="pj-hero-accent">
                {isAr ? "على أرض الواقع" : "in motion"}
              </span>
            </h2>
            <p className="rc-sub">
              {isAr
                ? "الـ 12 فيديو الحقيقيين من داخل المكان — أحدث 6 فيديوهات للكريسماس والموسم في الأول. مرّر بالماوس أو انزل بالسكرول وهتشتغل تلقائي واحد ورا التاني."
                : "All 12 real reels from inside Parmejano — the 6 newest Christmas reels lead the top. Hover or scroll through to auto-play each reel in sequence."}
            </p>
          </div>

          <button
            type="button"
            className="pj-btn-glass"
            onClick={() => setGlobalMuted((m) => !m)}
          >
            {globalMuted
              ? isAr
                ? "🔇 شغّل الصوت"
                : "🔇 Unmute all"
              : isAr
                ? "🔊 اكتم الصوت"
                : "🔊 Mute all"}
          </button>
        </div>

        <div className="rc-grid">
          {videos.map((video, idx) => (
            <ReelCard
              key={video.id}
              video={video}
              index={idx}
              locale={locale}
              activeId={activeId}
              globalMuted={globalMuted}
              onActivate={setActiveId}
              onToggleMute={() => setGlobalMuted((m) => !m)}
              onOpenCinema={(v) => {
                setCinema(v);
                setActiveId(v.id);
              }}
            />
          ))}
        </div>
      </div>

      {/* Full-Screen Cinema Modal */}
      <AnimatePresence>
        {cinema ? (
          <motion.div
            className="rc-cinema-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCinema(null)}
          >
            <motion.div
              className="rc-cinema-modal"
              initial={reduced ? false : { opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <video
                key={cinema.src}
                src={cinema.src}
                poster={cinema.poster}
                controls
                autoPlay
                loop
                playsInline
                className="rc-cinema-video"
              />
              <div className="rc-cinema-bar">
                <div>
                  <strong>{isAr ? cinema.titleAr : cinema.titleEn}</strong>
                  <span>{isAr ? cinema.captionAr : cinema.captionEn}</span>
                </div>
                <div className="rc-cinema-controls">
                  <button
                    type="button"
                    className="rc-action-btn"
                    onClick={() => stepCinema(-1)}
                    aria-label={isAr ? "الفيديو السابق" : "Previous reel"}
                  >
                    {isAr ? "→" : "←"}
                  </button>
                  <button
                    type="button"
                    className="rc-action-btn"
                    onClick={() => stepCinema(1)}
                    aria-label={isAr ? "الفيديو التالي" : "Next reel"}
                  >
                    {isAr ? "←" : "→"}
                  </button>
                  <button
                    type="button"
                    className="rc-action-btn is-primary"
                    onClick={() => setCinema(null)}
                    aria-label={isAr ? "إغلاق" : "Close"}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
