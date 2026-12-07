import { designScreen } from '@/design/design-context';
import A from '@/screens/a/create-account';
import B from '@/screens/b/create-account';
import C from '@/screens/c/create-account';
import W from '@/screens/web/create-account';

// Design C: a real diner sign-up form (Designs A and B keep their mockup screens).
export default designScreen(A, B, W, C);
