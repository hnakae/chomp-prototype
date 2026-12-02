import { designScreen } from '@/design/design-context';
import A from '@/screens/a/business-profile';
import B from '@/screens/b/business-profile';
import W from '@/screens/web/business-profile';

// Business side is next; Design C shows the Design B business profile for now.
export default designScreen(A, B, W, B);
