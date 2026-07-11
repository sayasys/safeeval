/**
 * Deploy smoke-test target: `scripts/verify` and the post-deploy check both
 * assert this returns 200 with { ok: true }.
 */
export function GET() {
  return Response.json({ ok: true, service: "salonos-web" });
}
