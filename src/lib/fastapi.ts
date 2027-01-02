import { NextResponse } from "next/server";
import type { z } from "zod";
import { getOptionalEnv, getRequiredEnv } from "@/lib/env";

const DEFAULT_TIMEOUT_MS = 8000;

type FastApiRequestOptions<Schema extends z.ZodType> = {
  path: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  timeoutMs?: number;
  /** Checked before anything from the AI service reaches the app. */
  responseSchema: Schema;
};

/**
 * The AI service could not answer. `status` is the one to send to the browser.
 * The message is for the server log only, because it can describe internals.
 */
export class AiServiceError extends Error {
  readonly status: 404 | 502 | 503;

  constructor(status: 404 | 502 | 503, message: string, cause?: unknown) {
    super(message, { cause });
    this.name = "AiServiceError";
    this.status = status;
  }
}

function getFastApiConfig() {
  try {
    const apiKey = getOptionalEnv("FASTAPI_API_KEY");
    const headerName = getOptionalEnv("FASTAPI_API_KEY_HEADER") || "x-api-key";
    return {
      baseUrl: getRequiredEnv("FASTAPI_BASE_URL").replace(/\/$/, ""),
      authHeader: (apiKey ? { [headerName]: apiKey } : {}) as Record<
        string,
        string
      >,
    };
  } catch (error) {
    throw new AiServiceError(503, "AI service is not configured", error);
  }
}

export async function fastApiRequest<Schema extends z.ZodType>(
  options: FastApiRequestOptions<Schema>,
): Promise<z.output<Schema>> {
  const { baseUrl, authHeader } = getFastApiConfig();
  const target = `${options.method ?? "GET"} ${options.path}`;

  let response: Response;
  let text: string;
  try {
    response = await fetch(`${baseUrl}${options.path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...authHeader,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      // Also covers a response that starts and then stalls.
      signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
      cache: "no-store",
    });
    text = await response.text();
  } catch (error) {
    throw new AiServiceError(
      503,
      `${target} timed out or was unreachable`,
      error,
    );
  }

  if (!response.ok) {
    throw new AiServiceError(
      response.status === 404 ? 404 : 502,
      `${target} answered ${response.status}: ${text.slice(0, 500)}`,
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    throw new AiServiceError(502, `${target} did not answer in JSON`, error);
  }

  const parsed = options.responseSchema.safeParse(data);
  if (!parsed.success) {
    throw new AiServiceError(
      502,
      `${target} answered in an unexpected shape`,
      parsed.error,
    );
  }
  return parsed.data;
}

/** Logs the detail and answers with a message that is safe to show. */
export function aiErrorResponse(
  error: unknown,
  messages: { unavailable: string; notFound?: string },
): NextResponse {
  console.error(error);

  if (!(error instanceof AiServiceError)) {
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }

  if (error.status === 404 && messages.notFound) {
    return NextResponse.json({ message: messages.notFound }, { status: 404 });
  }

  return NextResponse.json(
    { message: messages.unavailable },
    // Without a resource to miss, a 404 means the service is set up wrong.
    { status: error.status === 404 ? 502 : error.status },
  );
}
