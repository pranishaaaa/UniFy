import { createUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";
import { NextResponse } from "next/server";

export async function GET() {
  const universities = await UniversityRepository.get();
  return NextResponse.json(universities);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedData = createUniversitySchema.parse(body);

    const userId = parsedData.userId;
    if (!userId) {
      return NextResponse.json(
        { message: "userId is required" },
        { status: 400 },
      );
    }

    const university = await UniversityRepository.create({
      userId,
      name: parsedData.name,
      description: parsedData.description,
      location: parsedData.location,
      photos: parsedData.photos,
      isApproved: parsedData.isApproved ?? false,
    });

    return NextResponse.json(university, { status: 201 });
  } catch (error) {
    if (error instanceof Error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}

