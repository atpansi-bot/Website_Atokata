import { useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Code2, Copy, ShieldCheck } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { getProject, localizeProject } from "@/data/projects";
import { createProjectJsonLd, pageHead } from "@/lib/seo";
import { formatDate } from "@/lib/utils";
import { useI18n } from "@/lib/i18n";
import { getNextBotforgeTab } from "@/lib/botforge/tab-navigation";

const rawProject = getProject("botforge")!;

export const Route = createFileRoute("/botforge")({
  head: () => ({
    ...pageHead({
      title: "Botforge Â· Discord tools",
      description:
        "A small set of browser-based Discord utilities for message embeds and permission planning.",
      path: "/botforge",
      type: "website",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          createProjectJsonLd({
            ...rawProject,
            description: rawProject.descriptionEn,
          }),
        ),
      },
    ],
  }),
  component: BotforgeSite,
});

function BotforgeSite() {
  const { lang } = useI18n();
  const project = localizeProject(rawProject, lang);
  const isId = lang === "id";

  return (
    <SiteShell variant="botforge">
      <div className="bf-site">
        <div className="bf-masthead">
          <span>BOTFORGE <i aria¶»§q«^