import { createUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";
import { create } from "domain";

export async function GET() {
    const universities = await UniversityRepository.get();
    return new Response(JSON.stringify(universities));
}

export async function POST(request: Request) {
    try{
    const body = await request.json();
    const parsedData = createUniversitySchema.parse(body);
    const university = await UniversityRepository.create(parsedData);

    return new Response(JSON.stringify(university), {status: 201});
    } catch (error) {
        if (error instanceof Error) {
            return new Response(JSON.stringify({message: error.message}), {status: 400});
        }
        return new Response(JSON.stringify({message: "Something went wrong"}), {status: 500});
    }
}