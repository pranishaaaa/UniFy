import Link from "next/link";
import { Logo } from "@/components/shared/logo";

const sections = [
  {
    title: "Find a program",
    links: [
      { label: "Universities", href: "/universities" },
      { label: "Programs", href: "/programs" },
      { label: "Destinations", href: "/destinations" },
      { label: "Compare", href: "/universities/compare" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Features", href: "/features" },
      { label: "How it works", href: "/how-it-works" },
      { label: "Blog", href: "/blog" },
      { label: "Help", href: "/help" },
    ],
  },
  {
    title: "UniFy",
    links: [
      { label: "About", href: "/about" },
      { label: "Data sources", href: "/about#data-sources" },
      { label: "Contact", href: "/contact" },
      { label: "For universities", href: "/for-universities" },
      { label: "Sign in", href: "/login" },
      { label: "Create account", href: "/register" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_2fr]">
        <div>
          <Logo variant="full" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Find, compare and apply to universities around the world, in one
            place.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {sections.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <p className="text-sm font-semibold">{section.title}</p>
              <ul className="mt-3 grid gap-2.5">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} UniFy
        </p>
      </div>
    </footer>
  );
}
