import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-menu';
import B from '@/screens/b/signup-menu';
import W from '@/screens/web/signup-menu';

// Design C uses the Design A auth/sign-up screens.
export default designScreen(A, B, W, A);
