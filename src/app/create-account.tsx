import { designScreen } from '@/design/design-context';
import A from '@/screens/a/create-account';
import B from '@/screens/b/create-account';
import W from '@/screens/web/create-account';

// Design C uses the Design A auth/sign-up screens.
export default designScreen(A, B, W, A);
