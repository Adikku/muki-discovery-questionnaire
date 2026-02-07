import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const recipient = process.env.FORM_RECIPIENT_EMAIL;

interface StepPayload {
  id: string;
  type: string;
  question: string;
  label?: string;
}

function buildMarkdown(
  steps: StepPayload[],
  answers: Record<string, string | string[]>
): string {
  const lines: string[] = ["# Discovery form submission", ""];
  const timestamp = new Date().toISOString();
  lines.push(`Submitted: ${timestamp}`, "");

  for (const step of steps) {
    const title = step.question;
    const value = answers[step.id];
    const display =
      value === undefined || value === ""
        ? "*(skipped)*"
        : Array.isArray(value)
          ? value.join(", ")
          : String(value);
    lines.push(`## ${title}`, "", display, "");
  }

  return lines.join("\n");
}

export async function POST(request: Request) {
  if (!recipient?.trim()) {
    return NextResponse.json(
      { error: "FORM_RECIPIENT_EMAIL is not configured" },
      { status: 500 }
    );
  }
  if (!process.env.RESEND_API_KEY?.trim()) {
    return NextResponse.json(
      { error: "RESEND_API_KEY is not configured" },
      { status: 500 }
    );
  }

  let body: { steps?: StepPayload[]; answers?: Record<string, string | string[]> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const steps = body.steps ?? [];
  const answers = body.answers ?? {};
  const markdown = buildMarkdown(steps, answers);
  const buffer = Buffer.from(markdown, "utf-8");

  try {
    const { error } = await resend.emails.send({
      from: "Discovery Form <onboarding@resend.dev>",
      to: [recipient],
      subject: "Discovery form submission",
      text: "Please find the discovery form answers attached.",
      attachments: [
        {
          filename: "discovery-answers.md",
          content: buffer,
        },
      ],
    });

    if (error) {
      return NextResponse.json(
        { error: error.message ?? "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Send failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
