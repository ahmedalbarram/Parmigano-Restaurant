// Maps each Parmejano product slug to an existing local optimized demo image
// in /public/images until official licensed Parmejano photography is supplied.

const SLUG_IMAGE_MAP: Record<string, string> = {
  // Classic & Vegetarian
  margherita: "/images/menu-margherita-640.webp",
  verde: "/images/menu-vegetables-640.webp",
  mushroom: "/images/menu-truffle-640.webp",
  "quattro-formaggi": "/images/menu-cheese-640.webp",
  "truffle-mushroom": "/images/menu-truffle-640.webp",

  // Meat & Chicken
  chicken: "/images/menu-bbq-640.webp",
  "smoked-salami": "/images/menu-pepperoni-640.webp",
  salsiccia: "/images/menu-sausage-640.webp",
  pastrami: "/images/menu-diavola-640.webp",
  "quattro-stagioni": "/images/menu-shawarma-640.webp",
  "amanti-della-carne": "/images/menu-burger-640.webp",
  "chicken-pesto": "/images/menu-pesto-640.webp",

  // Seafood
  tonno: "/images/menu-tuna-640.webp",
  anchovies: "/images/menu-caprese-640.webp",
  gamberetti: "/images/menu-shrimp-640.webp",
  "frutti-di-mare": "/images/menu-shrimp-640.webp",
  "gamberetti-pesto": "/images/menu-pesto-640.webp",

  // Sweet Pizza
  "nutella-hazelnut": "/images/menu-brownie-640.webp",
  "apple-tiramisu-pizza": "/images/menu-tiramisu-640.webp",
  "nutella-pizza-roll": "/images/menu-cinnamon-640.webp",
  "pistachio-almond-pizza-roll": "/images/menu-cannoli-640.webp",
  "pistachio-almond-pizza": "/images/menu-cheesecake-640.webp",

  // Appetizers
  "wood-fired-grilled-chicken-wings": "/images/menu-wings-640.webp",
  "wood-fired-roasted-potatoes": "/images/menu-wedges-640.webp",

  // Mojitos
  "mojito-classic": "/images/menu-lemonade-640.webp",
  "mojito-passion-fruit": "/images/menu-mango-640.webp",
  "mojito-peach": "/images/menu-peach-640.webp",
  "mojito-green-apple": "/images/menu-lemonade-640.webp",
  "mojito-blue-passion": "/images/menu-orange-640.webp",
  "mojito-strawberry": "/images/menu-strawberry-640.webp",
  "mojito-flaming": "/images/menu-hibiscus-640.webp",

  // Smoothies
  "smoothie-passion-fruit": "/images/menu-mango-640.webp",
  "smoothie-peach": "/images/menu-peach-640.webp",
  "smoothie-green-lemon": "/images/menu-lemonade-640.webp",
  "smoothie-green-apple": "/images/menu-lemonade-640.webp",

  // Hot Coffee & Tea (transparent WebP cutouts)
  "single-espresso": "/images/parmejano/beverages/espresso-glass-new.webp",
  "double-espresso": "/images/parmejano/beverages/dark-coffee-new.webp",
  macchiato: "/images/parmejano/beverages/macchiato-new.webp",
  cappuccino: "/images/parmejano/beverages/cappuccino-new.webp",
  latte: "/images/menu-latte-640.webp",
  "espresso-affogato": "/images/parmejano/beverages/espresso-affogato.webp",
  "turkish-coffee": "/images/parmejano/beverages/turkish-pour-new.webp",
  "spiced-turkish-coffee": "/images/parmejano/beverages/spiced-turkish-coffee.webp",
  "french-coffee": "/images/parmejano/beverages/french-coffee.webp",
  nescafe: "/images/parmejano/beverages/nescafe-new.webp",

  // Cold Coffee & Frappe
  "iced-latte": "/images/menu-latte-640.webp",
  "iced-cappuccino": "/images/menu-latte-640.webp",
  "spanish-latte": "/images/menu-shake-640.webp",
  "classic-frappe": "/images/menu-shake-640.webp",
  "caramel-frappe": "/images/parmejano/beverages/macchiato-new.webp",
  "double-coffee-frappe": "/images/parmejano/beverages/frappe-choco-new.webp",

  // Iced Tea & Refreshments
  "peach-iced-tea": "/images/menu-peach-640.webp",
  "raspberry-iced-tea": "/images/menu-hibiscus-640.webp",
  "lemon-iced-tea": "/images/menu-lemonade-640.webp",
  "lemon-mint": "/images/menu-lemonade-640.webp",
  "pink-lemonade": "/images/menu-strawberry-640.webp",
  tea: "/images/parmejano/beverages/tea-new.webp",
  water: "/images/menu-cola-640.webp",
  "canned-soft-drinks": "/images/menu-cola-640.webp",
  "nescafe-cans": "/images/menu-latte-640.webp",
  "red-bull": "/images/menu-orange-640.webp",
};

const CATEGORY_FALLBACK: Record<string, string> = {
  "classic-vegetarian": "/images/menu-margherita-640.webp",
  "meat-chicken": "/images/menu-pepperoni-640.webp",
  seafood: "/images/menu-shrimp-640.webp",
  "sweet-pizza": "/images/menu-cannoli-640.webp",
  appetizers: "/images/menu-wedges-640.webp",
  mojitos: "/images/menu-lemonade-640.webp",
  smoothies: "/images/menu-mango-640.webp",
  "hot-coffee": "/images/menu-latte-640.webp",
  "cold-coffee-frappe": "/images/menu-shake-640.webp",
  "iced-tea-refreshments": "/images/menu-hibiscus-640.webp",
};

export function parmejanoImageFor(slug: string, category: string): string {
  return (
    SLUG_IMAGE_MAP[slug] ??
    CATEGORY_FALLBACK[category] ??
    "/images/menu-margherita-640.webp"
  );
}
