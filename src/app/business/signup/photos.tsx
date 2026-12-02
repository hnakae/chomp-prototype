import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-photos';
import B from '@/screens/b/signup-photos';
import W from '@/screens/web/signup-photos';

// Design C uses the Design A auth/sign-up screens.
export default designScreen(A, B, W, A);
