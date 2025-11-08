export type UIEvent = { type: "log"; message: string } | { type: "runId"; runId: string };

export async function runAgent(config: any, onEvent?: (evt: UIEvent)=>void) {
  const res = await fetch("/api/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config)
  });
  if (!res.ok) throw new Error(`Failed to start: ${res.status}`);

  const reader = res.body?.getReader();
  if (!reader) return;
  const decoder = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const parts = buf.split("\n\n");
    buf = parts.pop() || "";
    for (const part of parts) {
      try {
        const evt = JSON.parse(part);
        onEvent?.(evt);
      } catch {}
    }
  }
}
