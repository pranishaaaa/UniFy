import {createCourseSchema} from "@/lib/validators/course.validator";
import {CourseRepository} from "@/repositories/course.repository";

export async function GET() {
    const courses = await CourseRepository.get();
    return new Response(JSON.stringify(courses));
}

export async function POST(request: Request) {
    try{
    const body = await request.json();
    const parsedData = createCourseSchema.parse(body);
    const course = await CourseRepository.create(parsedData);

    return new Response(JSON.stringify(course), {status: 201});
    } catch (error) {
        if (error instanceof Error) {
            return new Response(JSON.stringify({message: error.message}), {status: 400});
        }  
        return new Response(JSON.stringify({message: "Something went wrong"}), {status: 500});
    }
}