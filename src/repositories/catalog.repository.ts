import { unstable_cache } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import type { DegreeType } from "@/generated/prisma/enums";
import { countByCountry } from "@/components/globe/countries";
import snapshot from "@/content/catalog-snapshot.json";

const ONE_HOUR = 3600;
/**
 * Loaded on demand: the client throws on import when DATABASE_URL is missing,
 * and the public pages have to work without a database.
 */
async function db() {
  return (await import("@/lib/prisma")).default;
}

export const PROGRAMS_PAGE_SIZE = 20;

function toSlug(name: string) {
  return name.toLowerCase().replace(/\s+/g, "-");
}

/** Programs without a known field are left out of the list of fields. */
function toFieldCounts(
  groups: { field: string | null; _count: { _all: number } }[],
) {
  return groups
    .flatMap(({ field, _count }) =>
      field ? [{ name: field, count: _count._all }] : [],
    )
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** Totals behind the public pages. Cached, because they scan the whole catalog. */
const querySummary = unstable_cache(
  async () => {
    const prisma = await db();
    const [universities, fields] = await Promise.all([
      prisma.university.findMany({
        where: { deletedAt: null },
        select: { location: true },
      }),
      prisma.course.groupBy({
        by: ["field"],
        where: { deletedAt: null, university: { deletedAt: null } },
        _count: { _all: true },
      }),
    ]);

    return {
      universities: universities.length,
      programs: fields.reduce((total, row) => total + row._count._all, 0),
      countries: countByCountry(universities).map((country) => ({
        ...country,
        slug: toSlug(country.name),
      })),
      fields: toFieldCounts(fields),
    };
  },
  ["catalog-summary"],
  { revalidate: ONE_HOUR },
);

const queryCountry = unstable_cache(
  async (country: string) => {
    const prisma = await db();
    const inCountry: Prisma.UniversityWhereInput = {
      deletedAt: null,
      location: { endsWith: country },
    };
    const [fields, degrees, universities] = await Promise.all([
      prisma.course.groupBy({
        by: ["field"],
        where: { deletedAt: null, university: inCountry },
        _count: { _all: true },
      }),
      prisma.course.groupBy({
        by: ["degreeType"],
        where: { deletedAt: null, university: inCountry },
        _count: { _all: true },
      }),
      prisma.university.findMany({
        where: inCountry,
        select: {
          id: true,
          name: true,
          location: true,
          _count: { select: { courses: { where: { deletedAt: null } } } },
        },
        orderBy: [{ courses: { _count: "desc" } }, { name: "asc" }],
        take: 6,
      }),
    ]);

    return {
      fields: toFieldCounts(fields),
      degrees: degrees.map((row) => ({
        type: row.degreeType,
        count: row._count._all,
      })),
      universities: universities.map(({ _count, ...university }) => ({
        ...university,
        programs: _count.courses,
      })),
    };
  },
  ["catalog-country"],
  { revalidate: ONE_HOUR },
);

export type ProgramFilters = {
  field?: string;
  degree?: DegreeType;
  country?: string;
  page: number;
};

async function queryPrograms({ field, degree, country, page }: ProgramFilters) {
  const prisma = await db();
  const where: Prisma.CourseWhereInput = {
    deletedAt: null,
    ...(field ? { field } : {}),
    ...(degree ? { degreeType: degree } : {}),
    university: {
      deletedAt: null,
      ...(country ? { location: { endsWith: country } } : {}),
    },
  };

  const [total, programs] = await Promise.all([
    prisma.course.count({ where }),
    prisma.course.findMany({
      where,
      select: {
        id: true,
        title: true,
        degreeType: true,
        durationMonths: true,
        tuitionMin: true,
        tuitionMax: true,
        currency: true,
        university: { select: { id: true, name: true, location: true } },
      },
      orderBy: [
        { university: { name: "asc" } },
        { title: "asc" },
        { id: "asc" },
      ],
      skip: (page - 1) * PROGRAMS_PAGE_SIZE,
      take: PROGRAMS_PAGE_SIZE,
    }),
  ]);

  return {
    total,
    programs: programs.map((program) => ({
      ...program,
      tuitionMin: program.tuitionMin?.toString() ?? null,
      tuitionMax: program.tuitionMax?.toString() ?? null,
    })),
  };
}

/** Runs a query, or uses the fallback when there is no database to ask. */
async function withFallback<T>(query: () => Promise<T>, fallback: T) {
  if (!process.env.DATABASE_URL?.trim()) return fallback;
  try {
    return await query();
  } catch (error) {
    console.warn("Catalog database unavailable, using fallback:", error);
    return fallback;
  }
}

type Summary = Awaited<ReturnType<typeof querySummary>>;
type CountryDetails = Awaited<ReturnType<typeof queryCountry>>;

const countrySnapshots = snapshot.countries as Record<string, CountryDetails>;
const EMPTY_COUNTRY: CountryDetails = {
  fields: [],
  degrees: [],
  universities: [],
};

export const CatalogRepository = {
  getSummary: (): Promise<Summary> =>
    withFallback(querySummary, snapshot.summary),
  getCountry: (country: string) =>
    withFallback(
      () => queryCountry(country),
      countrySnapshots[country] ?? EMPTY_COUNTRY,
    ),
  /** Null when the list can't be loaded. */
  findPrograms: (filters: ProgramFilters) =>
    withFallback<Awaited<ReturnType<typeof queryPrograms>> | null>(
      () => queryPrograms(filters),
      null,
    ),
};
