import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Resets scroll and focus on navigation.
 *
 * React Router does not do either. Without this, clicking a tool from the
 * bottom of the homepage grid lands you partway down the new page's prose,
 * and a screen-reader user gets no indication the page changed at all —
 * focus stays on the unmounted link and falls back to <body>.
 */
export function RouteChange() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // An in-page anchor should keep its target, not jump to the top.
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }

    window.scrollTo(0, 0);

    // Move focus to the main landmark so assistive tech announces the new
    // page and keyboard users resume from the top of the content, not from
    // wherever the old link was.
    const main = document.getElementById("main-content");
    if (main) main.focus({ preventScroll: true });
  }, [pathname, hash]);

  return null;
}
