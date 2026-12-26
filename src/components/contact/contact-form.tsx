import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { contactCategories, contactProjects, parseContact } from "@/lib/contact/schema";
import { submitContact } from "@/lib/functions";
import { useI18n } from "@/lib/i18n";

type ContactFormPrefill = {
  subject?: string;
  message?: string;
  category?: (typeof contactCategories)[number]["id"];
  project?: (typeof contactProjects)[number]["id"];
};

export function ContactForm({ initialValues }: { initialValues?: ContactFormPrefill }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { t } = useI18n();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const form = new FormData(event.currentTarget);
    const formElement = event.currentTarget;

    const payload = {
      name: String(form.get("name") ?? "").trim(),
      contact: String(form.get("contact") ?? "").trim(),
      subject: String(form.get("subject") ?? "").trim(),
      category: String(form.get("category") ?? "umum"),
      project: String(form.get("project") ?? ""),
      message: String(form.get("message") ?? "").trim(),
      company: String(form.get("company") ?? ""),
    };

    // Client-side Zod validation
    const local = parseContact(payload);
    if (!local.success) {
      const fields: Record<string, string> = {};
      for (const issue of local.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !fields[key]) fields[key] = issue.message;
      }
      setFieldErrors(fields);
      const invalidMsg = "Please check required fields.";
      setResult({ ok: false, message: invalidMsg });
      toast.error("Form incomplete", {
        description: invalidMsg,
      });
      return;
    }

    setFieldErrors({});
    setPending(true);

    try {
      const response = await submitContact({ data: payload });
      if (response.ok) {
        const successMsg = t.contact.successToast;
        setResult({
          ok: true,
          message: successMsg,
        });
        toast.success("Sent!", {
          description: successMsg,
        });
        formElement.reset();
      } else {
        const errMsg = response.error || t.contact.errorToast;
        setFieldErrors(response.fields ?? {});
        setResult({ ok: false, message: errMsg });
        toast.error("Failed to send", {
          description: errMsg,
        });
      }
    } catch {
      const netMsg = t.contact.errorToast;
      setResult({ ok: false, message: netMsg });
      toast.error("Connection Error", {
        description: netMsg,
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-5" noValidate aria-busy={pending}>
      <div className="grid gap-2">
        <Label htmlFor="name" className="font-bold">
          {t.contact.nameLabel} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="name"
          name="name"
          autoComplete="name"
          required
          placeholder="Name"
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "name-error" : undefined}
          className={fieldErrors.name ? "border-destructive focus-visible:ring-destructive" : ""}
        />
        {fieldErrors.name ? <p id="name-error" className="text-xs font-bold text-destructive">{fieldErrors.name}</p> : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="contact" className="font-bold">
          Email / Discord / Telegram <span className="text-destructive">*</span>
        </Label>
        <Input
          id="contact"
          name="contact"
          placeholder="name@example.com / @username"
          required
          aria-invalid={Boolean(fieldErrors.contact)}
          aria-describedby={fieldErrors.contact ? "contact-error" : undefined}
          className={fieldErrors.contact ? "border-destructive focus-visible:ring-destructive" : ""}
        />
        {fieldErrors.contact ? (
          <p id="contact-error" className="text-xs font-bold text-destructive">{fieldErrors.contact}</p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="subject" className="font-bold">
          {t.contact.subjectLabel} <span className="text-destructive">*</span>
        </Label>
        <Input
          id="subject"
          name="subject"
          placeholder="Subject"
          defaultValue={initialValues?.subject}
          required
          aria-invalid={Boolean(fieldErrors.subject)}
          aria-describedby={fieldErrors.subject ? "subject-error" : undefined}
          className={fieldErrors.subject ? "border-destructive focus-visible:ring-destructive" : ""}
        />
        {fieldErrors.subject ? (
          <p id="subject-error" className="text-xs font-bold text-destructive">{fieldErrors.subject}</p>
        ) : null}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="category" className="font-bold">Category</Label>
          <select
            id="category"
            name="category"
            className="h-11 rounded-lg border border-border bg-card px-3 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            defaultValue={initialValues?.category ?? "umum"}
          >
            {contactCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="project" className="font-bold">Project</Label>
          <select
            id="project"
            name="project"
            className="h-11 rounded-lg border border-border bg-card px-3 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            defaultValue={initialValues?.project ?? ""}
          >
            {contactProjects.map((item) => (
              <option key={item.id || "none"} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="message" className="font-bold">
          {t.contact.messageLabel} <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          placeholder="Write your message here..."
          defaultValue={initialValues?.message}
          required
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? "message-error" : undefined}
          className={fieldErrors.message ? "border-destructive focus-visible:ring-destructive" : ""}
        />
        {fieldErrors.message ? (
          <p id="message-error" className="text-xs font-bold text-destructive">{fieldErrors.message}</p>
        ) : null}
      </div>

      {/* Honeypot anti-spam field hidden from real humans */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0 pointer-events-none" aria-hidden="true">
        <Label htmlFor="company">Company</Label>
        <Input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>

      {result ? (
        <div
          role={result.ok ? "status" : "alert"}
          aria-live={result.ok ? "polite" : "assertive"}
          className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-sm ${
            result.ok
              ? "border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-300"
              : "border-destructive/40 bg-red-50/70 dark:bg-red-950/30 text-destructive dark:text-red-300"
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
          ) : null}
          <p className="font-semibold leading-relaxed">{result.message}</p>
        </div>
      ) : null}

      <Button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-bold text-white shadow-xs transition-all hover:bg-primary/90 active:scale-98 disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>{t.contact.sending}</span>
          </>
        ) : (
          <>
            <Send className="size-4" />
            <span>{t.contact.sendButton}</span>
          </>
        )}
      </Button>
    </form>
  );
}
