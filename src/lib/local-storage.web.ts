// Web: the browser already has `localStorage`. This file keeps expo-sqlite (and its WebAssembly
// worker, which Metro can't bundle without extra config) out of the web build entirely.
export {};
