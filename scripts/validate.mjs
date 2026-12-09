// Kiểm tra schema của toàn bộ dữ liệu câu hỏi/quiz.
// Chạy: node scripts/validate.mjs                  (mọi track + kiểm tra toàn site)
//       node scripts/validate.mjs android          (một track)
//       node scripts/validate.mjs android junior   (một rank của một track)
//       node scripts/validate.mjs junior           (một rank của Flutter)
import { RANKS } from "../data/meta.js";
import { TRACKS, LANGS, COMMON_KEYWORDS, getTrack } from "../data/tracks.js";
import { PREFIX, CROSS_REF, norm } from "./schema.mjs";

const QUESTION_KEYS = new Set(["id", "topic", "q", "a", "code", "lang", "doc", "by", "issue"]);
const QUIZ_KEYS = new Set(["id", "topic", "q", "code", "lang", "options", "answer", "explain", "doc", "by", "issue"]);
const GITHUB_LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
// Bộ câu tủ của chế độ Cấp tốc (data/<track>/cram.js): số câu mỗi rank, số ý chính mỗi câu và độ dài
// (ý chính phải đọc to được trong khoảng 30 giây).
const CRAM_COUNT = [15, 20];
const CRAM_KEYS = [2, 4];
const CRAM_KEY_MAX = 160;
const CRAM_TOTAL_MAX = 400;

const args = process.argv.slice(2);
const onlyTrack = getTrack(args[0]) ? args[0] : RANKS.some((r) => r.id === args[0]) ? "flutter" : null;
const onlyRank = getTrack(args[0]) ? args[1] : args[0];
if (args[0] && !onlyTrack) {
  console.log(`Không có track/rank "${args[0]}". Track: ${TRACKS.map((t) => t.id).join(", ")}`);
  process.exit(1);
}
const errors = [];
const warnings = [];
const seenIds = new Set();

let seenText = new Map();

const isStr = (v) => typeof v === "string" && v.trim().length > 0;

function checkCommon(item, where, keys, prefix, track, kind) {
  for (const k of Object.keys(item)) {
    if (!keys.has(k)) errors.push(`${where}: unknown key "${k}"`);
  }
  if (!isStr(item.id)) errors.push(`${where}: missing id`);
  else {
    if (seenIds.has(item.id)) errors.push(`${where}: duplicate id ${item.id}`);
    seenIds.add(item.id);
    if (!item.id.startsWith(prefix + "-")) errors.push(`${where}: id must start with "${prefix}-"`);
    else if (track.idPrefix && !new RegExp(`^${prefix}-${kind}\\d{2,}$`).test(item.id)) errors.push(`${where}: id must look like "${prefix}-${kind}01"`);
  }
  if (!(item.topic in track.topics)) errors.push(`${where}: invalid topic "${item.topic}" (track ${track.id}: ${Object.keys(track.topics).join(", ")})`);
  if (item.lang !== undefined && !LANGS.includes(item.lang)) errors.push(`${where}: lang must be one of ${LANGS.join(", ")}`);
  if (item.lang !== undefined && item.code === undefined) errors.push(`${where}: lang without code`);
  if (item.lang === track.lang) warnings.push(`${where}: lang "${item.lang}" is the track default, remove it`);
  if (!isStr(item.q)) errors.push(`${where}: missing q`);
  if (item.code !== undefined && !isStr(item.code)) errors.push(`${where}: code must be a non-empty string`);
  if (item.doc !== undefined) {
    let url = null;
    try {
      url = new URL(item.doc);
    } catch (e) {
      /* để báo lỗi bên dưới */
    }
    if (!url || url.protocol !== "https:") errors.push(`${where}: doc must be an https URL`);
  }
  if (item.by !== undefined && !(typeof item.by === "string" && GITHUB_LOGIN.test(item.by))) errors.push(`${where}: by must be a GitHub username`);
  if (item.issue !== undefined && !(Number.isInteger(item.issue) && item.issue > 0)) errors.push(`${where}: issue must be a positive integer`);
  if (item.issue !== undefined && item.by === undefined) errors.push(`${where}: issue requires by`);
  if (isStr(item.q)) {
    const t = norm(item.q);
    if (seenText.has(t)) warnings.push(`${where}: question duplicates ${seenText.get(t)}`);
    seenText.set(t, where);
  }
}

for (const track of TRACKS) {
  if (onlyTrack && onlyTrack !== track.id) continue;
  console.log(`== ${track.name}`);
  // Từ khoá nhận diện chủ đề trong JD (js/jd.js): key phải là topic của track hoặc của COMMON_KEYWORDS.
  for (const [topic, list] of Object.entries(track.keywords || {})) {
    if (!(topic in track.topics) && !(topic in COMMON_KEYWORDS)) errors.push(`data/tracks.js: ${track.id} keywords has unknown topic "${topic}"`);
    if (!Array.isArray(list) || !list.every(isStr)) errors.push(`data/tracks.js: ${track.id} keywords.${topic} must be an array of non-empty strings`);
  }
  for (const topic of Object.keys(track.topics)) {
    if (!(track.keywords && track.keywords[topic] && track.keywords[topic].length)) warnings.push(`data/tracks.js: ${track.id} topic "${topic}" has no JD keywords`);
  }
  // Kỹ năng gợi ý của Ôn theo JD: topic hợp lệ, mỗi term là từ khoá của topic đó (để JD nhắc tới term thì chip được bật),
  // nhãn không trùng, một term chỉ thuộc một kỹ năng.
  const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");
  const skillLabels = new Set();
  const termOwner = new Map();
  for (const [i, s] of (track.skills || []).entries()) {
    const where = `data/tracks.js: ${track.id} skills[${i}]${s && s.label ? ` "${s.label}"` : ""}`;
    if (!isStr(s.label)) errors.push(`${where}: missing label`);
    else if (skillLabels.has(fold(s.label))) errors.push(`${where}: duplicate label`);
    else skillLabels.add(fold(s.label));
    if (!(s.topic in track.topics)) {
      errors.push(`${where}: invalid topic "${s.topic}"`);
      continue;
    }
    if (!Array.isArray(s.terms) || !s.terms.length || !s.terms.every(isStr)) {
      errors.push(`${where}: terms must be a non-empty array of strings`);
      continue;
    }
    const topicWords = new Set((track.keywords[s.topic] || []).map(fold));
    for (const term of s.terms) {
      if (!topicWords.has(fold(term))) errors.push(`${where}: term "${term}" is not in keywords.${s.topic}`);
      const prev = termOwner.get(fold(term));
      if (prev && prev !== s.label) warnings.push(`${where}: term "${term}" also belongs to "${prev}"`);
      termOwner.set(fold(term), s.label);
    }
  }
  if (!(track.skills || []).length) warnings.push(`data/tracks.js: ${track.id} has no JD skills`);
  seenText = new Map();
  const roadmapDays = track.id === "flutter" ? (await import("../data/flutter/roadmap.js")).DAYS : [];
  for (const d of roadmapDays) {
    for (const q of d.questions) {
      seenIds.add(q.id);
      seenText.set(norm(q.q), `roadmap ${q.id}`);
    }
  }
  const rankQuestionIds = {}; // rank -> Set id câu hỏi phỏng vấn (kể cả câu lộ trình gắn rank đó), cho câu tủ bên dưới
  for (const rank of RANKS) {
    if (onlyRank && onlyRank !== rank.id) continue;
    const prefix = (track.idPrefix ? track.idPrefix + "-" : "") + PREFIX[rank.id];
    const dir = `data/${track.id}`;

    const questions = (await import(`../${dir}/questions/${rank.id}.js`)).default;
    rankQuestionIds[rank.id] = new Set([
      ...(Array.isArray(questions) ? questions.map((q) => q && q.id) : []),
      ...roadmapDays.flatMap((d) => d.questions).filter((q) => q.rank === rank.id).map((q) => q.id),
    ]);
    if (!Array.isArray(questions)) {
      errors.push(`${dir}/questions/${rank.id}.js: default export must be an array`);
    } else {
      questions.forEach((item, i) => {
        const where = `${dir}/questions/${rank.id}.js[${i}]${item && item.id ? " " + item.id : ""}`;
        checkCommon(item, where, QUESTION_KEYS, prefix, track, "q");
        if (!isStr(item.a)) errors.push(`${where}: missing a`);
      });
    }

    const quiz = (await import(`../${dir}/quiz/${rank.id}.js`)).default;
    if (!Array.isArray(quiz)) {
      errors.push(`${dir}/quiz/${rank.id}.js: default export must be an array`);
      continue;
    }
    const answerDist = [0, 0, 0, 0];
    let longestIsCorrect = 0;
    quiz.forEach((item, i) => {
      const where = `${dir}/quiz/${rank.id}.js[${i}]${item && item.id ? " " + item.id : ""}`;
      checkCommon(item, where, QUIZ_KEYS, prefix, track, "m");
      if (!Array.isArray(item.options) || item.options.length !== 4 || !item.options.every(isStr)) {
        errors.push(`${where}: options must be 4 non-empty strings`);
        return;
      }
      if (new Set(item.options.map(norm)).size !== 4) errors.push(`${where}: duplicate options`);
      if (!Number.isInteger(item.answer) || item.answer < 0 || item.answer > 3) {
        errors.push(`${where}: answer must be an integer 0-3`);
        return;
      }
      if (!isStr(item.explain)) errors.push(`${where}: missing explain`);
      item.options.forEach((o) => {
        if (CROSS_REF.test(o)) errors.push(`${where}: option references other options (breaks shuffling): "${o}"`);
      });
      answerDist[item.answer]++;
      const lens = item.options.map((o) => o.length);
      if (lens[item.answer] === Math.max(...lens) && lens.filter((l) => l === lens[item.answer]).length === 1) {
        longestIsCorrect++;
      }
    });

    const topicCount = {};
    [...questions, ...quiz].forEach((x) => (topicCount[x.topic] = (topicCount[x.topic] || 0) + 1));
    const roadmapCount = roadmapDays.flatMap((d) => d.questions).filter((q) => q.rank === rank.id).length;
    console.log(
      `${rank.name.padEnd(8)} questions: ${questions.length}${roadmapCount ? ` (+${roadmapCount} từ lộ trình)` : ""} · quiz: ${quiz.length}` +
        ` · answer index dist: ${answerDist.join("/")}` +
        ` · longest option is correct: ${quiz.length ? Math.round((longestIsCorrect / quiz.length) * 100) : 0}%`,
    );
    console.log(`         topics: ${Object.entries(topicCount).map(([k, v]) => `${k}=${v}`).join(", ")}`);
    if (quiz.length >= 10 && longestIsCorrect / quiz.length > 0.4) {
      warnings.push(`${dir}/quiz/${rank.id}.js: correct answer is the longest option in ${longestIsCorrect}/${quiz.length} questions (aim < 40%)`);
    }
    if (quiz.length >= 8 && Math.max(...answerDist) - Math.min(...answerDist) > 2) {
      warnings.push(`${dir}/quiz/${rank.id}.js: answer index distribution ${answerDist.join("/")} is uneven (aim for equal counts)`);
    }
  }
  await checkCram(track, rankQuestionIds);
}

// Câu tủ (chế độ Cấp tốc): mỗi rank 15–20 câu hỏi phỏng vấn của chính rank đó, mỗi câu 2–4 ý chính ngắn.
async function checkCram(track, rankQuestionIds) {
  const file = `data/${track.id}/cram.js`;
  let cram;
  try {
    cram = (await import(`../${file}`)).default;
  } catch (e) {
    errors.push(`${file}: missing or failed to load (${e.message})`);
    return;
  }
  if (!cram || typeof cram !== "object" || Array.isArray(cram)) {
    errors.push(`${file}: default export must be an object { fresher: [...], junior: [...], ... }`);
    return;
  }
  for (const key of Object.keys(cram)) if (!RANKS.some((r) => r.id === key)) errors.push(`${file}: unknown rank "${key}"`);
  const seen = new Set();
  const counts = [];
  for (const rank of RANKS) {
    if (!rankQuestionIds[rank.id]) continue; // rank không được kiểm tra trong lần chạy này
    const list = cram[rank.id];
    if (!Array.isArray(list)) {
      errors.push(`${file}: ${rank.id} must be an array`);
      continue;
    }
    counts.push(`${rank.id}=${list.length}`);
    if (list.length < CRAM_COUNT[0] || list.length > CRAM_COUNT[1]) errors.push(`${file}: ${rank.id} has ${list.length} questions (need ${CRAM_COUNT[0]}–${CRAM_COUNT[1]})`);
    list.forEach((item, i) => {
      const where = `${file}: ${rank.id}[${i}]${item && item.id ? " " + item.id : ""}`;
      if (!item || typeof item !== "object") return errors.push(`${where}: must be an object { id, keys }`);
      for (const k of Object.keys(item)) if (k !== "id" && k !== "keys") errors.push(`${where}: unknown key "${k}"`);
      if (!isStr(item.id)) errors.push(`${where}: missing id`);
      else if (!rankQuestionIds[rank.id].has(item.id)) errors.push(`${where}: not an interview question of rank ${rank.id}`);
      else if (seen.has(item.id)) errors.push(`${where}: duplicate id`);
      else seen.add(item.id);
      const keys = item.keys;
      if (!Array.isArray(keys) || keys.length < CRAM_KEYS[0] || keys.length > CRAM_KEYS[1] || !keys.every(isStr)) {
        return errors.push(`${where}: keys must be ${CRAM_KEYS[0]}–${CRAM_KEYS[1]} non-empty strings`);
      }
      for (const k of keys) {
        if (k.length > CRAM_KEY_MAX) errors.push(`${where}: key longer than ${CRAM_KEY_MAX} chars: "${k.slice(0, 40)}…"`);
        if ((k.match(/`/g) || []).length % 2) errors.push(`${where}: unbalanced backticks in "${k.slice(0, 40)}…"`);
        if (/[.。]$/.test(k.trim()) && !/\.\.\.$|…$/.test(k.trim())) warnings.push(`${where}: key ends with a period: "${k.slice(-30)}"`);
      }
      const total = keys.join(" ").length;
      if (total > CRAM_TOTAL_MAX) warnings.push(`${where}: keys total ${total} chars (aim ≤ ${CRAM_TOTAL_MAX} to say in ~30 s)`);
    });
  }
  if (counts.length) console.log(`Cram     ${counts.join(", ")}`);
}

// ---- Toàn site (bỏ qua khi chỉ kiểm tra một rank) ----
if (!args.length) {
  // Checklist trước giờ G (data/checklist.js): id không trùng (dùng làm key lưu trạng thái), rank / track hợp lệ.
  const { CHECKLIST } = await import("../data/checklist.js");
  const checkIds = new Set();
  const CHECK_KEYS = new Set(["id", "text", "say", "tip", "examples", "ranks"]);
  for (const [gi, g] of CHECKLIST.entries()) {
    const gWhere = `data/checklist.js[${gi}]${g && g.id ? " " + g.id : ""}`;
    if (!isStr(g.id) || !isStr(g.title) || !isStr(g.desc)) errors.push(`${gWhere}: group needs id, title, desc`);
    if (!Array.isArray(g.items) || !g.items.length) {
      errors.push(`${gWhere}: items must be a non-empty array`);
      continue;
    }
    for (const [i, it] of g.items.entries()) {
      const where = `${gWhere}.items[${i}]${it && it.id ? " " + it.id : ""}`;
      for (const k of Object.keys(it)) if (!CHECK_KEYS.has(k)) errors.push(`${where}: unknown key "${k}"`);
      if (!isStr(it.id)) errors.push(`${where}: missing id`);
      else if (checkIds.has(it.id)) errors.push(`${where}: duplicate id`);
      else checkIds.add(it.id);
      if (!isStr(it.text)) errors.push(`${where}: missing text`);
      for (const k of ["say", "tip"]) if (it[k] !== undefined && !isStr(it[k])) errors.push(`${where}: ${k} must be a non-empty string`);
      if (it.ranks !== undefined && !(Array.isArray(it.ranks) && it.ranks.length && it.ranks.every((r) => RANKS.some((x) => x.id === r)))) {
        errors.push(`${where}: ranks must be a non-empty array of rank ids`);
      }
      for (const [t, text] of Object.entries(it.examples || {})) {
        if (!getTrack(t)) errors.push(`${where}: examples has unknown track "${t}"`);
        if (!isStr(text)) errors.push(`${where}: examples.${t} must be a non-empty string`);
      }
    }
  }

  const fs = await import("node:fs");
  const path = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
  const walk = (dir) =>
    fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`],
    );

  // sw.js phải precache đủ code + dữ liệu để học offline, và mọi file trong danh sách phải tồn tại.
  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const precache = JSON.parse(
    sw
      .match(/const PRECACHE = (\[[\s\S]*?\]);/)[1]
      .replace(/,\s*\]/, "]"),
  );
  const needed = [...walk("js"), ...walk("data"), "css/styles.css", "index.html", "manifest.webmanifest"].filter((f) => /\.(js|css|html|webmanifest)$/.test(f));
  for (const f of needed) if (!precache.includes(f)) errors.push(`sw.js: PRECACHE is missing "${f}" (offline would break)`);
  for (const f of precache) if (f !== "./" && !fs.existsSync(path.join(root, f))) errors.push(`sw.js: PRECACHE lists missing file "${f}"`);

  // Trang tĩnh (s/, phong-van/, sitemap.xml) phải khớp dữ liệu hiện tại.
  const { allPages, GENERATED_DIRS } = await import("./pages.mjs");
  const pages = await allPages();
  const wanted = new Set(pages.map((p) => p.path));
  let stale = 0;
  for (const p of pages) {
    const file = path.join(root, p.path);
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== p.content) stale++;
  }
  const extra = GENERATED_DIRS.flatMap((d) => (fs.existsSync(path.join(root, d)) ? walk(d) : [])).filter((f) => f.endsWith(".html") && !wanted.has(f)).length;
  for (const t of TRACKS) {
    if (!fs.existsSync(path.join(root, "assets", `og-${t.id}.png`))) errors.push(`assets/og-${t.id}.png: thiếu ảnh preview cho trang chia sẻ của track ${t.name}`);
  }
  if (!fs.existsSync(path.join(root, "assets", "og-challenge.png"))) errors.push("assets/og-challenge.png: thiếu ảnh preview cho link thách đấu (thach-dau/)");
  if (stale || extra) errors.push(`Trang tĩnh: ${stale} trang cũ/thiếu, ${extra} trang thừa — chạy: node scripts/build-pages.mjs`);
  else console.log(`Static pages: ${pages.length} OK · sw.js precache: ${precache.length} files OK`);
}

for (const w of warnings) console.log("WARN  " + w);
for (const e of errors) console.log("ERROR " + e);
if (errors.length) {
  console.log(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log(`\nOK${warnings.length ? ` (${warnings.length} warning(s))` : ""}.`);
