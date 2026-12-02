// Placeholder content from the Stitch designs. Replace with real data later.

// Temporary Unsplash photos until real restaurant photos exist.
export const unsplash = (id: string, width = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${width}&q=80&auto=format&fit=crop`;

export const businessBannerImage = unsplash('1555396273-367ea4eb4db5');

export type Badge = { label: string; emoji: string; color: string };

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  cuisineEmoji: string;
  price: string;
  distance: string;
  area: string;
  followers: string;
  upvotes: number;
  downvotes: number;
  badge?: Badge;
  image: string;
};

export const restaurants: Restaurant[] = [
  {
    id: 'rositas-taqueria',
    image: unsplash('1565299585323-38d6b0865b47'),
    name: "Rosita's Taqueria",
    cuisine: 'Mexican',
    cuisineEmoji: '🌮',
    price: '$$',
    distance: '0.3 mi',
    area: 'East Side',
    followers: '847',
    upvotes: 412,
    downvotes: 18,
    badge: { label: 'On Fire', emoji: '🔥', color: '#EA580C' },
  },
  {
    id: 'yuki-noodle-bar',
    image: unsplash('1569718212165-3a8278d5f624'),
    name: 'Yuki Noodle Bar',
    cuisine: 'Ramen',
    cuisineEmoji: '🍜',
    price: '$$',
    distance: '0.6 mi',
    area: 'Warehouse District',
    followers: '203',
    upvotes: 89,
    downvotes: 4,
    badge: { label: 'Hidden Gem', emoji: '💎', color: '#9333EA' },
  },
  {
    id: 'stack-and-smash',
    image: unsplash('1568901346375-23c9450c58cd'),
    name: 'Stack & Smash',
    cuisine: 'Burgers',
    cuisineEmoji: '🍔',
    price: '$',
    distance: '1.1 mi',
    area: 'Midtown',
    followers: '91',
    upvotes: 156,
    downvotes: 11,
    badge: { label: 'New Spot', emoji: '✨', color: '#F97316' },
  },
  {
    id: 'bella-notte',
    image: unsplash('1621996346565-e3dbc646d9a9'),
    name: 'Bella Notte',
    cuisine: 'Italian',
    cuisineEmoji: '🍝',
    price: '$$$',
    distance: '1.4 mi',
    area: 'Old Town',
    followers: '1.2k',
    upvotes: 634,
    downvotes: 27,
  },
];

export type Dish = {
  name: string;
  description: string;
  price: string;
  up: number;
  down: number;
  star?: boolean;
};

export const rositasMenu: Dish[] = [
  {
    name: 'Al Pastor Tacos',
    description: 'Slow-roasted pork, pineapple, cilantro',
    price: '$4.50',
    up: 89,
    down: 2,
    star: true,
  },
  {
    name: 'Carnitas Burrito',
    description: 'Braised pork, rice, beans, cheese',
    price: '$12.00',
    up: 61,
    down: 5,
  },
  {
    name: 'Elote (Street Corn)',
    description: 'Grilled corn, cotija, chili lime mayo',
    price: '$5.00',
    up: 44,
    down: 8,
  },
];

export const rositasHours = [
  { days: 'Mon – Fri', hours: '11am – 10pm' },
  { days: 'Saturday', hours: '10am – 11pm' },
  { days: 'Sunday', hours: '12pm – 9pm' },
];

export const cuisines = [
  { label: 'Mexican', emoji: '🌮' },
  { label: 'Burgers', emoji: '🍔' },
  { label: 'Pizza', emoji: '🍕' },
  { label: 'Sushi', emoji: '🍣' },
  { label: 'Ramen', emoji: '🍜' },
  { label: 'Salads', emoji: '🥗' },
  { label: 'Chicken', emoji: '🍗' },
  { label: 'Bakery', emoji: '🥐' },
  { label: 'Café', emoji: '☕' },
  { label: 'Bar', emoji: '🍺' },
];

export const foodLists = [
  { title: 'Best Tacos in Town', meta: '8 spots · Public · 23 saves by others', emoji: '🌮' },
  { title: 'Date Night 🕯️', meta: '5 spots · Public · 41 saves by others', emoji: '🍷' },
  { title: 'Want to Try', meta: '14 spots · Private', emoji: '🔖' },
  { title: 'Hidden Gems 💎', meta: '6 spots · Public · 89 saves by others', emoji: '💎' },
];

export const recentCheckIns = [
  { name: "Rosita's", image: unsplash('1565299585323-38d6b0865b47', 200) },
  { name: 'Yuki Bar', image: unsplash('1569718212165-3a8278d5f624', 200) },
  { name: 'Bella Notte', image: unsplash('1621996346565-e3dbc646d9a9', 200) },
  { name: 'Stack & Smash', image: unsplash('1568901346375-23c9450c58cd', 200) },
];
