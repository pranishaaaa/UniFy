import Image from "next/image";
import { cn } from "@/lib/utils";

export type ScreenId =
  "search" | "compare" | "program" | "apply" | "applications";

/** A real product screen, in the visitor's theme. The universities in it are fictional. */
export function Screen({
  id,
  alt,
  sizes,
  priority = false,
  className,
}: {
  id: ScreenId;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const shared = {
    width: 1920,
    height: 1200,
    sizes,
    // The hidden theme's image is lazy, so it is never downloaded.
    loading: priority ? ("eager" as const) : ("lazy" as const),
  };
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-secondary-950/10 bg-background shadow-2xl shadow-primary-950/20 dark:border-white/10",
        className,
      )}
    >
      <Image
        {...shared}
        src={`/screens/${id}-light.webp`}
        alt={alt}
        className="w-full dark:hidden"
      />
      <Image
        {...shared}
        loading="lazy"
        src={`/screens/${id}-dark.webp`}
        alt={alt}
        className="hidden w-full dark:block"
      />
    </div>
  );
}
