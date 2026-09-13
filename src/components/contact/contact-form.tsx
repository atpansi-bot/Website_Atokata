import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactCategories, contactProjects, parseContact } from "@/lib/contact/schema";
import { submitContact } from "@/lib/functions";

export function ContactForm() {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const form = new FormData(event.currentTarget);
    const payload = {
      name: String(form.get("name") ?? ""),
      contact: String(form.get("contact") ?? ""),
      subject: String(form.get("subject") ?? ""),
      category: String(form.get("category") ?? "umum"),
      project: String(form.get("project") ?? ""),
      message: String(form.get("message") ?? ""),
      company: String(form.get("company") ?? ""),
    };
    const local = parseContact(payload);
    if (!local.success) {
      const fields: Record<string, string> = {};
      for (const issue of local.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string" && !fields[key]) fields[key] = issue.message;
      }
      setFieldErrors(fields);
      setResult({ ok: false, message: "Periksa isian formulir." });
      return;
    }
    setFieldErrors({});
    setPending(true);
    try {
      const response = await submitContact({ data: payload });
      if (response.ok) {
        setResult({
          ok: true,
          message: "Pesan diterima. Terima kasih — saya akan membacanya jika tujuan pengiriman aktif.",
        });
        event.currentTarget.reset();
      } else {
        setFieldErrors(response.fields ?? {});
        setResult({ ok: false, message: response.error });
      }
    } catch {
      setResult({ ok: false, message: "Pengiriman gagal. Coba lagi beberapa saat." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-xl gap-4" noValidate>
      <div className="grid gap-2">
        <Label htmlFor="name">Nama</Label>
        <Input id="name" name="name" autoComplete="name" required />
        {fieldErrors.name ? <p className="text-sm text-destructive">{fieldErrors.name}</p> : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="contact">Cara dihubungi</Label>
        <Input
          id="contact"
          name="contact"
          placeholder="Email, Discord, atau tautan profil"
          required
        />
        {fieldErrors.contact ? (
          <p className="text-sm text-destructive">{fieldErrors.contact}</p>
        ) : null}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="subject">Subjek</Label>
        <Input id="subject" name="subject" required />
        {fieldErrors.subject ? (
          <p className="text-sm text-destructive">{fieldErrors.subject}</p>
        ) : null}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="category">Kategori</Label>
          <select
            id="category"
            name="category"
            className="h-11 rounded-md bg-secondary px-3 text-sm shadow-[var(--shadow-border)]"
            defaultValue="umum"
          >
            {contactCategories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="project">Proyek (opsional)</Label>
          <select
            id="project"
            name="project"
            className="h-11 rounded-md bg-secondary px-3 text-sm shadow-[var(--shadow-border)]"
            defaultValue=""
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
        <Label htmlFor="message">Pesan</Label>
        <Textarea id="message" name="message" required />
        {fieldErrors.message ? (
          <p className="text-sm text-destructive">{fieldErrors.message}</p>
        ) : null}
      </div>
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <Label htmlFor="company">Perusahaan</Label>
        <Input id="company" name="company" tabIndex={-1} autoComplete="off" />
      </div>
      {result ? (
        <p className={result.ok ? "text-sm text-ok" : "text-sm text-destructive"} role="status">
          {result.message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Mengirim…" : "Kirim pesan"}
      </Button>
    </form>
  );
}
