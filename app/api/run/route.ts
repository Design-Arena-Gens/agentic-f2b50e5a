import { NextRequest } from "next/server";
import { runPipeline } from "@/lib/agent/pipeline";

export const runtime = "nodejs";

function streamEvent(controller: ReadableStreamDefaultController, evt: any) {
  controller.enqueue(new TextEncoder().encode(JSON.stringify(evt) + "\n\n"));
}

export async function POST(req: NextRequest) {
  const config = await req.json();
  const runId = Math.random().toString(36).slice(2);

  const stream = new ReadableStream({
    start: async (controller) => {
      streamEvent(controller, { type: "runId", runId });
      try {
        await runPipeline({
          runId,
          config,
          onLog: (m) => streamEvent(controller, { type: "log", message: m })
        });
        controller.close();
      } catch (e: any) {
        streamEvent(controller, { type: "log", message: `ERROR: ${e?.message || "Unknown"}` });
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}
