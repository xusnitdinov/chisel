export const config = { runtime: "edge" };

export default async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204 });
  }
  if (req.method !== "POST") {
    return Response.json({ error: "POST only" }, { status: 405 });
  }

  try {
    const payload = (await req.json()) as {
      url?: string;
      method?: string;
      headers?: Record<string, string>;
      body?: string;
    };
    if (!payload.url) {
      return Response.json({ error: "url required" }, { status: 400 });
    }

    const headers = { ...(payload.headers || {}) };
    delete headers.host;
    delete headers.origin;
    delete headers.referer;
    delete headers["content-length"];

    const upstream = await fetch(payload.url, {
      method: payload.method || "GET",
      headers,
      body:
        payload.body &&
        !["GET", "HEAD"].includes((payload.method || "GET").toUpperCase())
          ? payload.body
          : undefined,
    });

    const text = await upstream.text();
    let body: unknown = text;
    try {
      body = JSON.parse(text);
    } catch {
      /* keep text */
    }

    const outHeaders: Record<string, string> = {};
    upstream.headers.forEach((v, k) => {
      outHeaders[k] = v;
    });

    return Response.json({
      status: upstream.status,
      headers: outHeaders,
      body,
    });
  } catch (e) {
    return Response.json(
      {
        status: 0,
        error: e instanceof Error ? e.message : "proxy failed",
        body: null,
      },
      { status: 500 },
    );
  }
}
