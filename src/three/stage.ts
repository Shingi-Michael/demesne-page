import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "../lib";

/** What a section tells its 3D scene. Read every frame, so changing it is enough. */
export type Entry = { el: HTMLElement; state: Record<string, unknown> };
export const stages = new Map<string, Entry>();

/** Marks an element as the place a 3D scene plays. Without 3D the element shows its own flat picture. */
export function useStage<T extends HTMLElement = HTMLDivElement>(name: string, state: Record<string, unknown> = {}) {
  const ref = useRef<T>(null);
  const live = useRef(state);
  Object.assign(live.current, state);
  useEffect(() => {
    if (!ref.current) return;
    stages.set(name, { el: ref.current, state: live.current });
    return () => void stages.delete(name);
  }, [name]);
  return ref;
}

/** Loads the 3D code after the page is up. `?3d=off` keeps the flat page; `?3d=on` skips the speed check. */
export function start3D() {
  const ask = new URLSearchParams(location.search).get("3d");
  const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (ask === "off" || prefersReducedMotion() || saver) return;
  const go = () => import("./engine").then((m) => m.run(ask === "on")).catch(() => {});
  if (document.readyState === "complete") go();
  else window.addEventListener("load", go, { once: true });
}
