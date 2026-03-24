import { NextRequest, NextResponse } from "next/server";
import { Role } from "../../../../generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import prisma from "@/lib/prisma";

type MonthPoint = { month: string; count: number };
type TimeRange = "7d" | "30d" | "90d" | "12m";

function getMonthKey(date: Date): string {
  return date.toLocaleString("en-US", { month: "short" });
}

function getMonthCountForRange(range: TimeRange): number {
  switch (range) {
    case "7d":
      return 2;
    case "30d":
      return 6;
    case "90d":
      return 6;
    case "12m":
      return 12;
    default:
      return 6;
  }
}

function getLastNMonths(n: number): Date[] {
  const now = new Date();
  const months: Date[] = [];
  for (let i = n - 1; i >= 0; i--) {
    months.push(new Date(now.getFullYear(), now.getMonth() - i, 1));
  }
  return months;
}

function buildMonthlySeries(
  dates: Date[],
  rows: Array<{ createdAt: Date }>,
): MonthPoint[] {
  return dates.map((monthStart) => {
    const y = monthStart.getFullYear();
    const m = monthStart.getMonth();

    const count = rows.filter((row) => {
      const d = new Date(row.createdAt);
      return d.getFullYear() === y && d.getMonth() === m;
    }).length;

    return { month: getMonthKey(monthStart), count };
  });
}

function percentChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 100);
}

export const GET = withRoles(
  [Role.University, Role.Admin],
  async (request: NextRequest, _context, auth) => {
    try {
      const url = new URL(request.url);
      const requestedUniversityId = url.searchParams.get("universityId");
      const rangeParam = (url.searchParams.get("range") || "30d") as TimeRange;

      const range: TimeRange =
        rangeParam === "7d" ||
        rangeParam === "30d" ||
        rangeParam === "90d" ||
        rangeParam === "12m"
          ? rangeParam
          : "30d";

      let universityId: string | null = requestedUniversityId;

      if (auth.role === Role.University) {
        const ownUniversity = await prisma.university.findUnique({
          where: { userId: auth.userId },
          select: { id: true },
        });

        if (!ownUniversity) {
          return NextResponse.json(
            { message: "University profile not found for this user" },
            { status: 404 },
          );
        }

        if (
          requestedUniversityId &&
          requestedUniversityId !== ownUniversity.id
        ) {
          return NextResponse.json(
            { message: "Forbidden: cannot access another university analytics" },
            { status: 403 },
          );
        }

        universityId = ownUniversity.id;
      }

      if (!universityId) {
        return NextResponse.json(
          { message: "universityId is required for admin requests" },
          { status: 400 },
        );
      }

      const university = await prisma.university.findUnique({
        where: { id: universityId },
        select: { id: true, name: true, isApproved: true },
      });

      if (!university) {
        return NextResponse.json(
          { message: "University not found" },
          { status: 404 },
        );
      }

      const months = getLastNMonths(getMonthCountForRange(range));
      const currentMonth = months[months.length - 1];
      const previousMonth = months[Math.max(months.length - 2, 0)];

      const courses = await prisma.course.findMany({
        where: { universityId },
        select: { id: true, title: true },
      });
      const courseIds = courses.map((course: { id: string }) => course.id);

      const [favorites, applications] = await Promise.all([
        prisma.favorite.findMany({
          where: { universityId },
          select: { id: true, studentId: true, createdAt: true },
          orderBy: { createdAt: "desc" },
        }),
        prisma.application.findMany({
          where: { courseId: { in: courseIds } },
          select: { id: true, courseId: true, createdAt: true },
          orderBy: { createdAt: "desc" },
        }),
      ]);

      const favoritesSeries = buildMonthlySeries(months, favorites);
      const applicationsSeries = buildMonthlySeries(months, applications);
      const viewsSeries = months.map((d) => ({ month: getMonthKey(d), count: 0 }));

      const totalFavorites = favorites.length;
      const totalApplications = applications.length;
      const totalViews = 0;

      const currentFavorites = favorites.filter((fav: { createdAt: Date }) => {
        const d = new Date(fav.createdAt);
        return (
          d.getFullYear() === currentMonth.getFullYear() &&
          d.getMonth() === currentMonth.getMonth()
        );
      }).length;

      const previousFavorites = favorites.filter((fav: { createdAt: Date }) => {
        const d = new Date(fav.createdAt);
        return (
          d.getFullYear() === previousMonth.getFullYear() &&
          d.getMonth() === previousMonth.getMonth()
        );
      }).length;

      const currentApps = applications.filter((app: { createdAt: Date }) => {
        const d = new Date(app.createdAt);
        return (
          d.getFullYear() === currentMonth.getFullYear() &&
          d.getMonth() === currentMonth.getMonth()
        );
      }).length;

      const previousApps = applications.filter((app: { createdAt: Date }) => {
        const d = new Date(app.createdAt);
        return (
          d.getFullYear() === previousMonth.getFullYear() &&
          d.getMonth() === previousMonth.getMonth()
        );
      }).length;

      const topProgramsMap = new Map<string, number>();
      for (const app of applications) {
        topProgramsMap.set(app.courseId, (topProgramsMap.get(app.courseId) || 0) + 1);
      }

      const topPrograms = courses
        .map((course: { id: string; title: string }) => ({
          name: course.title,
          applications: topProgramsMap.get(course.id) || 0,
        }))
        .sort(
          (a: { applications: number }, b: { applications: number }) =>
            b.applications - a.applications,
        )
        .slice(0, 5);

      const recentFavorites = await prisma.favorite.findMany({
        where: { universityId },
        include: {
          student: {
            select: {
              username: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      });

      return NextResponse.json(
        {
          university: {
            id: university.id,
            name: university.name,
            isVerified: university.isApproved,
          },
          summary: {
            totalViews,
            viewsChange: 0,
            totalFavorites,
            favoritesChange: percentChange(currentFavorites, previousFavorites),
            totalApplications,
            appsChange: percentChange(currentApps, previousApps),
            conversionRate:
              totalViews > 0
                ? ((totalFavorites / totalViews) * 100).toFixed(1)
                : "0.0",
          },
          views: viewsSeries,
          favorites: favoritesSeries,
          applications: applicationsSeries,
          topPrograms:
            topPrograms.length > 0
              ? topPrograms
              : [{ name: "No programs listed", applications: 0 }],
          demographics: [{ country: "Unknown", percentage: 100 }],
          recentFavorites: recentFavorites.map((fav: (typeof recentFavorites)[number]) => ({
            id: fav.id,
            student: fav.student.username,
            email: fav.student.email,
            date: fav.createdAt.toISOString(),
          })),
        },
        { status: 200 },
      );
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch university analytics" },
        { status: 500 },
      );
    }
  },
);
