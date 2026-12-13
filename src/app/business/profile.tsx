import { Redirect } from 'expo-router';

// Old address for the business side; the business app lives in its tabs (Dashboard · Scan · Menu · Profile).
export default function BusinessProfile() {
  return <Redirect href="/business/dashboard" />;
}
