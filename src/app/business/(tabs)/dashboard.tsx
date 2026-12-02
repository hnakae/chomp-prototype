import { designScreen } from '@/design/design-context';
import A from '@/screens/a/business-profile';
import B from '@/screens/b/business-profile';
import C from '@/screens/c/business/dashboard';
import W from '@/screens/web/business-profile';

// Design C business app tab. Designs A, B and Web show their original business profile.
export default designScreen(A, B, W, C);
