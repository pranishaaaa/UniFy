import { NextResponse } from "next/server";
import { ApplicationRepository } from "@/repositories/application.repository";
import { updateApplicationSchema} from "@/lib/validators/application.validator";
import { ZodError } from "zod";

type RouteContext = {
  params: Promise<{
    id: string;
    applicationId: string;
  }>;
};

/*---------------- GET ---------------- */
export async function GET(_request: Request, context: RouteContext) {
  const { applicationId } = await context.params;
  try {
    const application = await ApplicationRepository.getById(applicationId);
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    return NextResponse.json(application, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ error: "Failed to fetch application" }, { status: 500 });
  }
}

/*---------------- PUT ---------------- */
export async function PUT(request: Request, context: RouteContext) {
  try{
    const { applicationId } = await context.params;
    const data = await request.json();
    const parsedData = updateApplicationSchema.parse(data);
    const existingApplication = await ApplicationRepository.getById(applicationId);
    if (!existingApplication) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    const updatePayload = {
      status: parsedData.status,
      cooldownUntil: parsedData.cooldownUntil,
    };
    const updatedApplication = await ApplicationRepository.update(applicationId, updatePayload);
    return NextResponse.json(updatedApplication, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}

/*---------------- DELETE ---------------- */
export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { applicationId } = await context.params;
    const existingApplication = await ApplicationRepository.getById(applicationId);
    if (!existingApplication) {
        return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }
    await ApplicationRepository.remove(applicationId);
    return NextResponse.json({ message: "Application deleted successfully" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete application" }, { status: 500 });
    }
}