export const SEG = /^[A-Za-z0-9_-]{1,80}$/;

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export async function readJson(request, maxBytes = 300000) {
  const text = await request.text();
  if (text.length > maxBytes) throw new HttpError(413, 'Too large');
  try { return { text, data: JSON.parse(text) }; } catch (e) { throw new HttpError(400, 'Bad JSON'); }
}
