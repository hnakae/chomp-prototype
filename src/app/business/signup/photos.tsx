import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-photos';
import B from '@/screens/b/signup-photos';
import C from '@/screens/c/business/signup-photos';
import W from '@/screens/web/signup-photos';

// Design C uses the Design A sign-up screen, saved to the shared database on launch.
export default designScreen(A, B, W, C);
