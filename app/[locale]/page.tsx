import Link from "next/link";
import { Hero } from "@/components/Hero";
import { Kitchen } from "@/components/Kitchen";
import { Reveal } from "@/components/Reveal";
import { PosterBand } from "@/components/PosterBand";
import { FoodMosaic } from "@/components/FoodMosaic";
import { CheesePull } from "@/components/CheesePull";
import { SliceWheel } from "@/components/SliceWheel";
import { PartyCalculator } from "@/components/PartyCalculator";
import { BoxUnbox } from "@/components/BoxUnbox";
import { VideoReel } from "@/components/VideoReel";
import { SocialHub } from "@/components/SocialHub";
import { ReviewsShowcase } from "@/components/ReviewsShowcase";
import { WoodOven3D } from "@/components/WoodOven3D";
import { KafrAbdoMapDelivery } from "@/components/KafrAbdoMapDelivery";
import "../cheese-pull.css";
import { Arrow, Rays, Pin } from "@/components/Graphics";
import { signatures, settings, catalog } from "@/lib/catalog";
import { copy, readLocale, type PageProps } from "@/lib/locale";
import {
  fetchCategoriesFromDb,
  fetchMediaAssetsFromDb,
  fetchOpeningHoursFromDb,
  fetchProductsFromDb,
  fetchRestaurantFromDb,
  fetchReviewsFromDb,
} from "@/lib/supabase-repo";
import { parmejanoImageFor } from "@/lib/parmejano-images";
import ar from "@/messages/ar.json";
import en from "@/messages/en.json";

export const revalidate = 60;

export default async function Home({ params }: PageProps) {
  const locale = await readLocale(params);
  const { t, root, price } = copy(locale);
  const dict = locale === "ar" ? ar : en;
  const [
    { videos },
    { data: dbRestaurant },
    { hours: hoursList },
    { reviews },
    { categories: dbCategories },
    { products: dbProducts },
  ] = await Promise.all([
    fetchMediaAssetsFromDb(),
    fetchRestaurantFromDb(),
    fetchOpeningHoursFromDb(),
    fetchReviewsFromDb(8),
    fetchCategoriesFromDb(),
    fetchProductsFromDb(),
  ]);
  const liveHours = hoursList[0];
  const delivery = dbRestaurant.deliverySettings;
  const zoneAPiastres = delivery ? delivery.zoneAFeeEgp * 100 : settings.zones.zoneA;
  const zoneBPiastres = delivery ? delivery.zoneBFeeEgp * 100 : settings.zones.zoneB;
  const wheelSlices = catalog.slices.map((s) => ({
    id: s.id,
    label: t(`items.${s.id}.name`),
    price: s.prices[0],
    image: `/images/menu-${s.id}-320.webp`,
    size: null,
  }));
  const wheelPizzas = catalog.pizza.slice(0, 8).map((p) => ({
    id: p.id,
    label: t(`items.${p.id}.name`),
    price: p.prices[1],
    image: `/images/menu-${p.id}-320.webp`,
    size: 32 as const,
  }));
  const wheelDrinks = catalog.drinks.slice(0, 8).map((d) => ({
    id: d.id,
    label: t(`items.${d.id}.name`),
    price: d.prices[0],
    image: `/images/menu-${d.id}-320.webp`,
    size: null,
  }));
  const partyPizzas = catalog.pizza.map((p) => ({
    id: p.id,
    label: t(`items.${p.id}.name`),
    price32: p.prices[1],
    image: `/images/menu-${p.id}-320.webp`,
  }));
  const tickerItems = [
    t("eyebrow"),
    t("fresh"),
    t("pickup"),
    t("brand"),
    t("eyebrow"),
    t("fresh"),
    t("pickup"),
    t("brand"),
  ];
  const mosaicTiles = [
    {
      id: "cur-10",
      src: "/media/parmejano/photos/photo-10.jpg",
      label: locale === "ar" ? "بيبروني نابوليتان" : "Neapolitan Pepperoni",
      alt: locale === "ar" ? "بيتزا بيبروني نابوليتان من بارميجانو" : "Neapolitan pepperoni pizza from Parmejano",
      href: root + "/menu",
      featured: true,
    },
    {
      id: "cur-14",
      src: "/media/parmejano/photos/photo-14.jpg",
      label: locale === "ar" ? "شدّة الجبنة" : "First Bite",
      alt: locale === "ar" ? "قضمة بيتزا بجبنة موزاريلا سايحة" : "Cheese pull bite from Parmejano",
      href: root + "/menu",
    },
    {
      id: "cur-09",
      src: "/media/parmejano/photos/photo-09.jpg",
      label: locale === "ar" ? "بيستو وطماطم مجففة" : "Pesto & Sun-Dried",
      alt: locale === "ar" ? "بيتزا بيستو وطماطم مجففة على الحطب" : "Wood-fired pesto and sun-dried tomato pizza",
      href: root + "/menu",
    },
    {
      id: "cur-12",
      src: "/media/parmejano/photos/photo-12.jpg",
      label: locale === "ar" ? "عجين 48 ساعة" : "48h Fermented",
      alt: locale === "ar" ? "شريحة بيتزا نابوليتان بأطراف مقرمشة" : "Fresh blistered Neapolitan slice",
      href: root + "/about",
    },
    {
      id: "cur-16",
      src: "/media/parmejano/photos/photo-16.jpg",
      label: locale === "ar" ? "تفاصيل النكهة" : "Oven Details",
      alt: locale === "ar" ? "لقطة قريبة للأعشاب والجبنة والسالمي" : "Macro view of herbs, mozzarella and salami",
      href: root + "/menu",
    },
    {
      id: "cur-18",
      src: "/media/parmejano/photos/photo-18.jpg",
      label: locale === "ar" ? "موكتيلات بارميجانو" : "Craft Drinks",
      alt: locale === "ar" ? "مشروب بارميجانو المنعش على صينية ذهبية" : "Parmejano signature craft drink",
      href: root + "/menu?group=coldDrinks",
    },
    {
      id: "cur-22",
      src: "/media/parmejano/photos/photo-22.jpg",
      label: locale === "ar" ? "سلامي على الحطب" : "Salami Pizza",
      alt: locale === "ar" ? "بيتزا سلامي نابوليتان على لوح خشبي" : "Neapolitan salami pizza on wooden peel",
      href: root + "/menu",
    },
    {
      id: "cur-23",
      src: "/media/parmejano/photos/photo-23.jpg",
      label: locale === "ar" ? "إسبريسو كرافت" : "Espresso Tonic",
      alt: locale === "ar" ? "مشروب إسبريسو بارد بطبقات مميزة" : "Layered cold espresso drink",
      href: root + "/menu?group=hotDrinks",
    },
  ];
  const catGroupMap = new Map(dbCategories.map((c) => [c.slug, c.group]));
  const pizzaMenu = dbProducts
    .filter((p) => catGroupMap.get(p.category) === "pizza")
    .slice(0, 8);
  const sidesSweetMenu = dbProducts
    .filter((p) => {
      const g = catGroupMap.get(p.category);
      return g === "sides" || g === "dessert" || g === "desserts";
    })
    .slice(0, 8);
  const drinksMenu = dbProducts
    .filter((p) => catGroupMap.get(p.category) === "drinks")
    .slice(0, 8);

  const bistroColumns = [
    {
      key: "pizza",
      title: locale === "ar" ? "البيتزا النابوليتان" : "Neapolitan Pizza",
      badge: locale === "ar" ? "عجين 48 ساعة" : "48h dough",
      items: pizzaMenu,
    },
    {
      key: "sides",
      title: locale === "ar" ? "مقبلات وبيتزا حلوة" : "Appetizers & Sweet",
      badge: locale === "ar" ? "للمشاركة" : "To share",
      items: sidesSweetMenu,
    },
    {
      key: "drinks",
      title: locale === "ar" ? "مشروبات ساخنة وباردة" : "Hot & Cold Drinks",
      badge: locale === "ar" ? "طازجة يومياً" : "Daily fresh",
      items: drinksMenu,
    },
  ].filter((col) => col.items.length > 0);
  return (
    <main id="main">
      <Hero locale={locale} />

      <div className="checker-band" aria-hidden="true" />

      <VideoReel locale={locale} videos={videos} />

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...tickerItems, ...tickerItems].map((label, i) => (
            <span className="ticker-item" key={i}>
              <span className="ticker-star">✦</span>
              {label}
            </span>
          ))}
        </div>
      </div>

      <PosterBand
        leftWord={locale === "ar" ? "نار الحطب" : "WOOD"}
        rightWord={locale === "ar" ? "طازجة" : "FIRED"}
        alt={t("heroAlt")}
      />

      <section className="wrap builder-promo-wrap">
        <Reveal>
          <div className="builder-promo-card">
            <div className="builder-promo-copy">
              <span className="builder-promo-eyebrow">
                {t("builder.promoEyebrow")}
              </span>
              <h2>{t("builder.promoTitle")}</h2>
              <p>{t("builder.promoBody")}</p>
              <Link className="cta" href={root + "/build"}>
                {t("builder.promoCta")} <Arrow />
              </Link>
            </div>
            <div className="builder-promo-visual" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized transparent WebP */}
              <img
                src="/images/menu-margherita-640.webp"
                width="320"
                height="256"
                loading="lazy"
                alt=""
              />
            </div>
          </div>
        </Reveal>
      </section>

      <section className="wrap fresh fresh-editorial">
        <Reveal>
          <div className="section-head">
            <h2>
              {t("fresh")}
              <Rays />
            </h2>
            <Link className="full" href={root + "/menu"}>
              {t("all")}
              <Arrow />
            </Link>
          </div>
        </Reveal>
        <ul className="signatures bento-signatures">
          {signatures.map(({ id, prices }, index) => (
            <li key={id} data-featured={index === 0 ? "true" : undefined}>
              <Reveal delay={index * 0.08} className="bento-reveal">
                <Link
                  className="dish"
                  href={root + "/menu/" + id}
                  scroll={false}
                  data-product={id}
                  data-tone={index === 1 ? "butter" : "cream"}
                >
                  <span className="dish-index" aria-hidden="true" dir="ltr">
                    0{index + 1}
                  </span>
                  <div className="dish-media">
                    {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized transparent WebP */}
                    <img
                      src={`/images/menu-${id}-640.webp`}
                      srcSet={`/images/menu-${id}-320.webp 320w, /images/menu-${id}-640.webp 640w`}
                      sizes={
                        index === 0
                          ? "(max-width:759px) 46vw, 520px"
                          : "(max-width:759px) 40vw, 400px"
                      }
                      width="640"
                      height="512"
                      loading="lazy"
                      alt={t(`items.${id}.alt`)}
                    />
                  </div>
                  <div className="dish-body">
                    <h3>{t(`items.${id}.name`)}</h3>
                    <p>{t(`items.${id}.ingredients`)}</p>
                    <div className="price-row">
                      <strong>
                        {t("from")} <bdi>{price(prices[0])}</bdi>
                      </strong>
                      <span>
                        {t("sizes")} <Arrow />
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>

      <CheesePull locale={locale} names={{
        cheese: t("items.cheese.name"),
        pepperoni: t("items.pepperoni.name"),
        margherita: t("items.margherita.name"),
        bbq: t("items.bbq.name"),
      }} />

      <FoodMosaic
        tiles={mosaicTiles}
        eyebrow={locale === "ar" ? "صور حقيقية · فرع كفر عبده" : "Real Photography · Kafr Abdo"}
        title={locale === "ar" ? "لقطات من فرن بارميجانو" : "Straight from Parmejano’s oven"}
      />

      <section className="wrap bistro-sheet">
        <Reveal>
          <div className="bistro-sheet-card bistro-sheet-card--pro">
            <div className="bistro-sheet-head">
              <div className="bistro-sheet-title-wrap">
                <span className="bistro-eyebrow">{t("catalog")}</span>
                <h2>{locale === "ar" ? "لمحة سريعة من المنيو" : "A Taste of the Menu"}</h2>
                <p className="bistro-intro">
                  {locale === "ar"
                    ? `اختيار سريع من أشهر ${dbProducts.length} صنف في بارميجانو كفر عبده — بيتزا نابوليتان على الحطب، مقبلات، بيتزا حلوة، ومشروبات ساخنة وباردة. الأسعار بالجنيه المصري.`
                    : `A quick peek at our ${dbProducts.length} Parmejano dishes in Kafr Abdo — wood-fired Neapolitan pizzas, starters, sweet pizzas, and hot & cold drinks. Prices in EGP.`}
                </p>
              </div>
              <div className="bistro-sheet-actions">
                <Link className="cta" href={root + "/menu"}>
                  {locale === "ar"
                    ? `شوف المنيو كامل (${dbProducts.length})`
                    : `Full menu (${dbProducts.length})`}
                  <Arrow />
                </Link>
                <Link className="bistro-ghost-btn" href={root + "/build"}>
                  {locale === "ar" ? "صمّم بيتزتك 3D" : "Build in 3D"}
                </Link>
              </div>
            </div>
            <div className="bistro-columns bistro-columns--3">
              {bistroColumns.map((col) => (
                <div key={col.key} className="bistro-col bistro-col--pro">
                  <div className="bistro-col-head">
                    <h3>{col.title}</h3>
                    <span className="bistro-col-badge">{col.badge}</span>
                  </div>
                  <ul>
                    {col.items.map((item) => {
                      const amt = item.confirmedPricePiastres ?? item.referencePricePiastres;
                      const ingList = locale === "ar" ? item.ingredientsAr : item.ingredientsEn;
                      return (
                        <li key={item.slug}>
                          <Link href={root + "/menu?q=" + encodeURIComponent(locale === "ar" ? item.nameAr : item.nameEn)} className="bistro-item-link">
                            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized menu thumb */}
                            <img
                              src={parmejanoImageFor(item.slug, item.category)}
                              alt=""
                              width={46}
                              height={46}
                              loading="lazy"
                              className="bistro-item-thumb"
                            />
                            <div className="bistro-item-copy">
                              <strong>{locale === "ar" ? item.nameAr : item.nameEn}</strong>
                              <span>
                                {ingList.length > 0
                                  ? ingList.slice(0, 3).join(locale === "ar" ? "، " : ", ")
                                  : locale === "ar"
                                    ? item.nameEn
                                    : item.nameAr}
                              </span>
                            </div>
                            <bdi className="bistro-item-price">
                              {amt !== null ? price(amt) : locale === "ar" ? "—" : "TBD"}
                            </bdi>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      <div className="checker-band checker-band-basil" aria-hidden="true" />

      <SliceWheel
        slices={wheelSlices}
        pizzas={wheelPizzas}
        drinks={wheelDrinks}
        labels={dict.interactive.wheel}
      />

      <PartyCalculator
        labels={dict.interactive.party}
        pizzas={partyPizzas}
        sliceItem={{
          id: catalog.slices[1].id,
          label: t(`items.${catalog.slices[1].id}.name`),
          price: catalog.slices[1].prices[0],
          image: `/images/menu-${catalog.slices[1].id}-320.webp`,
        }}
        drinkItems={{
          cola: {
            id: catalog.drinks[1].id,
            label: t(`items.${catalog.drinks[1].id}.name`),
            price: catalog.drinks[1].prices[0],
            image: `/images/menu-${catalog.drinks[1].id}-320.webp`,
          },
          lemonade: {
            id: catalog.drinks[0].id,
            label: t(`items.${catalog.drinks[0].id}.name`),
            price: catalog.drinks[0].prices[0],
            image: `/images/menu-${catalog.drinks[0].id}-320.webp`,
          },
        }}
      />

      <Kitchen
        title={t("storyTitle")}
        href={root + "/menu"}
        menu={t("cta")}
        shots={(["dough", "sauce", "toppings", "fire", "finish"] as const).map(
          (id) => ({
            id,
            title: t(`steps.${id}.title`),
            text: t(`steps.${id}.text`),
            alt: t(`steps.${id}.alt`),
          }),
        )}
      />

      <BoxUnbox labels={dict.interactive.unbox} />

      <WoodOven3D locale={locale} />

      <section id="branch" className="wrap fulfillment fulfillment-bento">
        <Reveal className="branch-card">
          <h2>{t("receive")}</h2>
          <p className="branch-meta flex items-center gap-2">
            <Pin />
            {dbRestaurant.location?.address || t("location")}
          </p>
          <p className="branch-hours">
            {liveHours
              ? locale === "ar"
                ? liveHours.reportedLabelAr
                : liveHours.reportedLabelEn
              : t("hours", { start: settings.opens, end: settings.closes })}
          </p>
          <div className="branch-tiles">
            <div className="branch-tile">
              <h3>{t("pickupTitle")}</h3>
              <p>{t("pickup")}</p>
            </div>
            <div className="branch-tile">
              <h3>{t("deliveryTitle")}</h3>
              <p>
                {t("exampleZones")} ·{" "}
                {delivery
                  ? locale === "ar"
                    ? delivery.zoneALabelAr
                    : delivery.zoneALabelEn
                  : t("zoneA")}{" "}
                <bdi>{price(zoneAPiastres)}</bdi> ·{" "}
                {delivery
                  ? locale === "ar"
                    ? delivery.zoneBLabelAr
                    : delivery.zoneBLabelEn
                  : t("zoneB")}{" "}
                <bdi>{price(zoneBPiastres)}</bdi>
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1} className="branch-art-frame">
          <KafrAbdoMapDelivery locale={locale} />
        </Reveal>
      </section>

      <ReviewsShowcase locale={locale} reviews={reviews} />

      <SocialHub locale={locale} />
    </main>
  );
}
