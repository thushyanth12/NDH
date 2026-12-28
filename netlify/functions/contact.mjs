// This function forwards inquiries to the private sheet. Never log the body or credentials.
export const config = {
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] }
};

const services = new Map([
  ['web-dev', 'Website'],
  ['brand-design', 'Brand identity / logo / design system'],
  ['video-editing', 'Video editing or motion'],
  ['social-growth', 'Social media growth strategy'],
  ['content-creation', 'Content creation'],
  ['full-stack', 'All of the above / Others'],
]);

function reply(status, submissionId) {
  return Response.json({ ok: status === 200, submissionId }, {
    status, headers: { 'Cache-Control': 'no-store' }
  });
}

export default async function contact(request) {
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('sec-fetch-site') === 'cross-site') return reply(403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return reply(415);
  }
  const maxBytes = 65536;
  if (Number(request.headers.get('content-length')) > maxBytes) return reply(413);
  const body = await request.text();
  if (body.length > maxBytes) return reply(413);
  const fields = new URLSearchParams(body);
  const read = key => (fields.get(key) || '').trim();
  const submissionId = read('submissionId');
  const name = read('name');
  const email = read('email');
  const service = services.get(read('service'));
  const message = read('message');
  if (read('bot-field') || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(submissionId)
      || !name || name.length > 120 || !service || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || email.length > 254 || message.length < 10 || message.length > 5000) {
    return reply(400);
  }

  const url = process.env.NDH_SCRIPT_URL;
  const secret = process.env.NDH_CONTACT_SECRET;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) || !secret || secret.length < 32) {
    return reply(503);
  }
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, submissionId, name, email, service, message }),
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) return reply(502);
    const receipt = await response.json();
    if (receipt.ok !== true || receipt.submissionId !== submissionId) return reply(502);
    return reply(200, submissionId);
  } catch {
    return reply(502);
  }
}
