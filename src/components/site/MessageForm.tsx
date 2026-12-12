import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { messageSchema } from "@/lib/messages";
import { submitMessage } from "@/lib/messages.functions";

export function MessageForm({ kind, cta = "Send message", messageLabel = "Message" }: { kind: "contact" | "volunteer" | "partner"; cta?: string; messageLabel?: string }) {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const startedAt = useRef(Date.now());

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const parsed = messageSchema.safeParse({ ...raw, kind, startedAt: startedAt.current, trap: raw["trap"] ?? "" });
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => { nextErrors[String(issue.path[0])] = issue.message; });
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setBusy(true);
    try {
      await submitMessage({ data: parsed.data });
      form.reset();
      startedAt.current = Date.now();
      setSent(true);
      toast.success("Thank you — we have received your message.");
    } catch {
      toast.error("Sorry, your message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) return (
    <div role="status" className="rounded-2xl border bg-soft p-8 text-center">
      <h3 className="text-xl font-bold text-navy">Thank you!</h3>
      <p className="mt-2 text-muted-foreground">Your message has been received. A member of our team will get back to you.</p>
      <Button variant="outline" className="mt-5" onClick={() => { startedAt.current = Date.now(); setSent(false); }}>Send another</Button>
    </div>
  );

  const field = (name: string, label: string, element: React.ReactNode) => (
    <div className="space-y-1.5">
      <Label htmlFor={`${kind}-${name}`}>{label}</Label>
      {element}
      {errors[name] && <p className="text-sm text-destructive" role="alert">{errors[name]}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <div className="absolute left-[-10000px] top-auto size-px overflow-hidden" aria-hidden="true">
        <label htmlFor={`${kind}-trap`}>Leave this field empty</label>
        <input id={`${kind}-trap`} name="trap" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("name", "Full name", <Input id={`${kind}-name`} name="name" autoComplete="name" required maxLength={120} />)}
        {field("email", "Email", <Input id={`${kind}-email`} name="email" type="email" autoComplete="email" required maxLength={255} />)}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {field("phone", "Phone (optional)", <Input id={`${kind}-phone`} name="phone" type="tel" autoComplete="tel" maxLength={40} />)}
        {field("subject", "Subject (optional)", <Input id={`${kind}-subject`} name="subject" maxLength={200} />)}
      </div>
      {field("message", messageLabel, <Textarea id={`${kind}-message`} name="message" rows={6} required maxLength={4000} />)}
      <Button type="submit" variant="emerald" size="lg" disabled={busy} className="justify-self-start">{busy ? "Sending…" : cta}</Button>
    </form>
  );
}
