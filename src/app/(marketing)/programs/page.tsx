import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageIntro } from "@/components/marketing/layout";
import { RecordSearch } from "@/components/marketing/record-search";
import { Button } from "@/components/ui/button";
import { DegreeType } from "@/generated/prisma/enums";
import { COURSE_FIELDS } from "@/lib/course-fields";
import { formatDuration, formatLocation, formatTuitionRange } from "@/lib/utils";
import {
  CatalogRepository,
  PROGRAMS_PAGE_SIZE,
} from "@/repositories/catalog.repository";

export const metadata: Metadata = {
  title: "Programs",
  description: "Search programs by field, degree and country.",
};

type SearchParams = Record<string, string | string[] | undefined>;

const selectClass =
  "h-11 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25";

export default async function ProgramsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const { fields, countries } = await CatalogRepository.getSummary();

  // Only values we offer are accepted, so a mistyped link shows everything instead of an error.
  const field = fields.find(({ name }) => name === params.field)?.name;
  const country = countries.find(({ name }) => name === params.country)?.name;
  const degree = Object.values(DegreeType).find(
    (type) => type === params.degree,
  );
  const page = Math.min(Math.max(Number(params.page) || 1, 1) | 0, 10000);

  const result = await CatalogRepository.findPrograms({
    field,
    country,
    degree,
    page,
  });
  const { total, programs } = result ?? { total: 0, programs: [] };
  const lastPage = Math.max(Math.ceil(total / PROGRAMS_PAGE_SIZE), 1);

  function pageHref(target: number) {
    const query = new URLSearchParams();
    if (field) query.set("field", field);
    if (degree) query.set("degree", degree);
    if (country) query.set("country", country);
    if (target > 1) query.set("page", String(target));
    return `/programs?${query}`;
  }

  return (
    <Container className="pb-20 lg:pb-28">
      {result ? (
        <RecordSearch
          search={{
            country,
            degreeType: degree,
            field: COURSE_FIELDS.find((name) => name === field),
            resultCount: total,
          }}
        />
      ) : null}
      <PageIntro title={field ? `${field} programs` : "Find a program"}>
        {result ? (
          <p>
            {total.toLocaleString("en-US")}{" "}
            {total === 1 ? "program" : "programs"}
            {degree ? ` at ${degree} level` : ""}
            {country ? ` in ${country}` : ""}
          </p>
        ) : null}
      </PageIntro>

      <form
        key={`${field}|${degree}|${country}`}
        className="grid gap-4 border-y py-5 sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end"
      >
        <label className="grid gap-1.5 text-sm font-medium">
          Field
          <select
            name="field"
            defaultValue={field ?? ""}
            className={selectClass}
          >
            <option value="">All fields</option>
            {fields
              .map(({ name }) => name)
              .sort((a, b) => a.localeCompare(b))
              .map((name) => (
                <option key={name}>{name}</option>
              ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Degree
          <select
            name="degree"
            defaultValue={degree ?? ""}
            className={selectClass}
          >
            <option value="">All degrees</option>
            {Object.values(DegreeType).map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Country
          <select
            name="country"
            defaultValue={country ?? ""}
            className={selectClass}
          >
            <option value="">All countries</option>
            {countries.map(({ name }) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <Button type="submit" className="h-11 px-6 sm:col-span-3 lg:col-span-1">
          Show programs
        </Button>
      </form>

      {!result ? (
        <div className="py-16">
          <h2 className="text-xl font-semibold">
            The program list can&apos;t be loaded right now
          </h2>
          <p className="mt-2 text-muted-foreground">
            Try again in a few minutes. Until then, you can{" "}
            <Link
              href="/destinations"
              className="font-medium text-primary underline underline-offset-4"
            >
              look through the destinations
            </Link>
            .
          </p>
        </div>
      ) : programs.length === 0 ? (
        <div className="py-16">
          <h2 className="text-xl font-semibold">No programs match</h2>
          <p className="mt-2 text-muted-foreground">
            Try another country or degree, or{" "}
            <Link
              href="/programs"
              className="font-medium text-primary underline underline-offset-4"
            >
              clear the filters
            </Link>
            .
          </p>
        </div>
      ) : (
        <ul>
          {programs.map((program) => (
            <li
              key={program.id}
              className="relative grid gap-x-8 gap-y-2 border-b py-5 transition-colors hover:bg-secondary-50 dark:hover:bg-card md:grid-cols-[minmax(0,1fr)_8rem_14rem] md:items-center"
            >
              <div className="min-w-0">
                <h2 className="text-lg font-semibold tracking-tight">
                  <Link
                    href={`/universities/${program.university.id}/courses/${program.id}`}
                    className="outline-none after:absolute after:inset-0 focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40"
                  >
                    {program.title}
                  </Link>
                </h2>
                <p className="mt-0.5 text-muted-foreground">
                  {program.university.name},{" "}
                  {formatLocation(program.university.location)}
                </p>
              </div>
              <p className="text-sm">{formatDuration(program.durationMonths) ?? "Length not listed"}</p>
              <p className="text-sm font-medium md:text-right">
                {formatTuitionRange(
                  program.tuitionMin,
                  program.tuitionMax,
                  program.currency,
                ) ?? "Tuition not published"}
              </p>
            </li>
          ))}
        </ul>
      )}

      {lastPage > 1 ? (
        <nav
          aria-label="Pages"
          className="flex items-center justify-between gap-4 pt-6"
        >
          {page > 1 ? (
            <Button variant="outline" asChild>
              <Link href={pageHref(page - 1)}>Previous</Link>
            </Button>
          ) : (
            <span />
          )}
          <p className="text-sm text-muted-foreground">
            Page {page.toLocaleString("en-US")} of{" "}
            {lastPage.toLocaleString("en-US")}
          </p>
          {page < lastPage ? (
            <Button variant="outline" asChild>
              <Link href={pageHref(page + 1)}>Next</Link>
            </Button>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </Container>
  );
}
