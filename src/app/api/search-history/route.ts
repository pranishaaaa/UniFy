import { Role, SearchMode } from "@/generated/prisma/enums";
import { withRoles } from "@/lib/auth/with-roles";
import { readJson } from "@/lib/utils";
import { recordSearchSchema } from "@/lib/validators/search.validator";
import { SearchHistoryRepository } from "@/repositories/search-history.repository";
import { NextRequest, NextResponse } from "next/server";

export const GET = withRoles(
  [Role.Student],
  async (_request: NextRequest, _context, auth) => {
    try {
      const searches = await SearchHistoryRepository.getByStudentId(
        auth.userId,
      );
      return NextResponse.json(searches, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to fetch search history" },
        { status: 500 },
      );
    }
  },
);

/** Keyword searches run in the browser, so the page reports them here. */
export const POST = withRoles(
  [Role.Student],
  async (request: NextRequest, _context, auth) => {
    const parsed = recordSearchSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0].message },
        { status: 400 },
      );
    }

    try {
      await SearchHistoryRepository.record(auth.userId, {
        mode: SearchMode.Keyword,
        ...parsed.data,
      });
      return new NextResponse(null, { status: 204 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to record search" },
        { status: 500 },
      );
    }
  },
);

export const DELETE = withRoles(
  [Role.Student],
  async (_request: NextRequest, _context, auth) => {
    try {
      const deleted = await SearchHistoryRepository.removeByStudentId(
        auth.userId,
      );
      return NextResponse.json({ deleted }, { status: 200 });
    } catch (error) {
      console.error(error);
      return NextResponse.json(
        { message: "Failed to clear search history" },
        { status: 500 },
      );
    }
  },
);
