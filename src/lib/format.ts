export const formatPrice = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export const formatRating = (avg: number | null | undefined) => (avg ? avg.toFixed(1) : '–');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** ISO timestamp -> "Today, 3:42 PM" / "Yesterday" / "Dec 1". */
export function formatWhen(iso: string, now: Date = new Date()) {
  const d = new Date(iso);
  const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(d)) / 86_400_000);
  if (days === 0) {
    const h = d.getHours() % 12 === 0 ? 12 : d.getHours() % 12;
    return `Today, ${h}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
  }
  if (days === 1) return 'Yesterday';
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** Apple Maps directions to an address (opens the Maps app on iOS). */
export const directionsUrl = (address: string) => `https://maps.apple.com/?daddr=${encodeURIComponent(address)}`;
