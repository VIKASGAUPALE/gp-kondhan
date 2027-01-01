import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { seoPages } from "./src/data/seoPages.js";

function routeMetadataPlugin(siteUrl) {
  const escapeAttribute = (value) => value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  const setMeta = (html, attribute, name, content) => {
    const tag = `<meta ${attribute}="${name}" content="${escapeAttribute(content)}" data-rh="true" />`;
    const pattern = new RegExp(`<meta\\s+${attribute}="${name}"[^>]*>`);
    return pattern.test(html)
      ? html.replace(pattern, tag)
      : html.replace("</head>", `  ${tag}\n  </head>`);
  };

  return {
    name: "route-seo-metadata",
    closeBundle() {
      const outputDirectory = resolve("dist");
      const template = readFileSync(resolve(outputDirectory, "index.html"), "utf8");

      for (const page of seoPages) {
        const canonical = `${siteUrl}${page.path === "/" ? "/" : page.path}`;
        let html = template.replace(/<title(?:\s[^>]*)?>[\s\S]*?<\/title>/, `<title data-rh="true">${escapeAttribute(page.title)}</title>`);
        html = html.replace(
          /<link rel="canonical" href="[^"]*"[^>]*\/>/,
          `<link rel="canonical" href="${canonical}" data-rh="true" />`
        );
        html = setMeta(html, "name", "description", page.description);
        html = setMeta(html, "name", "robots", page.indexable ? "index, follow, max-image-preview:large" : "noindex, follow");
        html = setMeta(html, "property", "og:title", page.title);
        html = setMeta(html, "property", "og:description", page.englishDescription);
        html = setMeta(html, "property", "og:url", canonical);
        html = setMeta(html, "property", "og:image", `${siteUrl}/images/slider/panchayat-signboard.jpg`);
        html = setMeta(html, "property", "og:image:alt", "ग्रुप ग्रामपंचायत कोंढाण");
        html = setMeta(html, "name", "twitter:title", page.englishTitle);
        html = setMeta(html, "name", "twitter:description", page.englishDescription);
        html = setMeta(html, "name", "twitter:image", `${siteUrl}/images/slider/panchayat-signboard.jpg`);

        if (page.path !== "/") {
          const routeDirectory = resolve(outputDirectory, `.${page.path}`);
          const routeHtmlPath = resolve(routeDirectory, "index.html");
          mkdirSync(dirname(routeHtmlPath), { recursive: true });
          writeFileSync(routeHtmlPath, html);
        }
      }
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const siteUrl = (env.VITE_SITE_URL || "https://gp-kondhan.vercel.app").replace(/\/$/, "");

  return {
    plugins: [react(), routeMetadataPlugin(siteUrl)],
    server: {
      hmr: {
        overlay: true
      }
    }
  };
});
