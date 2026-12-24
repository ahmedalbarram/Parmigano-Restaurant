export const settings = {
  mode: "fixture",
  timeZone: "Africa/Cairo",
  opens: "12:00",
  closes: "23:00",
  zones: { zoneA: 2500, zoneB: 4000 },
  pickup: 0,
} as const;

export const categories = ["pizza", "slices", "sides", "drinks", "desserts"] as const;
export const sizes = [25, 32] as const;

// All stored amounts are integer piastres. Array order is the display order.
export const catalog = {
  pizza: [
    { id: "margherita", prices: [15500, 21000] },
    { id: "pepperoni", prices: [19500, 25500] },
    { id: "bbq", prices: [20500, 26500] },
    { id: "vegetables", prices: [17500, 23000] },
    { id: "cheese", prices: [21500, 27500] },
    { id: "sausage", prices: [20000, 26000] },
    { id: "truffle", prices: [22000, 28500] },
    { id: "diavola", prices: [22500, 29000] },
    { id: "pesto", prices: [21000, 27500] },
    { id: "buffalo", prices: [21500, 28000] },
    { id: "shawarma", prices: [22500, 29500] },
    { id: "spinach", prices: [19500, 25500] },
    { id: "shrimp", prices: [25000, 32500] },
    { id: "burger", prices: [23000, 29500] },
    { id: "eggplant", prices: [18000, 24000] },
    { id: "burrata", prices: [24000, 31000] },
    { id: "corn", prices: [20500, 27000] },
    { id: "tuna", prices: [21000, 27500] },
  ],
  slices: [
    { id: "slice-cheese", prices: [4500] },
    { id: "slice-pepperoni", prices: [5500] },
    { id: "slice-bbq", prices: [6000] },
    { id: "slice-mushroom", prices: [5000] },
    { id: "slice-veggie", prices: [5000] },
    { id: "slice-beef", prices: [6500] },
  ],
  sides: [
    { id: "bread", prices: [6500] },
    { id: "wedges", prices: [7000] },
    { id: "knots", prices: [8000] },
    { id: "caprese", prices: [9500] },
    { id: "fries", prices: [6000] },
    { id: "sticks", prices: [9500] },
    { id: "wings", prices: [12000] },
  ],
  drinks: [
    { id: "lemonade", prices: [5000] },
    { id: "cola", prices: [3500] },
    { id: "hibiscus", prices: [5500] },
    { id: "orange", prices: [5500] },
    { id: "peach", prices: [6000] },
    { id: "mango", prices: [7500] },
    { id: "latte", prices: [7500] },
    { id: "strawberry", prices: [6500] },
    { id: "shake", prices: [9000] },
  ],
  desserts: [
    { id: "tiramisu", prices: [9500] },
    { id: "cake", prices: [9000] },
    { id: "cannoli", prices: [10500] },
    { id: "brownie", prices: [11000] },
    { id: "cheesecake", prices: [11500] },
    { id: "cinnamon", prices: [8500] },
  ],
} as const;
export const signatures = [
  catalog.pizza[0],
  catalog.pizza[1],
  catalog.pizza[2],
];
export function isPizza(
  item: (typeof catalog)[keyof typeof catalog][number],
): item is (typeof catalog.pizza)[number] {
  return item.prices.length === sizes.length;
}
