// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import sitemap from "@astrojs/sitemap";
import { copyFile } from "node:fs/promises";

// Starlight adds a sitemap only when none is configured, and @astrojs/sitemap always
// writes sitemap-index.xml. Crawlers request /sitemap.xml, so copy the index there.
// This hook is listed after sitemap() so it runs once the index exists.
const sitemapAtRoot = {
  name: "sitemap-at-root",
  hooks: {
    "astro:build:done": async (/** @type {{ dir: URL }} */ { dir }) => {
      await copyFile(new URL("sitemap-index.xml", dir), new URL("sitemap.xml", dir));
    },
  },
};

// docs.rufree.app — RUFREE 使用手册 / RUFREE user guide
export default defineConfig({
  site: "https://docs.rufree.app",
  integrations: [
    // Same i18n mapping Starlight would generate, so the sitemap lists both languages.
    sitemap({
      i18n: {
        defaultLocale: "root",
        locales: { root: "zh-CN", en: "en" },
      },
    }),
    starlight({
      title: { "zh-CN": "RUFREE 使用手册", en: "RUFREE Docs" },
      defaultLocale: "root",
      locales: {
        root: { label: "简体中文", lang: "zh-CN" },
        en: { label: "English", lang: "en" },
      },
      favicon: "/favicon.ico",
      logo: { light: "./src/assets/logo-light.png", dark: "./src/assets/logo-dark.png", alt: "RUFREE" },
      expressiveCode: { styleOverrides: { borderRadius: "14px" } },
      lastUpdated: true,
      // Our own 404 content lives in src/content/docs/404.md and en/404.md.
      disable404Route: true,
      head: [
        // Opt in before the external stylesheet loads, including on a cold navigation.
        { tag: "style", content: "@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }" },
        { tag: "script", attrs: { type: "module", src: "/lightbox.js" } },
      ],
      routeMiddleware: "./src/routeData.ts",
      customCss: ["./src/styles/custom.css"],
      editLink: { baseUrl: "https://github.com/Dos7t3r/rufree-docs/edit/main/" },
      sidebar: [
        {
          label: "开始使用",
          translations: { en: "Getting started" },
          items: [
            { slug: "start/what-is-rufree", label: "RUFREE 是什么", translations: { en: "What is RUFREE" } },
            { slug: "start/school-import", label: "一键从学校导入", translations: { en: "Import from your school" }, badge: { text: "Beta", variant: "note" } },
            { slug: "start/accounts", label: "账号与登录", translations: { en: "Accounts and sign-in" } },
            { slug: "start/clients", label: "各平台客户端", translations: { en: "Apps and clients" } },
            { slug: "start/notifications", label: "通知", translations: { en: "Notifications" } },
            { slug: "start/today", label: "今天、任务与重要日期", translations: { en: "Today, tasks and dates" } },
          ],
        },
        {
          label: "Android App",
          translations: { en: "Android app" },
          items: [
            { slug: "android/start", label: "上手：五个标签页", translations: { en: "Getting around" } },
            { slug: "android/schedule", label: "课表与日程", translations: { en: "Schedule and events" } },
            { slug: "android/more", label: "更多功能与设置", translations: { en: "More features and settings" } },
          ],
        },
        {
          label: "课表",
          translations: { en: "Your timetable" },
          items: [
            { slug: "timetable/import", label: "导入课表", translations: { en: "Importing your timetable" } },
            { slug: "timetable/versions", label: "版本与学期", translations: { en: "Versions and terms" } },
            { slug: "timetable/events", label: "事件与分类", translations: { en: "Events and categories" } },
          ],
        },
        {
          label: "选课规划",
          translations: { en: "Course planning" },
          items: [
            { slug: "planning/search", label: "查课与课程关系图", translations: { en: "Course search and connections" } },
            { slug: "planning/plan", label: "专业与我的计划", translations: { en: "Programs and My plan" } },
            { slug: "planning/import", label: "导入修过的课", translations: { en: "Import taken courses" } },
            { slug: "planning/privacy", label: "选课数据与隐私", translations: { en: "Planning data and privacy" } },
          ],
        },
        {
          label: "课程通知与考试",
          translations: { en: "Course feeds and exams" },
          items: [
            { slug: "feeds/subscribe", label: "订阅课程通知", translations: { en: "Subscribing to a course feed" } },
            { slug: "feeds/exams", label: "考试时间与考场", translations: { en: "Exam times and rooms" } },
            { slug: "feeds/sharing", label: "与同学共享通知", translations: { en: "Sharing feeds with classmates" } },
          ],
        },
        {
          label: "Assistant 与资料",
          translations: { en: "Assistant and materials" },
          items: [
            { slug: "assistant/syllabus", label: "上传 syllabus", translations: { en: "Uploading a syllabus" } },
            { slug: "assistant/review", label: "审核草稿", translations: { en: "Reviewing drafts" } },
            { slug: "assistant/connections", label: "连接 ChatGPT 或 Claude", translations: { en: "Connect ChatGPT or Claude" } },
            { slug: "assistant/materials", label: "课程资料库", translations: { en: "Course materials" } },
            { slug: "assistant/chat", label: "站内助手", translations: { en: "Assistant" } },
          ],
        },
        {
          label: "课程与自习",
          translations: { en: "Courses and study" },
          items: [
            { slug: "courses/course-page", label: "课程主页与考试日历", translations: { en: "Course pages and exam calendar" } },
            { slug: "study/rooms", label: "自习室", translations: { en: "Study rooms" } },
            { slug: "study/library", label: "图书馆空位", translations: { en: "Library spaces" } },
          ],
        },
        {
          label: "好友与群组",
          translations: { en: "Friends and groups" },
          items: [
            { slug: "social/friends", label: "添加好友", translations: { en: "Adding friends" } },
            { slug: "social/groups", label: "群组与共同空闲", translations: { en: "Groups and shared free time" } },
            { slug: "social/calendar-links", label: "日历订阅链接", translations: { en: "Calendar subscription links" } },
            { slug: "social/messages", label: "聊天", translations: { en: "Messages" } },
            { slug: "social/meetups", label: "约人", translations: { en: "Meetups" } },
            { slug: "social/recap", label: "学期回顾与勋章", translations: { en: "Recap and badges" } },
          ],
        },
        {
          label: "隐私",
          translations: { en: "Privacy" },
          items: [
            { slug: "privacy/visibility", label: "可见性设置", translations: { en: "Visibility settings" } },
            { slug: "privacy/data", label: "数据与删除", translations: { en: "Your data" } },
          ],
        },
        {
          label: "学校连接：公开与验证",
          translations: { en: "School connect: open and verifiable" },
          items: [
            { slug: "verify", label: "自己验证它做了什么", translations: { en: "Check it yourself" } },
            { slug: "verify/how-it-works", label: "原理解析", translations: { en: "How it works" } },
            { slug: "verify/source", label: "源代码与版本", translations: { en: "Source code and versions" } },
          ],
        },
        {
          label: "开发者",
          translations: { en: "Developers" },
          items: [
            { slug: "developers", label: "用 RUFREE 登录：概览", translations: { en: "Sign in with RUFREE" } },
            { slug: "developers/sign-in", label: "登录与令牌", translations: { en: "Sign-in and tokens" } },
            { slug: "developers/api", label: "权限与数据接口", translations: { en: "Scopes and data API" } },
          ],
        },
      ],
    }),
    sitemapAtRoot,
  ],
});
