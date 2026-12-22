import { AuthProvider } from "@/lib/auth/provider";
import { AppErrorComponent, NotFoundComponent } from "@/lib/error-component";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { RouteProgressBar } from "@/components/layout/route-progress-bar";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { useI18n } from "@/lib/i18n";

const APP_NAME = "Atokata";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: APP_NAME },
      {
        name: "description",
        content:
          "Personal archive for compact web tools, community projects, game notes, drawings, and field notes by Atokata.",
      },
      { property: "og:site_name", content: APP_NAME },
      { property: "og:locale", content: "en_US" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://atokata.my.id" },
      { property: "og:title", content: APP_NAME },
      {
        property: "og:description",
        content:
          "Personal site of Atokata: projects, field notes, visual gallery, game rankings, and direct documentation.",
      },
      { property: "og:image", content: "/og.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: APP_NAME },
      {
        name: "twitter:description",
        content:
          "Personal site of Atokata: projects, field notes, visual gallery, game rankings, and direct documentation.",
      },
      { name: "twitter:image", content: "/og.jpg" },
      { name: "theme-color", content: "#111110" },
      { name: "application-name", content: APP_NAME },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", type: "image/png", href: "/images/atokata-favicon.png", sizes: "96x96" },
      { rel: "stylesheet", href: appCss },
      { rel: "apple-touch-icon", href: "/images/atokata-favicon.png" },
    ],
    scripts: [
      {
        children: `(function(){try{var r=document.documentElement;var s=localStorage.getItem("theme");var d=s==="light"?false:s==="system"?window.matchMedia("(prefers-color-scheme: dark)").matches:true;if(d){r.classList.add("dark");r.setAttribute("data-theme","dark");r.style.colorScheme="dark";}else{r.classList.remove("dark");r.setAttribute("data-theme","light");r.style.colorScheme="light";}}catch(e){}})();`,
      },
    ],
  }),
  errorComponent: AppErrorComponent,
  notFoundComponent: NotFoundComponent,
  component: RootDocument,
});

function RootDocument() {
  const { lang } = useI18n();
  return (
    <html lang={lang} className="antialiased" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body className="bg-background text-foreground">
        <RouteProgressBar />
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  );
}
