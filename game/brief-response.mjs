// JSON remains the fallback for cached responses, errors, and older deployments.
export async function readBriefResponse(response, onWork) {
  if (!response.body || !response.headers.get("Content-Type")?.startsWith("application/x-ndjson")) {
    return { ...await response.json(), wait: response.headers.get("Retry-After") };
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "", partial;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.trim()) continue;
        const { phase, data } = JSON.parse(line);
        if (phase === "done") return data;
        if (phase === "work" && data?.status === "ready") {
          partial = data;
          onWork(data);
        }
      }
      if (done) break;
    }
  } catch (error) {
    if (!partial) throw error;
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  // A broken follow-up must not hide work already received and verified.
  return partial || { status: "upstream_unavailable" };
}
