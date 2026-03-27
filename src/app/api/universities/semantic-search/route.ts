import { fastApiRequest } from "@/lib/fastapi";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const semanticSearchQuerySchema = z.object({
  q: z.string().min(2, "Search query must be at least 2 characters"),
  limit: z.number().int().min(1).max(50).optional(),
  searchType: z.enum(["both", "universities", "courses"]).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const query = request.nextUrl.searchParams.get("q") ?? "";
    const limitRaw = request.nextUrl.searchParams.get("limit");
    const searchTypeRaw = request.nextUrl.searchParams.get("searchType");

    const parsed = semanticSearchQuerySchema.parse({
      q: query,
      limit: limitRaw ? Number(limitRaw) : undefined,
      searchType: searchTypeRaw ?? undefined,
    });

    const result = await fastApiRequest<unknown>({
      path: "/api/search",
      method: "POST",
      body: {
        query: parsed.q,
        searchType: parsed.searchType ?? "both",
        topN: parsed.limit ?? 10,
      },
    });

    console.log(result);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 502 });
    }

    return NextResponse.json(
      { message: "Failed to run semantic search" },
      { status: 500 },
    );
  }
}
