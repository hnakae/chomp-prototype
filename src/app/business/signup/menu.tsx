import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-menu';
import B from '@/screens/b/signup-menu';
import C from '@/screens/c/business/signup-menu';
import W from '@/screens/web/signup-menu';

// Design C uses the Design A sign-up screen, saved to the shared database on launch.
export default designScreen(A, B, W, C);
