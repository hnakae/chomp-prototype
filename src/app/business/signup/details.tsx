import { designScreen } from '@/design/design-context';
import A from '@/screens/a/signup-details';
import B from '@/screens/b/signup-details';
import C from '@/screens/c/business/signup-details';
import W from '@/screens/web/signup-details';

// Design C uses the Design A sign-up screen, saved to the shared database on launch.
export default designScreen(A, B, W, C);
