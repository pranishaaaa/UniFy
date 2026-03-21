import { updateUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

/* ---------------- GET ---------------- */
export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id: idParam } = await params;

    const university = await UniversityRepository.getById(idParam);

    if (!university) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(university);
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}

/* ---------------- PUT ---------------- */
export async function PUT(request: Request, { params }: RouteContext) {
  try {
    const { id: idParam } = await params;

    const body = await request.json();
    const parsedData = updateUniversitySchema.parse(body);

    const existing = await UniversityRepository.getById(idParam);
    if (!existing) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    const updatePayload = {
      name: parsedData.name,
      description: parsedData.description,
      location: parsedData.location,
      photos: parsedData.photos,
      isApproved: parsedData.isApproved,
    };

    const university = await UniversityRepository.update(
      idParam,
      updatePayload,
    );

    return NextResponse.json(university);
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Something went wrong",
      },
      { status: 400 },
    );
  }
}

/* ---------------- DELETE ---------------- */
export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { id: idParam } = await params;

    const existing = await UniversityRepository.getById(idParam);
    if (!existing) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    const university = await UniversityRepository.remove(idParam);

    return NextResponse.json(university);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
