import { contactCategories, contactProjects } from "@/lib/contact/schema";

export type ContactPrefill = {
  subject?: string;
  message?: string;
  category?: (typeof contactCategories)[number]["id"];
  project?: (typeof contactProjects)[number]["id"];
};

/** Allow only known, bounded fields from internal links to prefill the contact form. */
export function parseContactPrefill(search: Record<string, unknown>): ContactPrefill {
  const subject = typeof search.subject === "string" ? search.subject.slice(0, 120) : undefined;
  const message = typeof search.message === "string" ? search.message.slice(0, 4000) : undefined;
  const category = contactCategories.find((item) => item.id === search.category)?.id;
  const project = contactProjects.find((item) => item.id === search.project)?.id;

  return {
    ...(subject ? { subject } : {}),
    ...(message ? { message } : {}),
    ...(category ? { category } : {}),
    ...(project ? { project } : {}),
  };
}
