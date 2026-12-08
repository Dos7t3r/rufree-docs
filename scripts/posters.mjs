// Home page posters: node scripts/posters.mjs
// Renders public/hero/{zh,en}/N.webp from the screenshots in src/assets.
import { chromium } from "playwright";
import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";

const data = async (path, mime) => `data:${mime};base64,${(await readFile(new URL("../" + path, import.meta.url))).toString("base64")}`;
const logo = await data("src/assets/logo-light.png", "image/png");
const display = await data("public/fonts/unbounded-latin.woff2", "font/woff2");

const SLIDES = [
  { shot: "social-friends-02", theme: "night",
    zh: ["有空吗？<br>一眼就知道。", "把课表和同学叠在同一周里。", ["课表", "好友", "共同空闲"], "课表"],
    en: ["Are you free?<br>See it at a glance.", "Your week and your friends', layered.", ["Timetable", "Friends", "Free time"], "TIMETABLE"] },
  { shot: "courses-exams-01", theme: "lilac",
    zh: ["考试日期，<br>排成一条线。", "时间、考场、还剩几天。", ["倒计时", "考场", "来源可查"], "考试"],
    en: ["Every exam,<br>on one timeline.", "Time, room, and days to go.", ["Countdown", "Rooms", "Sources"], "EXAMS"] },
  { shot: "social-messages-01", theme: "mint",
    zh: ["聊着聊着，<br>就约上了。", "消息里直接看对方什么时候有空。", ["私聊", "群聊", "约时间"], "消息"],
    en: ["Chat, then<br>just meet up.", "See when they're free, inside the chat.", ["Direct", "Groups", "Meetups"], "MESSAGES"] },
  { shot: "study-rooms-01", theme: "sand",
    zh: ["一个人学，<br>也像一起学。", "进自习室，和大家一起专注。", ["自习室", "专注计时", "每日目标"], "自习"],
    en: ["Study alone,<br>together.", "Join a room and focus with others.", ["Rooms", "Focus timer", "Daily goal"], "STUDY"] },
];

const page = (s, i, lang, shot) => {
  const [title, sub, chips, tag] = s[lang];
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Unbounded;src:url(${display})}
*{margin:0;padding:0;box-sizing:border-box}
body{width:720px;height:540px;overflow:hidden;position:relative;font-family:-apple-system,"PingFang SC",sans-serif;-webkit-font-smoothing:antialiased}
.night{background:radial-gradient(520px 360px at 100% 0,#24408c,transparent 70%),#12255c;color:#fff;--sub:#b9c8f2;--chip:rgba(255,255,255,.10);--rim:rgba(255,255,255,.18)}
.lilac{background:linear-gradient(150deg,#f6f4ff,#e6ecff);--accent:#6a5cf0}
.mint{background:linear-gradient(150deg,#f3fbf8,#d9f1ea);--accent:#1f9a78}
.sand{background:linear-gradient(150deg,#fffaf0,#ffead2);--accent:#c97d0c}
.lilac,.mint,.sand{color:#0d1b3d;--sub:#46546f;--chip:#fff;--rim:rgba(13,27,61,.07)}
header{position:absolute;top:30px;left:40px;right:40px;display:flex;align-items:center;gap:9px}
header img{width:28px;height:28px}
.night header img{background:#fff;border-radius:8px;padding:2px}
header b{font:600 15px Unbounded}
header span{margin-left:auto;font-size:12px;font-weight:600;letter-spacing:.12em;color:var(--accent,var(--sub))}
h1{position:absolute;top:84px;left:40px;font-size:42px;line-height:1.18;font-weight:700;letter-spacing:-.01em}
.side{position:absolute;top:92px;right:40px;width:${lang === "en" ? 250 : 270}px;text-align:right}
p{font-size:17px;line-height:1.5;color:var(--sub);margin-bottom:14px}
.chips{display:flex;gap:7px;justify-content:flex-end;flex-wrap:wrap}
.chips i{font-style:normal;font-size:13px;padding:6px 12px;border-radius:99px;background:var(--chip);border:1px solid var(--rim)}
.frame{position:absolute;left:40px;right:40px;top:${lang === "en" ? 238 : 222}px;height:350px;border-radius:20px;border:6px solid #16254d;background:#f6f9fe;overflow:hidden;box-shadow:0 36px 60px -24px rgba(13,27,61,.55)}
.night .frame{border-color:#dbe6ff}
.frame img{display:block;width:100%}
</style><body class="${s.theme}">
<header><img src="${logo}"><b>RUFREE</b><span>${tag}</span></header>
<h1>${title}</h1>
<div class="side"><p>${sub}</p><div class="chips">${chips.map((c) => `<i>${c}</i>`).join("")}</div></div>
<div class="frame"><img src="${shot}"></div>`;
};

const browser = await chromium.launch({ channel: "chrome" });
const tab = await browser.newPage({ viewport: { width: 720, height: 540 }, deviceScaleFactor: 2 });
for (const lang of ["zh", "en"]) {
  await mkdir(new URL(`../public/hero/${lang}`, import.meta.url), { recursive: true });
  for (const [i, s] of SLIDES.entries()) {
    const shot = await data(`src/assets/${lang === "en" ? "en/" : ""}${s.shot}.png`, "image/png");
    await tab.setContent(page(s, i, lang, shot), { waitUntil: "load" });
    await tab.evaluate(() => document.fonts.ready);
    await sharp(await tab.screenshot()).webp({ quality: 86 }).toFile(new URL(`../public/hero/${lang}/${i + 1}.webp`, import.meta.url).pathname);
  }
}
await browser.close();
