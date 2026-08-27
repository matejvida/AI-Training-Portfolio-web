import { NextResponse } from "next/server";

/**
 * Contact form endpoint.
 *
 * This validates and logs submissions server-side. It does NOT send a
 * real email out of the box - wire up an email provider (e.g. Resend,
 * Nodemailer + SMTP) here before relying on this in production. See
 * README.md "Wiring up the contact form" for instructions.
 */
export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, email, message } = (body ?? {}) as Record<string, unknown>;

  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "Message is required." }, { status: 400 });
  }

  // eslint-disable-next-line no-console
  console.log("New contact form submission:", { name, email, message });

  return NextResponse.json({ ok: true });
}
