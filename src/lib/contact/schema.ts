import { z } from "zod";

export const contactCategories = [
  { id: "umum", label: "Umum" },
  { id: "proyek", label: "Proyek" },
  { id: "teknis", label: "Bantuan teknis" },
  { id: "privasi", label: "Privasi" },
  { id: "lainnya", label: "Lainnya" },
] as const;

export const contactProjects = [
  { id: "", label: "Tidak terkait proyek tertentu" },
  { id: "walkthruism", label: "Walkthruism" },
  { id: "botforge", label: "Botforge" },
  { id: "website", label: "Situs Atokata" },
] as const;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama terlalu pendek.").max(80, "Nama terlalu panjang."),
  contact: z
    .string()
    .trim()
    .min(3, "Isi email, nama pengguna, atau cara dihubungi.")
    .max(120, "Identitas kontak terlalu panjang."),
  subject: z.string().trim().min(3, "Subjek terlalu pendek.").max(120, "Subjek terlalu panjang."),
  category: z.enum(["umum", "proyek", "teknis", "privasi", "lainnya"]),
  project: z.enum(["", "walkthruism", "botforge", "website"]).optional(),
  message: z
    .string()
    .trim()
    .min(12, "Pesan terlalu pendek.")
    .max(4000, "Pesan terlalu panjang."),
  company: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;

export function parseContact(input: unknown) {
  return contactSchema.safeParse(input);
}
