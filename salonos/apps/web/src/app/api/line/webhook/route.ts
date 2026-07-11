import { verifyLineSignature } from "@/lib/line";

/**
 * LINE Messaging API webhook. S0 scope: verify the signature and acknowledge.
 * S1 wires verified events into the reception agent and the event spine.
 *
 * LINE requires a 200 within ~2s or it retries; heavy work must never run
 * inline here.
 */
export async function POST(request: Request) {
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  if (!channelSecret) {
    // Misconfiguration, not a client error — surface loudly in logs.
    console.error("line-webhook: LINE_CHANNEL_SECRET is not set");
    return new Response("webhook not configured", { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-line-signature") ?? "";
  if (!verifyLineSignature(channelSecret, rawBody, signature)) {
    return new Response("invalid signature", { status: 401 });
  }

  // S1: parse events, dispatch to the reception agent, append to `events`.
  return Response.json({});
}
