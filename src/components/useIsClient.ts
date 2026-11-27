"use client";

// True only in the browser (false during server rendering), without a setState-in-effect.
// Used for things that depend on the visitor's time zone, like <input type="datetime-local">.
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
