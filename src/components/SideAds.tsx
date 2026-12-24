import { useEffect, useRef } from "react";

const AD_CLIENT = "ca-pub-1763845209260560";
const AD_SLOT = "6111602804"; // Vertical manual ad slot

type Side = "left" | "right";

/**
 * Width below which the rails are hidden entirely.
 *
 * They are `position: fixed` against the viewport edge, while the page
 * content is a centred container that is full-width below Tailwind's `2xl`
 * (1400px). At 1280-1400px the rails therefore sat ON TOP of the tool UI and,
 * because an ad iframe accepts pointer events, swallowed clicks on whatever
 * was underneath. 1760px is the first width where a 300px rail plus its
 * gutter clears a 1400px container on both sides.
 */
const MIN_WIDTH_FOR_RAILS = 1760;

function SideAd({ side }: { side: Side }) {
  const pushed = useRef(false);

  useEffect(() => {
    if (!import.meta.env.PROD || pushed.current) return;
    pushed.current = true;
    try {
      const w = window as Window & { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
    } catch {
      // An ad failing to load must never break the page.
    }
  }, []);

  if (!import.meta.env.PROD) return null;

  return (
    <div
      className={`fixed ${side === "left" ? "left-2" : "right-2"} top-1/2 hidden -translate-y-1/2 [@media(min-width:1760px)]:block`}
      style={{
        zIndex: 20,
        // Belt and braces: even if the media query is ever widened, the rail
        // must not intercept clicks meant for the page beneath it. The <ins>
        // re-enables them for the ad itself.
        pointerEvents: "none",
      }}
      // Decorative chrome; screen readers should skip it.
      aria-hidden="true"
    >
      <div className="w-[300px]" style={{ pointerEvents: "auto" }}>
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={AD_CLIENT}
          data-ad-slot={AD_SLOT}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}

export default function SideAds() {
  if (!import.meta.env.PROD) return null;
  return (
    <>
      <SideAd side="left" />
      <SideAd side="right" />
    </>
  );
}

export { MIN_WIDTH_FOR_RAILS };
