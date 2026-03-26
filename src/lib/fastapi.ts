import { getOptionalEnv, getRequiredEnv } from "@/lib/env";

const DEFAULT_TIMEOUT_MS = 8000;

type FastApiRequestOptions = {
  path: string;
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  timeoutMs?: number;
};

function getFastApiBaseUrl(): string {
  return getRequiredEnv("FASTAPI_BASE_URL").replace(/\/$/, "");
}

function getFastApiAuthHeader(): Record<string, string> {
  const apiKey = getOptionalEnv("FASTAPI_API_KEY");
  if (!apiKey) return {};

  const headerName = getOptionalEnv("FASTAPI_API_KEY_HEADER") || "x-api-key";

  return {
    [headerName]: apiKey,
  };
}

export async function fastApiRequest<T>(
  options: FastApiRequestOptions,
): Promise<T> {
  const baseUrl = getFastApiBaseUrl();

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );

  try {
    const response = await fetch(`${baseUrl}${options.path}`, {
      method: options.method ?? "GET",
      headers: {
        "Content-Type": "application/json",
        ...getFastApiAuthHeader(),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      const message =
        (data && (data.message || data.error || data.detail)) ||
        "FastAPI request failed";
      throw new Error(message);
    }

    return data as T;
  } finally {
    clearTimeout(timeout);
  }
}
