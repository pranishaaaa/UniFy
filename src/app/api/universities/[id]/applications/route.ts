import { ApplicationRepository } from "@/repositories/application.repository";
import { NextResponse } from "next/server";
import { z } from "zod";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id } = await params;

    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid university id" },
        { status: 400 },
      );
    }

    const applications = await ApplicationRepository.getByUniversityId(id);
    return NextResponse.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 },
    );
  }
}
