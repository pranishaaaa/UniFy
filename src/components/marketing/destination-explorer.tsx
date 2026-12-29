"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Globe } from "@/components/globe/globe";
import { cn } from "@/lib/utils";

type Country = { name: string; slug: string; count: number };

export function DestinationExplorer({
  countries,
  withNotes,
}: {
  countries: Country[];
  withNotes: string[];
}) {
  const [focus, setFocus] = useState(countries[0]?.name ?? null);

  return (
    <div className="grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Globe
        countries={countries}
        focus={focus}
        className="mx-auto mb-8 aspect-square w-full max-w-[20rem] lg:sticky lg:top-20 lg:mb-0 lg:max-w-none lg:self-start"
      />
      <ul className="border-t">
        {countries.map(({ name, slug, count }) => (
          <li key={slug} className="border-b">
            <Link
              href={`/destinations/${slug}`}
              onPointerEnter={() => setFocus(name)}
              onFocus={() => setFocus(name)}
              className="flex items-center gap-4 py-5 outline-none focus-visible:bg-muted"
            >
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block text-2xl font-semibold tracking-tight transition-colors",
                    focus === name && "text-primary",
                  )}
                >
                  {name}
                </span>
                <span className="mt-0.5 block text-muted-foreground">
                  {count.toLocaleString("en-US")}{" "}
                  {count === 1 ? "university" : "universities"}
                  {withNotes.includes(name) ? ", with entry notes" : ""}
                </span>
              </span>
              <ChevronRight className="size-5 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CountryGlobe({ country }: { country: Country }) {
  return (
    <Globe
      countries={[country]}
      focus={country.name}
      className="mx-auto aspect-square w-full max-w-[20rem] lg:max-w-[26rem]"
    />
  );
}
