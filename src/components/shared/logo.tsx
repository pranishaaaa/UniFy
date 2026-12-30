import Image from "next/image";
import { cn } from "@/lib/utils";

const VARIANTS = {
  /** Magnifier only, for tight spaces. */
  mark: { file: "logo-mark", width: 158, height: 158, size: "h-9" },
  /** Magnifier and name. */
  wordmark: { file: "logo-wordmark", width: 441, height: 155, size: "h-10" },
  /** Magnifier, name and tagline. Needs room for the tagline to be readable. */
  full: { file: "logo", width: 441, height: 155, size: "h-20 sm:h-28" },
};

export function Logo({
  variant = "wordmark",
  className,
}: {
  variant?: keyof typeof VARIANTS;
  className?: string;
}) {
  const { file, width, height, size } = VARIANTS[variant];
  const shared = { width, height, unoptimized: true };
  return (
    <span className={cn("block shrink-0", className)}>
      <Image
        {...shared}
        alt="UniFy"
        src={`/${file}.png`}
        className={cn("w-auto max-w-none dark:hidden", size)}
      />
      <Image
        {...shared}
        alt="UniFy"
        src={`/${file}-dark.png`}
        className={cn("hidden w-auto max-w-none dark:block", size)}
      />
    </span>
  );
}
