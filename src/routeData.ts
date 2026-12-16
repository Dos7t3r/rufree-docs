import { defineRouteMiddleware } from "@astrojs/starlight/route-data";

/**
 * The developer guide is a separate book from the user manual: on a developer page the sidebar shows
 * only the developer pages, on every other page it hides them, and each side keeps one link to the other.
 * Pages are told apart by URL (/developers/… and /en/developers/…), not by label, so renaming a group
 * cannot break the split.
 */
type Entry = { type: "link"; href: string; [k: string]: unknown } | { type: "group"; entries: Entry[]; [k: string]: unknown };

const isDevHref = (href: string) => /^\/(en\/)?developers\//.test(href);
const links = (entries: Entry[]): string[] =>
  entries.flatMap((e) => (e.type === "link" ? [e.href] : links(e.entries)));
const isDevGroup = (e: Entry) => e.type === "group" && links(e.entries).length > 0 && links(e.entries).every(isDevHref);

const TEXT = {
  zh: { toDev: "开发者文档", toGuide: "返回使用手册", dev: "开发者" },
  en: { toDev: "Developer guide", toGuide: "Back to the user guide", dev: "Developers" },
};

export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute;
  const en = route.locale === "en";
  const guideHome = en ? "/en/" : "/";
  route.siteTitleHref = guideHome;
  if (route.id === "404" || route.id === "en/404") {
    // Cloudflare also exposes the localized error document as a standalone HTML page.
    route.head = route.head.filter(({ tag, attrs }) =>
      !(tag === "link" && (attrs?.rel === "canonical" || attrs?.rel === "alternate")) &&
      !(tag === "meta" && attrs?.property === "og:url")
    );
  } else if (context.site) {
    const home = context.url.pathname === guideHome;
    const image = home ? `/hero/${en ? "en" : "zh"}/1.webp` : "/icon-192.png";
    route.head.push({ tag: "meta", attrs: { property: "og:image", content: new URL(image, context.site).href } });
    if (!home) {
      const card = route.head.find(({ tag, attrs }) => tag === "meta" && attrs?.name === "twitter:card");
      if (card?.attrs) card.attrs.content = "summary";
    }
  }
  const t = en ? TEXT.en : TEXT.zh;
  const onDevPage = isDevHref(context.url.pathname);
  const sidebar = route.sidebar as unknown as Entry[];
  const devGroup = sidebar.find(isDevGroup);
  if (!devGroup) return;

  const link = (label: string, href: string): (typeof route.sidebar)[number] => ({ type: "link", label, href, isCurrent: false, badge: undefined, attrs: {} });
  const devHome = en ? "/en/developers/" : "/developers/";

  route.sidebar = (onDevPage
    ? [link(`← ${t.toGuide}`, guideHome), { ...devGroup, label: t.dev, collapsed: false }]
    : [...sidebar.filter((e) => e !== devGroup), link(`${t.toDev} →`, devHome)]) as unknown as typeof route.sidebar;

  // The splash pages have their own links. Keep external destinations out of pagination.
  if (route.hasSidebar) {
    const site = en ? "https://rufree.app/" : "https://rufree.app/zh";
    const features = en ? "https://rufree.app/features" : "https://rufree.app/zh/features";
    route.sidebar.push(
      link(en ? "RUFREE website ↗" : "RUFREE 官网 ↗", site),
      link(en ? "Explore features ↗" : "功能介绍 ↗", features),
    );
  }

  // Previous/next must stay inside the book being read.
  const { prev, next } = route.pagination;
  route.pagination = {
    prev: prev && isDevHref(prev.href) === onDevPage ? prev : undefined,
    next: next && isDevHref(next.href) === onDevPage ? next : undefined,
  };
});
