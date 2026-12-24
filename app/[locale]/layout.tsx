import { Cairo, Caveat, El_Messiri, Outfit } from "next/font/google";
import "../globals.css";
import "../stage-two.css";
import "../orders.css";
import "../home-choreo.css";
import "../theme.css";
import "../menu-showcase.css";
import "../builder.css";
import "../interactive.css";
import "../micro.css";
import "../parmejano-pages.css";
import "../parmejano-menu.css";
import "../product-detail.css";
import "../staff-portal.css";
import "../customer-account.css";
import { CartProvider } from "@/components/Cart";
import { SmartCursor } from "@/components/SmartCursor";
import { PageCurtain } from "@/components/PageCurtain";
import { ParmejanoLogo } from "@/components/ParmejanoLogo";
import { SiteHeader } from "@/components/SiteHeader";
import { MoveToTop } from "@/components/MoveToTop";
import { SocialFooterIcons } from "@/components/SocialHub";
import { SharedImageFlight } from "@/components/SharedImageFlight";
import { cartLabels } from "@/lib/locale";
import Link from "next/link";
import { copy, readLocale, type PageProps } from "@/lib/locale";
import { Nav, LocaleLink } from "@/components/Nav";
import { customerCopy } from "@/lib/customer-account";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-parmejano-script",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-parmejano-sans",
  display: "swap",
});

const elMessiri = El_Messiri({
  subsets: ["arabic"],
  weight: ["500", "600", "700"],
  variable: "--font-ar-display",
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-ar-body",
  display: "swap",
});

export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

export async function generateMetadata({ params }: PageProps) {
  const locale = await readLocale(params);
  const { t } = copy(locale);
  return {
    title: t("title"),
    description: t("desc"),
    robots: { index: false, follow: false },
    alternates: {
      canonical: `/${locale}`,
      languages: {
        ar: "/ar",
        en: "/en",
      },
    },
    openGraph: {
      title: t("title"),
      description: t("desc"),
      type: "website",
      locale: locale === "ar" ? "ar_EG" : "en_US",
      siteName: t("brand"),
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("desc"),
    },
  };
}

export default async function Layout({
  children,
  detail,
  params,
}: PageProps & { children: React.ReactNode; detail: React.ReactNode }) {
  const locale = await readLocale(params);
  const { t, root, other } = copy(locale);
  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${caveat.variable} ${outfit.variable} ${elMessiri.variable} ${cairo.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("forn.theme.v1");if(!t&&matchMedia("(prefers-color-scheme:dark)").matches)t="dark";if(t==="dark"){document.documentElement.dataset.theme="dark";document.documentElement.style.colorScheme="dark"}}catch(e){}`,
          }}
        />
      </head>
      <body>
        <CartProvider labels={cartLabels(locale)} root={root}>
          <Link className="skip" href="#main">
            {t("skip")}
          </Link>
          <SiteHeader>
            <div className="wrap mast">
              <Link
                href={root}
                className="brand pmj-brand-link"
                aria-label={t("brand") + " · " + t("home")}
              >
                <ParmejanoLogo compact />
              </Link>
              <Nav
                other={other}
                labels={{
                  navigation: t("nav"),
                  toggle: t("toggle"),
                  language: t("language"),
                  theme: t("theme"),
                  soundOn: t("micro.soundOn"),
                  soundOff: t("micro.soundOff"),
                  account: customerCopy[locale].account,
                }}
                links={[
                  { href: root + "/menu", label: t("menu"), icon: "menu" },
                  { href: root + "/build", label: t("builder.nav"), icon: "build" },
                  { href: root + "/about", label: locale === "ar" ? "عن المطعم" : "About", icon: "about" },
                  { href: root + "/contact", label: locale === "ar" ? "تواصل ومكاننا" : "Contact", icon: "contact" },
                  { href: root + "/reservations", label: locale === "ar" ? "حجز طاولة" : "Reservations", icon: "reservations" },
                ]}
              />
            </div>
          </SiteHeader>
          {children}
          {detail}
          <PageCurtain />
          <SharedImageFlight />
          <SmartCursor
            labels={{
              view: t("micro.cursorView"),
              drag: t("micro.cursorDrag"),
              lift: t("micro.cursorLift"),
            }}
          />
          <footer className="site-footer">
            <div className="wrap footer-grid">
              <div className="footer-brand-col">
                <Link href={root} className="brand footer-brand pmj-brand-link">
                  <ParmejanoLogo showTagline />
                </Link>
                <p className="footer-tagline">{t("intro")}</p>
                <SocialFooterIcons locale={locale} />
              </div>
              <div className="footer-col">
                <h3>{t("nav")}</h3>
                <Link href={root + "/menu"}>{t("menu")}</Link>
                <Link href={root + "/build"}>{t("builder.nav")}</Link>
                <Link href={root + "/about"}>{t("pages.about")}</Link>
                <Link href={root + "/contact"}>{t("pages.contact")}</Link>
                <Link href={root + "/reservations"}>{t("pages.reservations")}</Link>
                <Link href={root + "/account"}>{customerCopy[locale].account}</Link>
                <Link href={root + "/faq"}>{locale === "ar" ? "الأسئلة الشائعة" : "FAQ"}</Link>
              </div>
              <div className="footer-col">
                <h3>{t("branch")}</h3>
                <p>{t("location")}</p>
                <p>{t("pickup")}</p>
                <a href="tel:+201016256336" dir="ltr">
                  01016256336
                </a>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Parmejano+Kafr+Abdo+Alexandria"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("pages.maps")}
                </a>
                <a
                  href="https://www.talabat.com/egypt/parmejano"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("pages.talabat")}
                </a>
                <a
                  href="https://heylink.me/Parmejano/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t("pages.heylink")}
                </a>
                <LocaleLink other={other} language={t("language")} />
              </div>
            </div>
            <div className="wrap footer-bottom">
              <p>{t("disclosure")}</p>
              <div className="footer-bottom-end">
                <span dir="ltr" lang="en">
                  {t("credit")}
                </span>
                <MoveToTop
                  label={locale === "ar" ? "ارجع للأعلى" : "Move to top"}
                />
              </div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
