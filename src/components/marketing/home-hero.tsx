"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Globe } from "@/components/globe/globe";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TOUR_INTERVAL_MS = 4500;

type Country = { name: string; slug: string; count: number };

export function HomeHero({
  countries,
  universities,
}: {
  countries: Country[];
  universities: number;
}) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [tourStep, setTourStep] = useState(0);
  const topCountries = countries.slice(0, 8);

  // The globe tours the largest countries until the visitor picks one.
  const tourLength = topCountries.length;
  useEffect(() => {
    if (picked || tourLength === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(
      () => setTourStep((step) => (step + 1) % tourLength),
      TOUR_INTERVAL_MS,
    );
    return () => clearInterval(id);
  }, [picked, tourLength]);

  const focus = picked ?? topCountries[tourStep]?.name ?? null;

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const query = searchQuery.trim();
    router.push(
      query
        ? `/universities?search=${encodeURIComponent(query)}`
        : "/universities",
    );
  }

  return (
    <section className="overflow-hidden">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-x-8 px-4 pb-10 pt-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:pt-6">
        <div className="relative z-10 min-w-0">
          <h1 className="text-[2.75rem] font-bold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
            Find a university that fits you
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
            Search by name or country, compare your options side by side, and
            apply without leaving UniFy.
          </p>

          <form
            role="search"
            onSubmit={handleSearch}
            className="mt-8 flex max-w-lg items-center gap-2 rounded-xl border border-input bg-card p-1.5 transition-[border-color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25"
          >
            <Search className="ml-3 size-5 shrink-0 text-muted-foreground" />
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="University or country"
              aria-label="Search by university or country"
              className="h-11 min-w-0 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted-foreground"
            />
            <Button type="submit" className="h-11 px-5">
              Search
            </Button>
          </form>
        </div>

        <Globe
          countries={countries}
          focus={focus}
          className="mx-auto aspect-square w-full max-w-[24rem] sm:max-w-[30rem] lg:max-w-none"
        />
      </div>

      {topCountries.length > 0 ? (
        <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:pb-28">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-medium">
              {universities.toLocaleString("en-US")} universities in{" "}
              {countries.length} countries
            </h2>
            <Link
              href="/destinations"
              className="text-sm font-medium text-primary hover:underline"
            >
              All destinations
            </Link>
          </div>
          <ul className="mt-4 grid grid-cols-2 border-t sm:grid-cols-4 lg:grid-cols-8">
            {topCountries.map(({ name, slug, count }) => (
              <li key={name}>
                <Link
                  href={`/destinations/${slug}`}
                  onPointerEnter={() => setPicked(name)}
                  onPointerLeave={() => setPicked(null)}
                  onFocus={() => setPicked(name)}
                  onBlur={() => setPicked(null)}
                  className={cn(
                    "-mt-px block border-t-2 py-4 pr-3 outline-none transition-colors focus-visible:bg-muted",
                    focus === name ? "border-primary" : "border-transparent",
                  )}
                >
                  <span className="block text-sm text-muted-foreground">
                    {name}
                  </span>
                  <span className="mt-0.5 block text-2xl font-semibold tracking-tight">
                    {count.toLocaleString("en-US")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
