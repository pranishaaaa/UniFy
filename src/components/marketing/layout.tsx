import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Container({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-7xl px-4 sm:px-6", className)}>
      {children}
    </div>
  );
}

export function PageIntro({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="pb-10 pt-12 lg:pb-14 lg:pt-20">
      <h1 className="max-w-4xl text-balance text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
        {title}
      </h1>
      {children ? (
        <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
      {children}
    </h2>
  );
}

export function ClosingBand({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action: ReactNode;
}) {
  return (
    <section className="bg-primary-800 text-white">
      <Container className="flex flex-col gap-8 py-16 lg:flex-row lg:items-center lg:justify-between lg:py-20">
        <div>
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 max-w-lg text-lg text-primary-100">
            {description}
          </p>
        </div>
        {action}
      </Container>
    </section>
  );
}

/** Button colours for use on the dark green bands. */
export const ON_GREEN =
  "w-fit bg-primary-300 text-primary-950 hover:bg-primary-200 dark:bg-primary-300 dark:hover:bg-primary-200";
