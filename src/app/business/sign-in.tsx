import { designScreen } from '@/design/design-context';
import A from '@/screens/a/business-sign-in';
import B from '@/screens/b/business-sign-in';
import W from '@/screens/web/business-sign-in';

// Design C uses the Design A auth/sign-up screens.
export default designScreen(A, B, W, A);
