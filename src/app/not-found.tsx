import Link from "next/link";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-5 sm:px-6">
      <Link href="/" aria-label="UniFy home" className="w-fit rounded-md">
        <Logo />
      </Link>
      <main className="my-auto pb-24">
        <h1 className="max-w-2xl text-4xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
          This page doesn&apos;t exist
        </h1>
        <p className="mt-5 max-w-lg text-lg text-muted-foreground">
          The link may be old, or the address mistyped. A search will usually
          get you there.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" asChild>
            <Link href="/universities">Browse universities</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/">Go to the home page</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
