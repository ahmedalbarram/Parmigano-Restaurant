import type { ShowcaseItem } from "@/lib/presentation";
export function Food({
  item,
  large = false,
}: {
  item: ShowcaseItem;
  large?: boolean;
}) {
  if (item.imageSrc) {
    return (
      <img
        alt={item.alt}
        width="640"
        height="512"
        src={item.imageSrc}
        loading={large ? "eager" : "lazy"}
      />
    );
  }
  const src = "/images/menu-" + item.id;
  return (
    <picture>
      <source
        srcSet={src + "-320.webp 320w, " + src + "-640.webp 640w"}
        sizes={
          large
            ? "(max-width:759px) 62vw, 420px"
            : "(max-width:759px) 34vw, 214px"
        }
      />
      <img
        alt={item.alt}
        width="640"
        height="512"
        src={src + "-640.webp"}
        loading={large ? "eager" : "lazy"}
      />
    </picture>
  );
}
