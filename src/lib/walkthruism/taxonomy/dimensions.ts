import type { TaxonomyDimensionId } from "./schema";

export type DimensionMeta = {
  id: TaxonomyDimensionId;
  name: string;
  description: string;
  hierarchical: boolean;
  /** Source file under src/data/walkthruism/taxonomy/ */
  file: string;
};

export const TAXONOMY_DIMENSIONS: readonly DimensionMeta[] = [
  {
    id: "genre",
    name: "Genre",
    description: "Kategori utama gameplay yang dapat diperluas tanpa mengubah schema game.",
    hierarchical: false,
    file: "genres.json",
  },
  {
    id: "subgenre",
    name: "Subgenre",
    description: "Spesialisasi di bawah genre (parentId → genre.id).",
    hierarchical: true,
    file: "subgenres.json",
  },
  {
    id: "tags",
    name: "Tags",
    description: "Label bebas untuk tema, tone, atau atribut silang genre.",
    hierarchical: false,
    file: "tags.json",
  },
  {
    id: "features",
    name: "Features",
    description: "Fitur sistemik (co-op, crafting, base building, dll.).",
    hierarchical: false,
    file: "features.json",
  },
  {
    id: "platforms",
    name: "Platforms",
    description: "Perangkat dan toko distribusi; family di meta.",
    hierarchical: false,
    file: "platforms.json",
  },
  {
    id: "business-model",
    name: "Business Model",
    description: "Model monetiisasi dan akses.",
    hierarchical: false,
    file: "business-models.json",
  },
  {
    id: "perspective",
    name: "Perspective",
    description: "Sudut pandang pemain (1P, 3P, top-down, dll.).",
    hierarchical: false,
    file: "perspective.json",
  },
  {
    id: "camera",
    name: "Camera",
    description: "Perilaku kamera (fixed, free, cinematic).",
    hierarchical: false,
    file: "camera.json",
  },
  {
    id: "input",
    name: "Input",
    description: "Perangkat dan skema kontrol.",
    hierarchical: false,
    file: "input.json",
  },
  {
    id: "mode",
    name: "Mode",
    description: "Mode bermain (single, multi, async, dll.).",
    hierarchical: false,
    file: "modes.json",
  },
  {
    id: "audience",
    name: "Audience",
    description: "Target audiens dan rating band umum.",
    hierarchical: false,
    file: "audience.json",
  },
  {
    id: "content",
    name: "Content",
    description: "Deskriptor konten (kekerasan, bahasa, dll.) — bukan konten seksual eksplisit.",
    hierarchical: false,
    file: "content-descriptors.json",
  },
  {
    id: "technology",
    name: "Technology",
    description: "Teknologi rendering/jaringan yang relevan bila dicatat.",
    hierarchical: false,
    file: "technology.json",
  },
  {
    id: "engine",
    name: "Engine",
    description: "Mesin game yang diketahui; daftar dapat diperluas per rilis.",
    hierarchical: false,
    file: "engines.json",
  },
  {
    id: "release-status",
    name: "Release Status",
    description: "Status siklus hidup rilis.",
    hierarchical: false,
    file: "release-status.json",
  },
] as const;

export function dimensionMeta(id: TaxonomyDimensionId): DimensionMeta | undefined {
  return TAXONOMY_DIMENSIONS.find((d) => d.id === id);
}
