import { lazy } from "react";

const RELOADED_AT = "reloaded-at";

// React.lazy for a tab left open across a deploy: its old file names are gone, so the page reloads itself, once, to get the
// new ones. The URL has already changed to the page being opened, so that is where the visitor lands.
// `preload()` loads the code ahead; a component loaded that way renders at once, without its Suspense fallback.
export default function lazyWithReload(load) {
  let loaded;
  const component = lazy(() =>
    loaded
      ? { then: (resolve) => resolve(loaded) } // React reads a promise that resolves on the spot without suspending
      : load().catch((err) => {
          // Offline, or a reload just now didn't help: let ErrorBoundary show it
          if (!navigator.onLine || Date.now() - Number(sessionStorage.getItem(RELOADED_AT)) < 60_000) throw err;
          sessionStorage.setItem(RELOADED_AT, Date.now());
          window.location.reload();
          return new Promise(() => {}); // keeps the skeleton showing until the reload
        }),
  );
  // A failed preload is left to the render, which tries again and handles the error
  component.preload = () => load().then((module) => void (loaded = module), () => {});
  return component;
}
