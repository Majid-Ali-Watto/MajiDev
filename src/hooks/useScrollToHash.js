import { useEffect, useRef } from "react";

// For a section with its own address inside a page ("/experience#education"): scrolls to it when the page opens there
export default function useScrollToHash(id) {
  const ref = useRef(null);
  useEffect(() => {
    if (window.location.hash !== `#${id}`) return undefined;
    const scroll = () => ref.current?.scrollIntoView({ behavior: "instant" });
    scroll();
    const again = setTimeout(scroll, 600); // what is above it may still have been opening
    return () => clearTimeout(again);
  }, [id]);
  return ref;
}
