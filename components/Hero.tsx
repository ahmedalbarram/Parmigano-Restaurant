import Link from "next/link";
import { copy, type Locale } from "@/lib/locale";
import { Arrow, Pin, Rays, Stamp } from "./Graphics";
import { Herb } from "./Herb";
import { HeroStage } from "./HeroStage";

const source = "/images/hero-pizza-1254.webp";
const candidates = [640, 960, 1254]
  .map((size) => `/images/hero-pizza-${size}.webp ${size}w`)
  .join(", ");
const mobileCandidates = candidates.split(", ").slice(0, 2).join(", ");
const frame = "(max-width: 759px) 110vw, (max-width: 1400px) 55vw, 754px";

export function Hero({ locale }: { locale: Locale }) {
  const { t, root } = copy(locale);

  const copyContent = (
    <>
      <p className="eyebrow">
        <svg
          width="23"
          height="23"
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.4"
        >
          <path d="M12 0v24M0 12h24M3.5 3.5l17 17M3.5 20.5l17-17" />
        </svg>
        {t("eyebrow")}
      </p>
      <h1>
        <span>{t("first")}</span>{" "}
        <span>
          {t("second")}
          <svg
            className="underline"
            aria-hidden="true"
            viewBox="0 0 350 27"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              pathLength="1"
              d="M345 16Q229 -6 9 21Q127 10 235 16"
              stroke="currentColor"
              strokeWidth="6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </h1>
      <p className="intro">{t("intro")}</p>
      <div className="actions">
        <Link className="cta" href={root + "/menu"}>
          {t("cta")} <Arrow />
        </Link>
        <Link className="find" href={root + "#branch"}>
          <Pin />
          <span>{t("branch")}</span>
        </Link>
      </div>
    </>
  );

  const pizzaBase = (
    <picture>
      <source
        media="(max-width:759px)"
        srcSet={mobileCandidates}
        sizes={frame}
      />
      <img
        className="base"
        src={source}
        srcSet={candidates}
        sizes={frame}
        width="1254"
        height="1254"
        alt={t("heroAlt")}
        fetchPriority="high"
        draggable={false}
      />
    </picture>
  );

  const pizzaSlice = (
    <picture>
      <source
        media="(max-width:759px)"
        srcSet={mobileCandidates}
        sizes={frame}
      />
      <img
        className="slice-img"
        src={source}
        srcSet={candidates}
        sizes={frame}
        width="1254"
        height="1254"
        alt=""
        fetchPriority="high"
        draggable={false}
      />
    </picture>
  );

  return (
    <>
      <link
        rel="preload"
        as="image"
        imageSrcSet={candidates}
        imageSizes={frame}
        media="(min-width:760px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        imageSrcSet={mobileCandidates}
        imageSizes={frame}
        media="(max-width:759px)"
        fetchPriority="high"
      />
      <HeroStage
        locale={locale}
        copyContent={copyContent}
        pizzaBase={pizzaBase}
        pizzaSlice={pizzaSlice}
        stamp={<Stamp city={t("city")} latin={t("postal")} />}
        rays={<Rays />}
        herb={<Herb />}
      />
    </>
  );
}
