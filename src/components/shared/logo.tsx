import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({
  showName = true,
  className,
}: {
  showName?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/logo.svg"
        alt={showName ? "" : "UniFy"}
        width={32}
        height={32}
        unoptimized
        className="size-8 shrink-0"
      />
      {showName ? (
        <span className="text-xl font-bold leading-none tracking-tight text-foreground">
          UniFy
        </span>
      ) : null}
    </span>
  );
}
