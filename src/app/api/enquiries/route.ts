import { NextRequest, NextResponse } from "next/server";
import { enquiries } from "@/src/lib/database/schema";
import { getDatabase } from "@/src/lib/database/client";
import { enquirySchema } from "@/src/lib/validation/enquiry";
import {
  createReference,
  originAllowed,
  privateHash,
  requestIp,
  verifyTurnstile,
} from "@/src/lib/security/request";
export async function POST(request: NextRequest) {
  const requestId = crypto.randomUUID();
  if (!originAllowed(request))
    return NextResponse.json(
      { message: "Request could not be accepted.", requestId },
      { status: 403 },
    );
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Invalid request.", requestId },
      { status: 400 },
    );
  }
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success)
    return NextResponse.json(
      {
        message: "Check the submitted information.",
        fields: parsed.error.flatten().fieldErrors,
        requestId,
      },
      { status: 422 },
    );
  if (parsed.data.companyWebsite)
    return NextResponse.json({ ok: true, requestId }, { status: 202 });
  const ip = requestIp(request);
  if (
    !(await verifyTurnstile(
      (input as { turnstileToken?: string }).turnstileToken,
      ip,
    ))
  )
    return NextResponse.json(
      { message: "Security verification failed.", requestId },
      { status: 422 },
    );
  const reference = createReference("ENQ");
  try {
    await getDatabase()
      .insert(enquiries)
      .values({
        reference,
        type: parsed.data.type,
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone || null,
        organisation: parsed.data.organisation || null,
        message: parsed.data.message,
        sourceIpHash: privateHash(ip),
        consentAt: new Date(),
      });
    return NextResponse.json(
      {
        ok: true,
        reference,
        message: "Your enquiry has been received.",
        requestId,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Enquiry persistence failed", {
      requestId,
      error: error instanceof Error ? error.name : "UnknownError",
    });
    return NextResponse.json(
      {
        message: "We could not submit your enquiry. Please try again.",
        requestId,
      },
      { status: 503 },
    );
  }
}
