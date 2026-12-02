import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-hours';
import B from '@/screens/b/signup-hours';
import C from '@/screens/c/business/signup-hours';
import W from '@/screens/web/signup-hours';

// Design C uses the Design A sign-up screen, saved to the shared database on launch.
export default designScreen(A, B, W, C);
