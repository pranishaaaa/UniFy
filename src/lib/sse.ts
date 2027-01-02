import { NextResponse } from "next/server";

const POLL_INTERVAL_MS = 1500;

type SseEvent = { event: string; data: unknown };

function encodeEvent({ event, data }: SseEvent): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/**
 * A server-sent event stream that polls until the browser leaves. `poll` returns
 * the next event, or null when nothing changed. If it throws, the stream ends and
 * the browser reconnects.
 */
export function pollingEventStream(
  signal: AbortSignal,
  initial: SseEvent[],
  poll: () => Promise<SseEvent | null>,
): NextResponse {
  const encoder = new TextEncoder();
  let timer: NodeJS.Timeout | undefined;
  let closed = false;

  const stop = () => {
    closed = true;
    clearTimeout(timer);
  };

  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const close = () => {
        if (closed) return;
        stop();
        controller.close();
      };

      const tick = async () => {
        try {
          const next = await poll();
          // The browser may have left while the query was running.
          if (closed) return;
          controller.enqueue(
            encoder.encode(next ? encodeEvent(next) : ": keepalive\n\n"),
          );
          timer = setTimeout(tick, POLL_INTERVAL_MS);
        } catch (error) {
          if (!closed) console.error("Event stream stopped:", error);
          close();
        }
      };

      if (signal.aborted) return close();
      signal.addEventListener("abort", close, { once: true });
      for (const event of initial) {
        controller.enqueue(encoder.encode(encodeEvent(event)));
      }
      timer = setTimeout(tick, POLL_INTERVAL_MS);
    },
    cancel: stop,
  });

  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      // Tells proxies such as nginx to pass events on at once.
      "X-Accel-Buffering": "no",
    },
  });
}
