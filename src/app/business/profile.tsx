import { Redirect } from 'expo-router';

import { designScreen } from '@/design/design-context';
import A from '@/screens/a/business-profile';
import B from '@/screens/b/business-profile';
import W from '@/screens/web/business-profile';

// Design C's business app lives in the business tabs (Dashboard · Scan · Menu · Profile).
function ToDashboard() {
  return <Redirect href="/business/dashboard" />;
}

export default designScreen(A, B, W, ToDashboard);
