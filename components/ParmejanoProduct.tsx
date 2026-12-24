"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./Cart";

export type ProductDetail = {
  slug: string;
  name: string;
  category: string;
  ingredients: string[];
  image: string;
  base: number | null;
  reference: boolean;
  unavailable: boolean;
  extras: { id: string; name: string; price: number }[];
};

export function ParmejanoProduct({ item, modal }: { item: ProductDetail; modal: boolean }) {
  const { change, ready, price, root, open, order } = useCart();
  const ar = root === "/ar";
  const [qty, setQty] = useState(1);
  const [extras, setExtras] = useState<string[]>([]);
  const [notice, setNotice] = useState<{ text: string; error: boolean }>();
  const [copied, setCopied] = useState(false);
  const path = root + "/menu/" + encodeURIComponent(item.slug);
  const unit = item.base === null ? null : item.base + item.extras.reduce(
    (sum, extra) => sum + (extras.includes(extra.id) ? extra.price : 0), 0,
  );

  function add() {
    if (item.unavailable || unit === null) return;
    const error = change({
      type: "add",
      line: { id: "parmejano", slug: item.slug, size: null, quantity: qty, extras },
    });
    setNotice({ text: error ? order[error] : order.added, error: Boolean(error) });
    if (!error && !modal) open();
  }

  async function share() {
    const url = new URL(path, location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
      setNotice({ error: true, text: ar ? "انسخ عنوان الصفحة من المتصفح." : "Copy the link from the address bar." });
    }
  }

  const Heading = modal ? "h2" : "h1";
  return (
    <div className={modal ? "pd-layout pd-quick" : "pd-layout"}>
      <div className="pd-visual">
        <div className="pd-orbit" aria-hidden="true" />
        <div className="pd-image">
          <Image src={item.image} alt={item.name} fill
            loading="eager"
            sizes="(max-width: 760px) 90vw, 530px" />
        </div>
      </div>
      <div className="pd-copy">
        {!modal && <Link className="pd-back" href={root + "/menu"}>{ar ? "المنيو" : "Menu"} <span aria-hidden="true">/</span> {item.category}</Link>}
        {modal && <p className="pd-back">{item.category}</p>}
        <Heading id="product-title">{item.name}</Heading>
        <div className="pd-price">
          <bdi>{item.base === null ? (ar ? "السعر غير متاح" : "Price unavailable") : price(item.base)}</bdi>
          {item.base !== null && item.reference && <span>{ar ? "سعر مرجعي" : "Reference price"}</span>}
        </div>
        {!modal && item.ingredients.length > 0 && <div className="pd-ingredients">
          <h3>{ar ? "المكونات" : "Ingredients"}</h3>
          <ul>{item.ingredients.map((ingredient, index) => <li key={index}>{ingredient}</li>)}</ul>
        </div>}
        {item.extras.length > 0 && !item.unavailable && unit !== null && (
          <details className="pd-extra-options" open={modal ? undefined : true}>
          <summary>{ar ? "إضافات اختيارية" : "Optional extras"}
            {extras.length > 0 && <bdi> ({extras.length})</bdi>}
          </summary>
          <fieldset className="pd-extras">
            <legend>{ar ? "الإضافات" : "Extras"}</legend>
            {item.extras.map(extra => (
              <label key={extra.id}>
                <input type="checkbox" checked={extras.includes(extra.id)} onChange={event => {
                  const checked = event.target.checked;
                  setExtras(current => checked ? [...current, extra.id] : current.filter(id => id !== extra.id));
                  setNotice(undefined);
                }} />
                <span>{extra.name}</span><bdi>+ {price(extra.price)}</bdi>
              </label>
            ))}
          </fieldset>
          </details>
        )}
        <div className="pd-order">
          <div className="pd-order-summary">
            <div className="pd-qty" role="group" aria-label={ar ? "الكمية" : "Quantity"}>
              <button type="button" disabled={qty <= 1 || item.unavailable || unit === null}
                aria-label={ar ? "قلّل الكمية" : "Decrease quantity"} onClick={() => setQty(qty - 1)}>−</button>
              <output>{qty}</output>
              <button type="button" disabled={qty >= 10 || item.unavailable || unit === null}
                aria-label={ar ? "زوّد الكمية" : "Increase quantity"} onClick={() => setQty(qty + 1)}>+</button>
            </div>
            {unit !== null && <div className="pd-total" aria-live="polite">
              <span>{ar ? "الإجمالي" : "Total"}</span><bdi>{price(unit * qty)}</bdi>
            </div>}
          </div>
          <button className="pd-add" type="button" onClick={add} disabled={!ready || item.unavailable || unit === null}>
            {item.unavailable ? (ar ? "غير متاح حاليًا" : "Currently unavailable") :
              unit === null ? (ar ? "السعر غير متاح" : "Price unavailable") : (ar ? "ضيف للسلة" : "Add to cart")}
          </button>
          {notice && <p role={notice.error ? "alert" : "status"}>{notice.text}</p>}
        </div>
        <div className="pd-links">
          {modal && (
            // A full navigation opts out of route interception.
            <a href={path}>{ar ? "افتح صفحة المنتج" : "Open full product page"} ↗</a>
          )}
          {!modal && <button type="button" onClick={() => void share()}>
            {copied ? (ar ? "الرابط اتنسخ" : "Link copied") : (ar ? "انسخ رابط المنتج" : "Copy product link")}
          </button>}
        </div>
      </div>
    </div>
  );
}
