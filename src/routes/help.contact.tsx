import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/contact/contact-form";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/contact")({
  head: () =>
    pageHead({
      title: "Kontak",
      description: "Kirim pesan ke dukungan Atokata. Alamat email pribadi tidak dipublikasikan.",
      path: "/help/contact",
    }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Hub Atokata", href: "https://atokata.my.id" },
          { label: "Bantuan", to: "/help" },
          { label: "Kontak" },
        ]}
      />
      <PageHeader
        eyebrow="Kontak"
        title="Kirim pesan"
        description="Formulir diproses di server. Ada validasi, honeypot, dan pembatasan laju. Alamat pribadi tidak ditampilkan."
      />
      <ContactForm />
    </>
  );
}
