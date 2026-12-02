import { designScreen } from '@/design/design-context';
import A from '@/screens/a/business-sign-in';
import B from '@/screens/b/business-sign-in';
import C from '@/screens/c/business/sign-in';
import W from '@/screens/web/business-sign-in';

// Design C uses the Design A screen, with a real check against the shared database.
export default designScreen(A, B, W, C);
