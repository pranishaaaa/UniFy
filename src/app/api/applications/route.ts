import { ApplicationRepository } from "@/repositories/application.repository";
import { NextResponse } from "next/server";
import { createApplicationSchema } from "@/lib/validators/application.validator";
import { ZodError } from "zod";

export async function GET() {
  try {
    const applications = await ApplicationRepository.get();
    return NextResponse.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const parsedData = createApplicationSchema.parse(data);
    const application = await ApplicationRepository.create(parsedData);
    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 },
    );
  }
}
