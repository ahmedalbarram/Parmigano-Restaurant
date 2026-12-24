"use client";
import Link from "next/link";
import { CartButton } from "./Cart";
import { ThemeToggle } from "./ThemeToggle";
import { OvenSoundToggle } from "./OvenSound";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavIconName = "menu" | "build" | "about" | "contact" | "reservations" | "account";

type Props = {
  links: { href: string; label: string; icon?: NavIconName }[];
  labels: {
    navigation: string;
    toggle: string;
    language: string;
    theme: string;
    soundOn: string;
    soundOff: string;
    account: string;
  };
  other: string;
};

function NavIcon({ name }: { name?: NavIconName }) {
  if (!name) return null;
  switch (name) {
    case "account":
      return (
        <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"
          fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="12" cy="7" r="3.5" />
          <path d="M4.5 21v-1a7.5 7.5 0 0 1 15 0v1" />
        </svg>
      );
    case "menu":
      return (
        <svg className="nav-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2 3 19c5 3 13 3 18 0L12 2Z" />
          <circle cx="12" cy="11" r="1.2" fill="currentColor" />
          <circle cx="9.5" cy="15.5" r="1.2" fill="currentColor" />
          <circle cx="14.5" cy="15" r="1.2" fill="currentColor" />
        </svg>
      );
    case "build":
      return (
        <svg className="nav-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3Z" />
          <path d="M5 19l1-2 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z" />
        </svg>
      );
    case "about":
      return (
        <svg className="nav-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      );
    case "contact":
      return (
        <svg className="nav-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 21s-7-5.6-7-11a7 7 0 1 1 14 0c0 5.4-7 11-7 11Z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "reservations":
      return (
        <svg className="nav-ic" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </svg>
      );
  }
}

export function LocaleLink({
  other,
  language,
}: {
  other: string;
  language: string;
}) {
  const path = usePathname();
  const href = path.replace(/^\/(ar|en)/, "/" + other);
  return (
    <a
      className="locale"
      lang={other}
      hrefLang={other}
      href={href}
      onClick={(event) => {
        event.currentTarget.href = href + location.search + location.hash;
      }}
    >
      <svg
        width="18"
        height="18"
        aria-hidden="true"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.8"
        fill="none"
      >
        <circle cx="12" cy="12" r="10" />
        <ellipse cx="12" cy="12" rx="4.5" ry="10" />
        <path d="M2 12h20" />
      </svg>
      {language}
    </a>
  );
}

export function Nav({ links, labels, other }: Props) {
  const account = (other === "en" ? "/ar" : "/en") + "/account";
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  useEffect(() => {
    if (!open) return;
    function close() {
      setOpen(false);
    }
    function key(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }
    function outside(event: Event) {
      if (
        event.target instanceof Element &&
        !event.target.closest("#nav-links, #nav-trigger")
      )
        close();
    }
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("popstate", close);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("popstate", close);
    };
  }, [open]);

  return (
    <>
      <div className="utilities">
        <LocaleLink language={labels.language} other={other} />
        <OvenSoundToggle labelOn={labels.soundOn} labelOff={labels.soundOff} />
        <ThemeToggle label={labels.theme} />
        <Link href={account} className="customer-nav-account" title={labels.account}
          aria-label={labels.account}>
          <NavIcon name="account" />
        </Link>
        <CartButton />
        <button
          ref={toggle}
          id="nav-trigger"
          aria-expanded={open}
          aria-controls="nav-links"
          aria-label={labels.toggle}
          onClick={() => setOpen(!open)}
        >
          <svg
            aria-hidden="true"
            width="26"
            height="24"
            viewBox="0 0 26 24"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          >
            <path
              d={open ? "M4 3l18 18M4 21 22 3" : "M2 5h22M2 12h22M2 19h22"}
            />
          </svg>
        </button>
      </div>
      <nav id="nav-links" aria-label={labels.navigation} data-open={open}>
        {links.map(({ href, label, icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            <NavIcon name={icon} />
            <span>{label}</span>
          </Link>
        ))}
        <Link href={account} className="customer-mobile-account"
          aria-current={path.startsWith(account) ? "page" : undefined}
          onClick={() => setOpen(false)}>
          <NavIcon name="account" /><span>{labels.account}</span>
        </Link>
      </nav>
    </>
  );
}
