// iOS/Android: installs a persistent `localStorage` backed by expo-sqlite, which the app uses to
// remember who is signed in on this phone. The web build uses local-storage.web.ts instead.
import 'expo-sqlite/localStorage/install';
