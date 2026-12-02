import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-details';
import B from '@/screens/b/signup-details';
import W from '@/screens/web/signup-details';

// Design C uses the Design A auth/sign-up screens.
export default designScreen(A, B, W, A);
