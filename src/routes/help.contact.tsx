import { createFileRoute } from "@tanstack/react-router";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/contact/contact-form";
import { useI18n } from "@/lib/i18n";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/help/contact")({
  head: () =>
    pageHead({
      title: "Contact",
      description: "Send a message to Atokata support. Private email addresses are never published.",
      path: "/help/contact",
    }),
  component: ContactPage,
});

function ContactPage() {
  const { t } = useI18n();
  return (
    <>
      <Breadcrumbs
        items={[
          { label: t.nav.mainHub, href: "https://atokata.my.id" },
          { label: t.nav.help, to: "/help" },
          { label: t.nav.contact },
        ]}
      />
      <PageHeader
        eyebrow={t.nav.contact}
        title={t.contact.formTitle}
        description={t.contact.disclaimer}
      />
      <ContactForm />
    </>
  );
}
