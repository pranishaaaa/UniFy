"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { CountryCount } from "./countries";
import type { GlobeHandle } from "./globe-scene";
import { cn } from "@/lib/utils";

export function Globe({
  countries,
  focus,
  className,
}: {
  countries: CountryCount[];
  focus: string | null;
  className?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const [globe, setGlobe] = useState<GlobeHandle | null>(null);
  const [failed, setFailed] = useState(false);

  // three.js loads after first paint so it never holds up the headline or search.
  useEffect(() => {
    let cancelled = false;
    let handle: GlobeHandle | null = null;

    import("./globe-scene")
      .then(({ createGlobe }) => {
        if (cancelled || !container.current || !label.current) return;
        handle = createGlobe(container.current, label.current, {
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches,
        });
        setGlobe(handle);
      })
      .catch(() => {
        // No WebGL, or the chunk failed to load.
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      handle?.dispose();
      setGlobe(null);
    };
  }, []);

  useEffect(() => {
    if (!globe) return;
    globe.setCountries(countries);
    globe.focus(focus);
  }, [globe, countries, focus]);

  const count = countries.find((country) => country.name === focus)?.count;

  return (
    <div className={cn("relative", className)}>
      <div
        ref={container}
        role="img"
        aria-label="Globe wearing a graduation cap, with pins on the countries that have universities on UniFy"
        className={cn(
          "absolute inset-0 cursor-grab transition-opacity duration-700 active:cursor-grabbing",
          globe ? "opacity-100" : "opacity-0",
        )}
      />
      {failed ? (
        <Image
          src="/logo-mark-dark.png"
          alt=""
          fill
          unoptimized
          className="object-contain p-[15%]"
        />
      ) : null}
      <div
        ref={label}
        className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-md bg-white px-2.5 py-1.5 text-sm text-secondary-950 opacity-0 shadow-lg shadow-secondary-950/15 transition-opacity duration-200"
      >
        {focus ? (
          <>
            <span className="font-semibold">{focus}</span>{" "}
            <span className="text-secondary-600">
              {count?.toLocaleString()}
            </span>
          </>
        ) : null}
      </div>
    </div>
  );
}
