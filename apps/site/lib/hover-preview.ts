// One intent timer per catalog, regardless of how many icons are on screen.
// Only the desktop inspector subscribes: pointer traffic cannot render the index.
const dwellMs = 46;

export function createHoverPreview() {
  let current: string | null = null;
  let target: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function publish(next: string | null) {
    if (next === current) return;
    current = next;
    for (const listener of listeners) listener();
  }

  function clear() {
    clearTimeout(timer);
    timer = undefined;
    target = null;
    publish(null);
  }

  return {
    get: () => current,
    server: () => null,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    clear,
    point(name: string) {
      if (name === target) return;
      clearTimeout(timer);
      target = name;
      if (name === current) return;
      timer = setTimeout(() => {
        timer = undefined;
        if (target === name) publish(name);
      }, dwellMs);
    },
  };
}

export type HoverPreview = ReturnType<typeof createHoverPreview>;
