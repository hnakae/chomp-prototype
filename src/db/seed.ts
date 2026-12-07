// Demo seed data for Design C. Every restaurant here is fictional; street names are real
// Salem, OR streets but the numbers are made up. Ratings are a starting average + count that
// real reviews from the app are added on top of (see the dish_stats view in
// supabase/migrations). `npm run seed:sql` turns this file into supabase/seed.sql.

import { bImages } from "@/data/mock-b";

const photo = (id: string, width = 900) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&q=80&auto=format&fit=crop`;

/**
 * Demo diner account. The database only stores the password hashed (bcrypt).
 */
export const DEMO_USER = {
  id: "user-demo",
  email: "alex@example.com",
  password: "chomp123",
  name: "Alex Rivera",
  handle: "@alexeats",
  city: "Salem, OR",
  avatar: bImages.avatar,
};

/** Demo business owner: runs Copper Comal Taquería (the #1 Al Pastor in the diner demo). */
export const DEMO_OWNER = {
  id: "owner-copper-comal",
  email: "admin@example.com",
  password: "chomp123",
  name: "Copper Comal Taquería",
  restaurantId: "copper-comal",
};

// --- Hours -------------------------------------------------------------------------------
// Times are "H:MM" on a 24h clock; closing times past midnight go above 24 ("26:00" = 2 AM).
type Span = [open: string, close: string];
type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";
const DAYS: DayKey[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

/** Same hours every day, with per-day overrides. `null` means closed that day. */
function week(
  base: Span,
  overrides: Partial<Record<DayKey, Span | null>> = {},
) {
  return DAYS.map((d) => (d in overrides ? overrides[d]! : base) ?? null);
}

export function parseTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// --- Dish photos (shared across restaurants that serve the same dish) ---------------------
const DISH_PHOTOS: Record<string, string> = {
  "Al Pastor Tacos": photo("1565299585323-38d6b0865b47", 400),
  "Birria Tacos": photo("1599974579688-8dbdd335c77f", 400),
  "Fish Tacos": photo("1615870216519-2f9fa575fa5c", 400),
  "Carnitas Burrito": photo("1626700051175-6818013e1d4f", 400),
  "Carne Asada Burrito": photo("1626700051175-6818013e1d4f", 400),
  "Breakfast Burrito": photo("1626700051175-6818013e1d4f", 400),
  Churros: photo("1624371414361-e670edf4898d", 400),
  Elote: bImages.dishElote,
  "Smash Burger": photo("1568901346375-23c9450c58cd", 400),
  "Bacon Cheeseburger": photo("1586190848861-99aa4a171e90", 400),
  "Veggie Burger": photo("1550547660-d9450f859349", 400),
  "Truffle Fries": photo("1573080496219-bb080dd4f877", 400),
  "Buttermilk Pancakes": photo("1528207776546-365bb710ee93", 400),
  "Chicken Fried Steak": photo("1600891964092-4316c288032e", 400),
  "Marionberry Cobbler": photo("1488477181946-6428a0291777", 400),
  "Marionberry Hand Pie": photo("1464305795204-6f5bbfc7fb81", 400),
  "Sourdough Loaf": photo("1509440159596-0249088772ff", 400),
  "Margherita Pizza": photo("1574071318508-1cdbab80d002", 400),
  "Pepperoni Pizza": photo("1513104890138-7c749659a591", 400),
  "Caesar Salad": photo("1540189549336-e6e99c3679fe", 400),
  "Tonkotsu Ramen": photo("1557872943-16a5ac26437e", 400),
  "Spicy Miso Ramen": photo("1569718212165-3a8278d5f624", 400),
  "Pork Gyoza": photo("1496116218417-1a781b1c416c", 400),
  "Pad Thai": photo("1559314809-0d155014e29e", 400),
  "Khao Soi": photo("1611270629569-8b357cb88da9", 400),
};

// --- Restaurants ---------------------------------------------------------------------------
type SeedDish = [
  name: string,
  description: string,
  price: number,
  avgRating: number,
  ratingCount: number,
];

export type SeedRestaurant = {
  id: string;
  name: string;
  cuisine: string;
  emoji: string;
  price: string;
  area: string;
  address: string;
  phone: string;
  distance: string;
  followers: number;
  image: string;
  blurb: string;
  hours: (Span | null)[];
  dishes: SeedDish[];
};

export const RESTAURANTS: SeedRestaurant[] = [
  {
    id: "copper-comal",
    name: "Copper Comal Taquería",
    cuisine: "Mexican",
    emoji: "🌮",
    price: "$",
    area: "Lancaster",
    address: "2150 Lancaster Dr NE, Salem, OR 97305",
    phone: "(503) 555-0142",
    distance: "2.4 mi",
    followers: 1240,
    image: photo("1551504734-5ee1c4a1479b"),
    blurb:
      "Hand-pressed tortillas off the comal and a trompo that never stops turning.",
    hours: week(["9:00", "21:00"], {
      fri: ["9:00", "22:00"],
      sat: ["9:00", "22:00"],
    }),
    dishes: [
      [
        "Al Pastor Tacos",
        "Trompo-roasted pork, pineapple, onion, cilantro",
        3.75,
        4.8,
        212,
      ],
      [
        "Birria Tacos",
        "Braised beef, melted cheese, consommé for dipping",
        4.5,
        4.6,
        168,
      ],
      [
        "Carnitas Burrito",
        "Slow-cooked pork, rice, beans, salsa verde",
        11.5,
        4.4,
        97,
      ],
      [
        "Breakfast Burrito",
        "Chorizo, egg, potato, cheese, salsa roja",
        9.0,
        4.5,
        74,
      ],
      ["Churros", "Cinnamon sugar, cajeta dipping sauce", 5.0, 4.3, 51],
      ["Elote", "Grilled corn, cotija, chili-lime crema", 4.5, 4.2, 39],
    ],
  },
  {
    id: "riverfront-taco",
    name: "Riverfront Taco Co.",
    cuisine: "Mexican",
    emoji: "🌮",
    price: "$$",
    area: "Downtown",
    address: "245 Commercial St NE, Salem, OR 97301",
    phone: "(503) 555-0178",
    distance: "0.4 mi",
    followers: 2310,
    image: photo("1615870216519-2f9fa575fa5c"),
    blurb:
      "Downtown taco counter a block from the river — famous for smoky birria.",
    hours: week(["11:00", "21:00"], {
      fri: ["11:00", "23:00"],
      sat: ["11:00", "23:00"],
      sun: ["11:00", "20:00"],
    }),
    dishes: [
      [
        "Birria Tacos",
        "Guajillo-braised beef, Oaxaca cheese, rich consommé",
        5.0,
        4.9,
        231,
      ],
      [
        "Al Pastor Tacos",
        "Achiote pork, grilled pineapple, salsa taquera",
        4.25,
        4.5,
        143,
      ],
      [
        "Fish Tacos",
        "Beer-battered cod, cabbage slaw, chipotle crema",
        4.75,
        4.7,
        118,
      ],
      [
        "Carne Asada Burrito",
        "Grilled steak, rice, beans, pico de gallo",
        12.5,
        4.3,
        86,
      ],
      [
        "Chips & Guacamole",
        "Smashed-to-order avocado, warm tortilla chips",
        7.0,
        4.1,
        64,
      ],
    ],
  },
  {
    id: "mission-hill-cantina",
    name: "Mission Hill Cantina",
    cuisine: "Mexican",
    emoji: "🌮",
    price: "$$",
    area: "South Salem",
    address: "1120 Mission St SE, Salem, OR 97302",
    phone: "(503) 555-0119",
    distance: "1.3 mi",
    followers: 870,
    image: photo("1552566626-52f8b828add9"),
    blurb:
      "Neighborhood cantina with Baja-style fish tacos, queso fundido and a big patio.",
    hours: week(["11:30", "22:00"], { mon: null }),
    dishes: [
      ["Fish Tacos", "Crispy rockfish, mango salsa, lime crema", 5.0, 4.8, 156],
      [
        "Carnitas Burrito",
        "Citrus-braised pork, black beans, pickled onion",
        12.0,
        4.6,
        103,
      ],
      [
        "Churros",
        "Fresh-fried, Mexican hot chocolate on the side",
        6.0,
        4.7,
        72,
      ],
      [
        "Queso Fundido",
        "Molten cheese, chorizo, flour tortillas",
        9.5,
        4.5,
        61,
      ],
      [
        "Al Pastor Tacos",
        "Marinated pork, pineapple, salsa verde",
        4.0,
        4.2,
        88,
      ],
    ],
  },
  {
    id: "el-puente-cart",
    name: "El Puente Taco Cart",
    cuisine: "Mexican",
    emoji: "🌮",
    price: "$",
    area: "Northgate",
    address: "3950 Portland Rd NE, Salem, OR 97301",
    phone: "(503) 555-0163",
    distance: "3.1 mi",
    followers: 640,
    image: photo("1599974579688-8dbdd335c77f"),
    blurb:
      "Family-run late-night cart slicing al pastor straight off the spit.",
    hours: week(["16:00", "26:00"]),
    dishes: [
      [
        "Al Pastor Tacos",
        "Shaved off the spit, pineapple, double tortilla",
        3.0,
        4.7,
        189,
      ],
      ["Elote", "Mayo, cotija, Tajín, lime", 4.0, 4.6, 77],
      ["Birria Tacos", "Crispy griddled, consommé cup", 3.75, 4.4, 122],
      ["Carnitas Burrito", "Carnitas, rice, beans, guac", 10.0, 4.1, 58],
    ],
  },
  {
    id: "smash-and-fern",
    name: "Smash & Fern",
    cuisine: "Burgers",
    emoji: "🍔",
    price: "$$",
    area: "Downtown",
    address: "410 Court St NE, Salem, OR 97301",
    phone: "(503) 555-0187",
    distance: "0.6 mi",
    followers: 1980,
    image: photo("1568901346375-23c9450c58cd"),
    blurb:
      "Crispy-edged smash burgers, hand-cut fries and Willamette Valley beers.",
    hours: week(["11:00", "21:00"], {
      fri: ["11:00", "22:00"],
      sat: ["11:00", "22:00"],
    }),
    dishes: [
      [
        "Smash Burger",
        "Two lacy-edged patties, American cheese, fern sauce",
        11.0,
        4.8,
        264,
      ],
      [
        "Marionberry Milkshake",
        "Local marionberries, vanilla soft serve",
        7.0,
        4.7,
        98,
      ],
      ["Truffle Fries", "Hand-cut, parmesan, truffle aioli", 6.5, 4.6, 145],
      [
        "Bacon Cheeseburger",
        "Thick-cut bacon, cheddar, griddled onions",
        13.5,
        4.5,
        131,
      ],
      [
        "Veggie Burger",
        "Black bean & beet patty, pickles, aioli",
        12.0,
        4.2,
        54,
      ],
    ],
  },
  {
    id: "gold-pioneer",
    name: "Gold Pioneer Burgers",
    cuisine: "Burgers",
    emoji: "🍔",
    price: "$",
    area: "Capitol / Grant",
    address: "1015 Summer St NE, Salem, OR 97301",
    phone: "(503) 555-0134",
    distance: "0.9 mi",
    followers: 1105,
    image: photo("1571091718767-18b5b1457add"),
    blurb:
      "Old-school burger stand near the Capitol — griddle onions, shakes, no frills.",
    hours: week(["10:30", "20:30"], { sun: ["11:00", "19:00"] }),
    dishes: [
      [
        "Marionberry Milkshake",
        "Hand-spun, real marionberry jam",
        6.0,
        4.8,
        120,
      ],
      [
        "Bacon Cheeseburger",
        "Quarter-pound, bacon, cheddar, special sauce",
        10.0,
        4.7,
        152,
      ],
      ["Smash Burger", "Single smash, griddle onions, pickles", 8.5, 4.5, 177],
      ["Veggie Burger", "House veggie patty, lettuce, tomato", 9.0, 4.4, 41],
      ["Truffle Fries", "Shoestring fries, truffle salt", 5.5, 4.1, 47],
    ],
  },
  {
    id: "orchard-heights-diner",
    name: "Orchard Heights Diner",
    cuisine: "Breakfast",
    emoji: "🥞",
    price: "$$",
    area: "West Salem",
    address: "1880 Orchard Heights Rd NW, Salem, OR 97304",
    phone: "(503) 555-0151",
    distance: "2.0 mi",
    followers: 930,
    image: photo("1533089860892-a7c6f0a88666"),
    blurb:
      "All-day breakfast, marionberry everything and the best booths in West Salem.",
    hours: week(["7:00", "15:00"]),
    dishes: [
      ["Marionberry Cobbler", "Warm cobbler, vanilla ice cream", 7.5, 4.8, 141],
      [
        "Breakfast Burrito",
        "Bacon, eggs, hash browns, cheddar, green chile",
        11.0,
        4.7,
        119,
      ],
      [
        "Buttermilk Pancakes",
        "Short stack, whipped butter, Oregon maple",
        10.5,
        4.6,
        133,
      ],
      [
        "Chicken Fried Steak",
        "Country gravy, two eggs, hash browns",
        15.5,
        4.3,
        72,
      ],
      ["Smash Burger", "Diner-style smash, Tillamook cheddar", 12.5, 4.0, 63],
    ],
  },
  {
    id: "pasture-bakehouse",
    name: "Pasture Bakehouse",
    cuisine: "Bakery",
    emoji: "🥐",
    price: "$",
    area: "SCAN",
    address: "1030 12th St SE, Salem, OR 97302",
    phone: "(503) 555-0126",
    distance: "1.1 mi",
    followers: 1460,
    image: photo("1509440159596-0249088772ff"),
    blurb:
      "Morning bakery for flaky hand pies, sourdough loaves and burritos to go.",
    hours: week(["7:00", "14:00"], { mon: null }),
    dishes: [
      [
        "Marionberry Cobbler",
        "Brown-butter crumble, local berries",
        6.5,
        4.9,
        178,
      ],
      [
        "Marionberry Hand Pie",
        "Flaky all-butter crust, turbinado sugar",
        5.0,
        4.8,
        156,
      ],
      ["Sourdough Loaf", "Naturally leavened, 36-hour ferment", 8.0, 4.7, 92],
      ["Cinnamon Roll", "Cardamom sugar, cream cheese glaze", 4.5, 4.6, 110],
      ["Breakfast Burrito", "Egg, potato, cheddar, house salsa", 9.5, 4.4, 67],
    ],
  },
  {
    id: "brick-and-basil",
    name: "Brick & Basil Pizzeria",
    cuisine: "Pizza",
    emoji: "🍕",
    price: "$$",
    area: "Sunnyslope",
    address: "4650 Commercial St SE, Salem, OR 97302",
    phone: "(503) 555-0195",
    distance: "3.4 mi",
    followers: 1720,
    image: photo("1565299624946-b28f40a0ae38"),
    blurb:
      "Wood-fired Neapolitan pies on a 72-hour dough, plus a seasonal cobbler.",
    hours: week(["11:30", "21:30"], {
      fri: ["11:30", "22:30"],
      sat: ["11:30", "22:30"],
    }),
    dishes: [
      [
        "Margherita Pizza",
        "San Marzano, fior di latte, basil, olive oil",
        15.0,
        4.8,
        201,
      ],
      ["Pepperoni Pizza", "Cup-and-char pepperoni, hot honey", 17.0, 4.6, 167],
      ["Garlic Knots", "Garlic butter, parmesan, marinara", 6.0, 4.5, 99],
      ["Marionberry Cobbler", "Wood-oven baked, mascarpone", 8.0, 4.4, 53],
      ["Caesar Salad", "Little gem, anchovy dressing, croutons", 9.5, 4.2, 48],
    ],
  },
  {
    id: "marion-street-slice",
    name: "Marion Street Slice",
    cuisine: "Pizza",
    emoji: "🍕",
    price: "$",
    area: "Downtown",
    address: "330 Marion St NE, Salem, OR 97301",
    phone: "(503) 555-0108",
    distance: "0.5 mi",
    followers: 1350,
    image: photo("1590947132387-155cc02f3212"),
    blurb: "Big New York-style slices by the window, open late on weekends.",
    hours: week(["11:00", "23:00"], {
      fri: ["11:00", "25:00"],
      sat: ["11:00", "25:00"],
    }),
    dishes: [
      ["Pepperoni Pizza", "Classic NY pie, crispy pepperoni", 18.0, 4.8, 233],
      ["Garlic Knots", "Six knots, garlic oil, parsley", 5.0, 4.7, 140],
      ["Margherita Pizza", "Fresh mozzarella, basil, tomato", 16.0, 4.4, 121],
      ["Caesar Salad", "Romaine, parmesan, lemon", 8.5, 4.0, 37],
    ],
  },
  {
    id: "nori-and-nest",
    name: "Nori & Nest Ramen",
    cuisine: "Ramen",
    emoji: "🍜",
    price: "$$",
    area: "West Salem",
    address: "1260 Wallace Rd NW, Salem, OR 97304",
    phone: "(503) 555-0172",
    distance: "1.8 mi",
    followers: 1590,
    image: photo("1557872943-16a5ac26437e"),
    blurb:
      "18-hour tonkotsu broth, springy house noodles and crispy pork gyoza.",
    hours: week(["11:30", "21:00"], { sun: ["12:00", "20:00"] }),
    dishes: [
      [
        "Tonkotsu Ramen",
        "Pork bone broth, chashu, ajitama egg, nori",
        15.0,
        4.8,
        187,
      ],
      ["Chicken Karaage", "Ginger-soy marinated, yuzu mayo", 9.0, 4.7, 88],
      [
        "Spicy Miso Ramen",
        "Red miso, chili oil, ground pork, corn",
        15.5,
        4.6,
        129,
      ],
      ["Pork Gyoza", "Pan-fried, crispy lace skirt", 8.0, 4.5, 104],
    ],
  },
  {
    id: "lucky-basil",
    name: "Lucky Basil Thai & Noodle",
    cuisine: "Thai",
    emoji: "🍲",
    price: "$$",
    area: "Hollywood District",
    address: "2385 Fairgrounds Rd NE, Salem, OR 97301",
    phone: "(503) 555-0157",
    distance: "1.6 mi",
    followers: 1010,
    image: photo("1559314809-0d155014e29e"),
    blurb:
      "Wok-fired pad thai, rich khao soi and a ramen menu regulars swear by.",
    hours: week(["11:00", "21:00"], { sun: ["12:00", "20:00"] }),
    dishes: [
      [
        "Khao Soi",
        "Curry noodle soup, braised chicken, crispy noodles",
        15.0,
        4.8,
        102,
      ],
      ["Pad Thai", "Rice noodles, tamarind, shrimp, peanuts", 14.0, 4.7, 176],
      ["Pork Gyoza", "Steamed then seared, chili-soy dip", 7.5, 4.6, 91],
      ["Spicy Miso Ramen", "Thai chili miso broth, pork belly", 14.5, 4.5, 74],
      [
        "Tonkotsu Ramen",
        "Creamy pork broth, soft egg, scallion",
        14.5,
        4.3,
        69,
      ],
    ],
  },
];

/** Photo for a dish name; case-insensitive so a new menu's "al pastor tacos" also matches. */
export function dishPhoto(name: string): string | null {
  const key = Object.keys(DISH_PHOTOS).find(
    (k) => k.toLowerCase() === name.trim().toLowerCase(),
  );
  return key ? DISH_PHOTOS[key] : null;
}

/** Stable dish id: `${restaurantId}--${slug(dish name)}`. */
export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Cover photos a new business can pick during sign-up (step 2). */
export const COVER_PHOTOS: { label: string; uri: string }[] = [
  { label: "Tacos", uri: photo("1551504734-5ee1c4a1479b") },
  { label: "Burgers", uri: photo("1568901346375-23c9450c58cd") },
  { label: "Pizza", uri: photo("1565299624946-b28f40a0ae38") },
  { label: "Ramen", uri: photo("1557872943-16a5ac26437e") },
  { label: "Bakery", uri: photo("1509440159596-0249088772ff") },
  { label: "Dining room", uri: photo("1517248135467-4c7edcad34c4") },
];
