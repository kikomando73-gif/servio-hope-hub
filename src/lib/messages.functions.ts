import { createServerFn } from "@tanstack/react-start";
import { hasHumanSubmissionTiming, messageSchema } from "@/lib/messages";

export const submitMessage = createServerFn({ method: "POST" })
  .inputValidator((input) => messageSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.trap || !hasHumanSubmissionTiming(data.startedAt, Date.now())) {
      return { ok: true as const, id: null };
    }

    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("messages").insert({
      id,
      kind: data.kind,
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      subject: data.subject || null,
      message: data.message,
      is_read: false,
    });
    if (error) throw new Error("Your message could not be saved. Please try again.");

    const { notifyOwner } = await import("@lovable.dev/email-js");
    await notifyOwner(
      {
        subject: "New Servio Hope Foundation website message",
        text: `Type: ${data.kind}\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "Not provided"}\nSubject: ${data.subject || "Not provided"}\n\n${data.message}`,
        replyTo: data.email,
      },
      { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `message-${id}` },
    );

    return { ok: true as const, id };
  });
