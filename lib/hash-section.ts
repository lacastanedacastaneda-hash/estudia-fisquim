import { useCallback, useSyncExternalStore } from "react";

// Apartat actiu d'una pàgina guardat al fragment de l'adreça (#concentracio),
// perquè la pàgina d'inici pugui enllaçar directament a cada apartat.

const EVENT = "sectionchange";

function subscribe(callback: () => void) {
  window.addEventListener("hashchange", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("hashchange", callback);
    window.removeEventListener(EVENT, callback);
  };
}

export function useHashSection<T extends string>(ids: readonly T[], fallback: T): [T, (id: T) => void] {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => "",
  );
  const active = (ids as readonly string[]).includes(hash) ? (hash as T) : fallback;
  const set = useCallback((id: T) => {
    window.history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [active, set];
}
