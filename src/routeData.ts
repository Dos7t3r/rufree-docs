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
  const t = en ? TEXT.en : TEXT.zh;
  const onDevPage = isDevHref(context.url.pathname);
  const sidebar = route.sidebar as unknown as Entry[];
  const devGroup = sidebar.find(isDevGroup);
  if (!devGroup) return;

  const link = (label: string, href: string): Entry => ({ type: "link", label, href, isCurrent: false, badge: undefined, attrs: {} });
  const guideHome = en ? "/en/" : "/";
  const devHome = en ? "/en/developers/" : "/developers/";

  route.sidebar = (onDevPage
    ? [link(`← ${t.toGuide}`, guideHome), { ...devGroup, label: t.dev, collapsed: false }]
    : [...sidebar.filter((e) => e !== devGroup), link(`${t.toDev} →`, devHome)]) as unknown as typeof route.sidebar;

  // Previous/next must stay inside the book being read.
  const { prev, next } = route.pagination;
  route.pagination = {
    prev: prev && isDevHref(prev.href) === onDevPage ? prev : undefined,
    next: next && isDevHref(next.href) === onDevPage ? next : undefined,
  };
});
