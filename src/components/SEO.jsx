import { Helmet } from "react-helmet-async";
import { siteData } from "../data/siteData";
import { seoPagesByPath } from "../data/seoPages";

function normalizePath(path = "") {
  if (!path || path === "/") return "/";
  return `/${path.replace(/^\/+|\/+$/g, "")}`;
}

export default function SEO({ title, description, path = "/" }) {
  const siteUrl = (import.meta.env.VITE_SITE_URL || siteData.domain).replace(/\/$/, "");
  const normalizedPath = normalizePath(path);
  const canonical = `${siteUrl}${normalizedPath}`;
  const page = seoPagesByPath[normalizedPath];
  const pageTitle = page?.title || title;
  const desc = page?.description || description || `${pageTitle} — ${siteData.nameMr}, ${siteData.talukaMr}, ${siteData.districtMr}.`;
  const englishTitle = page?.englishTitle || pageTitle;
  const englishDescription = page?.englishDescription || desc;
  const noIndex = page ? !page.indexable : false;

  const graph = [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: `${siteUrl}/`,
      name: siteData.nameMr,
      alternateName: siteData.nameEn,
      inLanguage: "mr-IN",
    },
    {
      "@type": "WebPage",
      "@id": `${canonical}#webpage`,
      url: canonical,
      name: pageTitle,
      description: desc,
      inLanguage: "mr-IN",
      isPartOf: { "@id": `${siteUrl}/#website` }
    }
  ];

  graph.push({
    "@type": "BreadcrumbList",
    "@id": `${canonical}#breadcrumb`,
    itemListElement: normalizedPath === "/"
      ? [{ "@type": "ListItem", position: 1, name: siteData.nameMr, item: `${siteUrl}/` }]
      : [
          { "@type": "ListItem", position: 1, name: "मुख्यपृष्ठ", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: pageTitle, item: canonical }
        ]
  });

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": graph
  };

  return (
    <Helmet>
      <html lang="mr" />
      <title>{pageTitle}</title>
      <meta name="description" content={desc} />
      <meta name="robots" content={noIndex ? "noindex, follow" : "index, follow, max-image-preview:large"} />
      <link rel="canonical" href={canonical} />

      <meta property="og:locale" content="mr_IN" />
      <meta property="og:locale:alternate" content="en_IN" />
      <meta property="og:site_name" content={siteData.nameMr} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={englishDescription} />
      <meta property="og:url" content={canonical} />
      <meta property="og:image" content={`${siteUrl}/images/slider/panchayat-signboard.jpg`} />
      <meta property="og:image:alt" content={siteData.nameMr} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={englishTitle} />
      <meta name="twitter:description" content={englishDescription} />
      <meta name="twitter:image" content={`${siteUrl}/images/slider/panchayat-signboard.jpg`} />

      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  );
}
