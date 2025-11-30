import { updateUniversitySchema } from "@/lib/validators/university.validator";
import { UniversityRepository } from "@/repositories/university.repository";

export async function GET( request: Request, { params }: { params: { id: number } }) {
    const id =  params.id;
    console.log("ID PARAMS:", id);
    try{
    const universities = await UniversityRepository.getById(id);
    return new Response(JSON.stringify(universities));
    } catch (error) {
        return new Response(JSON.stringify({ message: error instanceof Error ? error.message : "Unknown error" }), {status: 500});
    }
}

export async function PUT(request: Request, { params }: { params: { id: number } }) {
    try{
    const body = await request.json();
    const parsedData = updateUniversitySchema.parse(body);
    const existing = await UniversityRepository.getById(params.id);
    if (!existing) {
        return new Response(JSON.stringify({message: "University not found"}), { status: 404 });
    }
    const updatePayload = {
        name: parsedData.name ?? existing.name,
        address: parsedData.address ?? existing.address,
        courses: parsedData.courses ?? existing.courses,
        reviews: parsedData.reviews ?? existing.reviews,
        photos: parsedData.photos ?? existing.photos,
    };
    const universities = await UniversityRepository.update(params.id, updatePayload);
    return new Response(JSON.stringify(universities), { status: 200 });
    } catch (error) {
        if (error instanceof Error) {
            return new Response(JSON.stringify({message: error.message}), {status: 400});
        }
        return new Response(JSON.stringify({message: "Something went wrong"}), {status: 500});
    }
}

export async function DELETE({ params }: { params: { id: number } }) {
    try{
        const existing = await UniversityRepository.getById(params.id);
    if (!existing) {
        return new Response(JSON.stringify({message: "University not found"}), { status: 404 });
    }
    const universities = await UniversityRepository.remove(params.id);
    return new Response(JSON.stringify(universities), { status: 200 });
    } catch (error) {
        return new Response(JSON.stringify({message: "Something went wrong"}), {status: 500});
    }
}


