import { designScreen } from '@/design/design-context';
import A from '@/screens/a/splash';
import B from '@/screens/b/splash';
import W from '@/screens/web/splash';

// Design C uses the Design A auth/sign-up screens.
export default designScreen(A, B, W, A);
