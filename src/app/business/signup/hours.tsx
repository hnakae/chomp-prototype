import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-hours';
import B from '@/screens/b/signup-hours';
import W from '@/screens/web/signup-hours';

// Design C uses the Design A auth/sign-up screens.
export default designScreen(A, B, W, A);
