import { updateUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

function parseId(id: string) {
  const parsed = Number(id);
  if (isNaN(parsed)) {
    throw new Error("Invalid ID");
  }
  return parsed;
}

/* ---------------- GET ---------------- */
export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const { id: idParam } = await params;
    const id = parseId(idParam);

    const university = await UniversityRepository.getById(id);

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
    const id = parseId(idParam);

    const body = await request.json();
    const parsedData = updateUniversitySchema.parse(body);

    const existing = await UniversityRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    const updatePayload = {
      name: parsedData.name ?? existing.name,
      address: parsedData.address ?? existing.address,
      courses: parsedData.courses ?? existing.courses,
      reviews: parsedData.reviews ?? existing.reviews,
      photos: parsedData.photos ?? existing.photos,
    };

    const university = await UniversityRepository.update(id, updatePayload);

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
    const id = parseId(idParam);

    const existing = await UniversityRepository.getById(id);
    if (!existing) {
      return NextResponse.json(
        { message: "University not found" },
        { status: 404 },
      );
    }

    const university = await UniversityRepository.remove(id);

    return NextResponse.json(university);
  } catch (error) {
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
