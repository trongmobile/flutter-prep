// Ôn theo JD: nhận diện kỹ năng / chủ đề kỹ thuật trong mô tả công việc (JD) và gom câu hỏi phỏng vấn,
// câu quiz sát nhất với JD. Từ khoá (keywords) và kỹ năng gợi ý (skills) của từng track nằm trong data/tracks.js.
//
// Cách chấm độ liên quan của một câu:
//  - "Khớp trực tiếp": nội dung câu (câu hỏi, đáp án, code, giải thích, các lựa chọn) nhắc tới từ khoá của một kỹ năng trong JD.
//    Điểm = tổng trọng số các kỹ năng khớp; kỹ năng hiếm trong ngân hàng câu hỏi (vd. Riverpod) nặng hơn kỹ năng
//    xuất hiện khắp nơi (vd. API), nhắc trong chính câu hỏi được nhân 1.5, kỹ năng JD nhắc nhiều lần được cộng thêm,
//    từ khoá ngoài danh sách kỹ năng gợi ý chỉ tính nửa trọng số.
//  - "Cùng chủ đề": không nhắc từ khoá nào nhưng thuộc chủ đề của một kỹ năng trong JD; luôn xếp sau câu khớp trực tiếp.
// Các hàm phần đầu là hàm thuần (nhận dữ liệu qua tham số) để chạy thử được bằng node; cuối file là phần dùng track đang chọn.
import { RANKS, TRACKS, getTrack, allQuestions, allQuiz, currentTrack } from "../data/index.js";
import { quiz as quizStore, srs, study } from "./store.js";
import { computeMastery, quizItemScore, theoryItemScore } from "./mastery.js";
import { shuffle } from "./utils.js";

export const JD_QUIZ_SIZE = 10;
export const MAX_EXTRA_SKILLS = 16; // từ khoá ngoài danh sách kỹ năng gợi ý: chỉ giữ những từ JD nhắc nhiều nhất
const Q_BONUS = 1.5; // kỹ năng được nhắc ngay trong câu hỏi (không chỉ trong đáp án)
const EXTRA_WEIGHT = 0.5; // từ khoá ngoài kỹ năng gợi ý thường chung chung ("Dart", "native", "API") nên nhẹ hơn

// Bỏ hoa thường và dấu tiếng Việt để "Bảo mật", "bao mat" và "BẢO MẬT" khớp như nhau.
export const fold = (str) =>
  String(str)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d");

// Như fold nhưng giữ nguyên độ dài chuỗi (theo dạng NFC) để lấy lại được chữ gốc trong JD làm nhãn ("CI/CD", "MethodChannel").
function foldKeepLength(text) {
  let out = "";
  for (const ch of text) {
    const f = fold(ch);
    out += f.length === ch.length ? f : ch;
  }
  return out;
}

const escapeRe = (str) => str.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
// Khớp theo từ nguyên vẹn ("art" không khớp "start"), cho phép số nhiều tiếng Anh ("unit tests", "APIs", "memory leaks").
const wordRe = (words, flags = "") => new RegExp(`(?:^|[^a-z0-9])(${words.map(escapeRe).join("|")})((?:e?s)?)(?![a-z0-9])`, flags);
// "MethodChannel" -> "Method Channel", "BlocBuilder" -> "Bloc Builder": code trong câu hỏi cũng khớp được từ khoá.
const splitCamel = (str) => String(str).replace(/([a-z0-9])([A-Z])/g, "$1 $2");

// ---- Từ khoá và kỹ năng của track ----
const keywordCache = new Map(); // trackId -> { re, topicsOf: Map(term -> [topic]) }

function keywordIndex(track) {
  if (!keywordCache.has(track.id)) {
    const topicsOf = new Map();
    for (const topic of Object.keys(track.topics)) {
      for (const k of (track.keywords && track.keywords[topic]) || []) {
        const term = fold(k);
        if (!topicsOf.has(term)) topicsOf.set(term, []);
        if (!topicsOf.get(term).includes(topic)) topicsOf.get(term).push(topic);
      }
    }
    // Từ khoá dài đứng trước để "unit test" thắng "test", "kotlin flow" thắng "kotlin".
    const words = [...topicsOf.keys()].sort((a, b) => b.length - a.length);
    keywordCache.set(track.id, { re: words.length ? wordRe(words, "g") : null, topicsOf });
  }
  return keywordCache.get(track.id);
}

const skillCache = new Map(); // trackId -> [skill]

// Kỹ năng gợi ý của track (chip chọn stack): { key, label, topics, terms, curated: true }.
export function curatedSkills(track) {
  if (!skillCache.has(track.id)) {
    skillCache.set(
      track.id,
      (track.skills || []).map((s) => ({ key: `s:${fold(s.label)}`, label: s.label, topics: [s.topic], terms: [...new Set(s.terms.map(fold))], curated: true })),
    );
  }
  return skillCache.get(track.id);
}

// Từ khoá xuất hiện trong text: [{ term, topics, hits, label }], nhắc nhiều nhất đứng trước.
// label là cách viết gặp nhiều nhất trong JD (vd. "Riverpod", "CI/CD").
export function detectTerms(text, track) {
  const { re, topicsOf } = keywordIndex(track);
  const source = String(text || "").normalize("NFC");
  if (!re || !source.trim()) return [];
  const folded = foldKeepLength(source);
  const found = new Map();
  for (const m of folded.matchAll(re)) {
    const term = m[1];
    const start = m.index + m[0].length - m[2].length - term.length;
    const raw = source.slice(start, start + term.length).replace(/\s+/g, " ");
    const f = found.get(term) || { term, topics: topicsOf.get(term) || [], hits: 0, labels: new Map() };
    f.hits++;
    f.labels.set(raw, (f.labels.get(raw) || 0) + 1);
    found.set(term, f);
  }
  return [...found.values()]
    .map(({ labels, ...f }) => ({ ...f, label: [...labels].sort((a, b) => b[1] - a[1])[0][0] }))
    .sort((a, b) => b.hits - a.hits);
}

// Trả về [{ topic, hits }] các chủ đề của track xuất hiện trong text, nhiều lần nhắc nhất đứng trước (Phỏng vấn thử).
export function detectTopics(text, track) {
  const hits = new Map();
  for (const t of detectTerms(text, track)) for (const topic of t.topics) hits.set(topic, (hits.get(topic) || 0) + t.hits);
  return [...hits].map(([topic, n]) => ({ topic, hits: n })).sort((a, b) => b.hits - a.hits);
}

// Kỹ năng JD yêu cầu: kỹ năng gợi ý có từ khoá trong JD, cộng các từ khoá khác (mỗi từ một kỹ năng riêng).
// [{ key, label, topics, terms, curated, hits }], nhắc nhiều nhất đứng trước.
export function detectSkills(text, track) {
  const curated = curatedSkills(track);
  const byTerm = new Map();
  for (const s of curated) for (const t of s.terms) if (!byTerm.has(t)) byTerm.set(t, s);
  const hits = new Map();
  const extra = [];
  for (const t of detectTerms(text, track)) {
    const s = byTerm.get(t.term);
    if (s) hits.set(s.key, (hits.get(s.key) || 0) + t.hits);
    else if (t.topics.length) extra.push({ key: `k:${t.term}`, label: t.label, topics: t.topics, terms: [t.term], curated: false, hits: t.hits });
  }
  return [...curated.filter((s) => hits.has(s.key)).map((s) => ({ ...s, hits: hits.get(s.key) })), ...extra.slice(0, MAX_EXTRA_SKILLS)].sort(
    (a, b) => b.hits - a.hits,
  );
}

// ---- Rank từ JD ----
const RANK_WORDS = [
  ["senior", /\b(senior|sr|tech lead|team lead|lead developer|lead engineer|principal|staff engineer|architect|truong nhom)\b/],
  ["middle", /\b(middle|mid-level|mid level|intermediate)\b/],
  ["junior", /\b(junior|jr)\b/],
  ["fresher", /\b(fresher|intern|internship|entry-level|entry level|thuc tap|thuc tap sinh|moi ra truong|moi tot nghiep)\b/],
];
const YEARS_RE = /(\d+(?:[.,]5)?)\s*\+?\s*(?:(?:-|–|~|to|den)\s*\d+\s*\+?\s*)?(?:nam|years?|yrs?)\b/;
const EXPERIENCE_RE = /kinh nghiem|experience|\bexp\b/;
const RANK_ORDER = RANKS.map((r) => r.id);

const rankWords = (folded) => RANK_WORDS.filter(([, re]) => re.test(folded)).map(([id]) => id);
const rankOfYears = (y) => (y < 1 ? "fresher" : y < 2 ? "junior" : y < 4 ? "middle" : "senior");

// Chỉ tính số năm nằm cùng dòng với chữ "kinh nghiệm / experience": bỏ qua "công ty thành lập 10 năm".
function yearsRank(folded) {
  for (const line of folded.split("\n")) {
    if (!EXPERIENCE_RE.test(line)) continue;
    const m = YEARS_RE.exec(line);
    YEARS_RE.lastIndex = 0;
    if (m) return { id: rankOfYears(Number(m[1].replace(",", "."))), years: m[1] };
  }
  return null;
}

// Rank JD tuyển và rank nên ôn: từ rank thấp nhất tìm thấy - 1 tới rank cao nhất, vì phỏng vấn thường hỏi cả kiến thức nền.
// Thứ tự tin cậy: chức danh (dòng đầu tiên) → số năm kinh nghiệm → chữ "Senior/Junior..." trong thân JD
// (thân JD hay có câu như "làm việc cùng các bạn senior" nên đứng cuối).
// { ranks: [...], reason: "Senior" | "3+ năm kinh nghiệm" } hoặc null.
export function detectRank(text) {
  const folded = fold(text || "");
  const title = folded.split("\n").find((line) => line.trim()) || "";
  let found = rankWords(title);
  let reason = "";
  if (!found.length) {
    const y = yearsRank(folded);
    if (y) {
      found = [y.id];
      reason = `${y.years}+ năm kinh nghiệm`;
    } else found = rankWords(folded);
  }
  if (!found.length) return null;
  if (!reason) reason = found.map((id) => RANKS.find((r) => r.id === id).name).join(", ");
  const idx = found.map((id) => RANK_ORDER.indexOf(id));
  const from = Math.max(0, Math.min(...idx) - 1);
  const to = Math.max(...idx);
  return { ranks: RANK_ORDER.slice(from, to + 1), reason };
}

// ---- Nền tảng JD nhắm tới ----
const TRACK_NAMES = { flutter: ["flutter"], android: ["android"], ios: ["ios"], "react-native": ["react native", "react-native"] };

// Điểm từng nền tảng: số lần nhắc tên nền tảng + từ khoá riêng (từ khoá có ở nhiều nền tảng được chia nhỏ trọng số,
// từ khoá chung của mọi nền tảng không tính). [{ track, score, terms (từ khoá chỉ nền tảng đó có) }], cao nhất đứng trước.
export function trackScores(text) {
  const folded = fold(text || "");
  if (!folded.trim()) return [];
  const owners = new Map();
  for (const t of TRACKS) for (const term of keywordIndex(t).topicsOf.keys()) owners.set(term, (owners.get(term) || 0) + 1);
  return TRACKS.map((t) => {
    const names = TRACK_NAMES[t.id] || [fold(t.name)];
    let score = (folded.match(wordRe(names, "g")) || []).length;
    const terms = detectTerms(text, t).filter((x) => owners.get(x.term) < TRACKS.length);
    for (const x of terms) score += x.hits / owners.get(x.term);
    return { track: t, score, terms: terms.filter((x) => owners.get(x.term) === 1).map((x) => x.label) };
  }).sort((a, b) => b.score - a.score);
}

// Gợi ý đổi nền tảng khi JD rõ ràng nhắm tới nền tảng khác nền tảng đang chọn: { track, score, terms } hoặc null.
export function suggestTrack(text, currentId) {
  const scores = trackScores(text);
  const best = scores[0];
  const current = scores.find((s) => s.track.id === currentId);
  if (!best || best.track.id === currentId || best.score < 3) return null;
  return !current || current.score * 2 <= best.score ? best : null;
}

// ---- Chỉ mục nội dung câu hỏi của một track ----
// questions, quiz: dữ liệu đã dựng (có id, topic, rank). hits(term) -> { all: Set id, q: Set id (nhắc trong câu hỏi) }.
export function createIndex(questions, quiz) {
  const hay = new Map();
  const add = (item, parts) => {
    const text = parts.filter(Boolean).join("\n");
    hay.set(item.id, { all: `${fold(text)}\n${fold(splitCamel(text))}`, q: `${fold(item.q)}\n${fold(splitCamel(item.q))}` });
  };
  for (const q of questions) add(q, [q.q, q.a, q.code]);
  for (const q of quiz) add(q, [q.q, q.code, q.explain, ...(q.options || [])]);
  const cache = new Map();
  return {
    questions,
    quiz,
    size: questions.length + quiz.length,
    hits(term) {
      if (!cache.has(term)) {
        const re = wordRe([term]);
        const all = new Set();
        const q = new Set();
        for (const [id, h] of hay) {
          if (!re.test(h.all)) continue;
          all.add(id);
          if (re.test(h.q)) q.add(id);
        }
        cache.set(term, { all, q });
      }
      return cache.get(term);
    },
  };
}

// Gom câu theo danh sách kỹ năng + rank (ranks rỗng = mọi rank).
// Trả về { questions: [Match], quiz: [Match], skills: [skill + { weight, questions, quiz }] },
// Match = { item, direct, score, skills: [key] }; câu khớp trực tiếp đứng trước, điểm cao đứng trước.
export function matchList(index, { skills, ranks }) {
  const inRanks = ranks && ranks.length ? (q) => ranks.includes(q.rank) : () => true;
  const groups = skills.map((s) => {
    const all = new Set();
    const q = new Set();
    for (const term of s.terms) {
      const h = index.hits(term);
      h.all.forEach((id) => all.add(id));
      h.q.forEach((id) => q.add(id));
    }
    const idf = Math.log(1 + index.size / (1 + all.size));
    const weight = idf * (1 + 0.5 * Math.log(Math.max(1, s.hits || 1))) * (s.curated ? 1 : EXTRA_WEIGHT);
    return { skill: s, all, q, weight };
  });
  const topicWeight = new Map();
  for (const g of groups) for (const t of g.skill.topics) topicWeight.set(t, (topicWeight.get(t) || 0) + g.weight);
  const maxTopic = Math.max(1e-9, ...topicWeight.values());

  const score = (item) => {
    let sum = 0;
    const keys = [];
    for (const g of groups) {
      if (!g.all.has(item.id)) continue;
      sum += g.weight * (g.q.has(item.id) ? Q_BONUS : 1);
      keys.push(g.skill.key);
    }
    if (keys.length) return { item, direct: true, score: sum, skills: keys };
    const tw = topicWeight.get(item.topic);
    return tw ? { item, direct: false, score: tw / maxTopic, skills: [] } : null;
  };
  const run = (list) =>
    list
      .filter(inRanks)
      .map(score)
      .filter(Boolean)
      .sort((a, b) => b.direct - a.direct || b.score - a.score);
  const questions = run(index.questions);
  const quiz = run(index.quiz);
  const count = (list, key) => list.filter((m) => m.skills.includes(key)).length;
  return {
    questions,
    quiz,
    skills: groups.map((g) => ({ ...g.skill, weight: g.weight, questions: count(questions, g.skill.key), quiz: count(quiz, g.skill.key) })),
  };
}

// Số câu (phỏng vấn + quiz) khớp trực tiếp từng kỹ năng trong các rank đã chọn: số hiện trên chip.
export function skillCounts(index, skills, ranks) {
  const inRanks = ranks && ranks.length ? (q) => ranks.includes(q.rank) : () => true;
  const items = [...index.questions, ...index.quiz].filter(inRanks);
  return new Map(
    skills.map((s) => {
      const ids = new Set();
      for (const term of s.terms) index.hits(term).all.forEach((id) => ids.add(id));
      return [s.key, items.filter((q) => ids.has(q.id)).length];
    }),
  );
}

// Chọn n câu cho bài quiz / buổi phỏng vấn theo JD. tier(item): 0 = đang sai/còn yếu, 1 = chưa làm, 2 = đã vững.
// Thứ tự lấy: câu khớp trực tiếp còn yếu → khớp trực tiếp chưa làm → câu cùng chủ đề còn yếu / chưa làm
// → câu đã vững. Câu khớp trực tiếp được lấy vòng tròn qua các kỹ năng để bài làm phủ đều yêu cầu của JD;
// hàng đợi của mỗi kỹ năng ưu tiên câu thuộc đúng chủ đề kỹ năng đó (câu Room về Room trước câu test có nhắc Room).
export function pickMatches(all, skills, n, tier) {
  // Xáo rồi sắp lại theo điểm: câu bằng điểm không luôn ra theo thứ tự file dữ liệu.
  const matches = shuffle(all).sort((a, b) => b.direct - a.direct || b.score - a.score);
  const picked = new Set();
  const take = (m) => picked.size < n && !picked.has(m.item) && picked.add(m.item);
  const roundRobin = (level) => {
    const queues = skills.map((s) => {
      const own = (m) => (s.topics.includes(m.item.topic) ? 0 : 1);
      return matches.filter((m) => m.direct && tier(m.item) === level && m.skills.includes(s.key)).sort((a, b) => own(a) - own(b));
    });
    let more = true;
    while (picked.size < n && more) {
      more = false;
      for (const q of queues) {
        while (q.length && picked.has(q[0].item)) q.shift();
        if (q.length) {
          take(q.shift());
          more = true;
        }
      }
    }
  };
  const related = (level) => matches.filter((m) => !m.direct && tier(m.item) === level).forEach(take);
  roundRobin(0);
  roundRobin(1);
  related(0);
  related(1);
  roundRobin(2);
  related(2);
  return shuffle([...picked]);
}

// ---- Dữ liệu của track đang chọn ----
const indexCache = new Map(); // trackId -> { questions, quiz, index }

export function trackIndex() {
  const id = currentTrack().id;
  const questions = allQuestions();
  const quiz = allQuiz();
  const hit = indexCache.get(id);
  if (hit && hit.questions === questions && hit.quiz === quiz) return hit.index;
  const index = createIndex(questions, quiz);
  indexCache.set(id, { questions, quiz, index });
  return index;
}

// Kỹ năng đã lưu trong danh sách: kỹ năng gợi ý lấy định nghĩa mới nhất (từ khoá có thể được bổ sung sau).
export function resolveSkills(list) {
  const track = getTrack(list.track) || currentTrack();
  const curated = new Map(curatedSkills(track).map((s) => [s.key, s]));
  return (list.skills || []).map((s) => (curated.has(s.key) ? { ...curated.get(s.key), hits: s.hits || 1 } : s));
}

// Báo cáo một danh sách ôn: câu khớp, độ sẵn sàng tổng và từng kỹ năng (cách tính như bản đồ lỗ hổng, js/mastery.js).
export function listReport(list) {
  const m = matchList(trackIndex(), { skills: resolveSkills(list), ranks: list.ranks });
  const direct = { questions: m.questions.filter((x) => x.direct), quiz: m.quiz.filter((x) => x.direct) };
  const stats = quizStore.data().stats;
  const cards = srs.cards();
  const marks = study.all();
  const mastery = (key, questions, quiz) =>
    computeMastery({
      topicIds: [key],
      quizItems: quiz.map((x) => ({ id: x.item.id, rank: x.item.rank, topic: key })),
      questionItems: questions.map((x) => ({ id: x.item.id, topic: key })),
      stats,
      cards,
      marks,
    })[0];
  const pick = (list, key) => list.filter((x) => x.skills.includes(key));
  const base = direct.questions.length + direct.quiz.length ? direct : m;
  return {
    ...m,
    direct,
    overall: mastery("all", base.questions, base.quiz),
    known: direct.questions.filter((x) => marks[x.item.id] === "known").length,
    quizDone: direct.quiz.filter((x) => stats[x.item.id]).length,
    quizRight: direct.quiz.filter((x) => stats[x.item.id] && stats[x.item.id].last).length,
    skills: m.skills.map((s) => ({ ...s, mastery: mastery(s.key, pick(direct.questions, s.key), pick(direct.quiz, s.key)) })),
  };
}

// Mức độ của một câu khi chọn câu luyện: 0 = đang sai / còn yếu, 1 = chưa làm, 2 = đã vững.
function quizTier(stats) {
  return (q) => {
    const s = stats[q.id];
    if (quizItemScore(s) === null) return 1;
    return !s.last ? 0 : s.w > 0 ? 1 : 2;
  };
}
function questionTier(cards, marks) {
  return (q) => {
    const v = theoryItemScore(cards[q.id], marks[q.id]);
    return v === null ? 1 : v < 0.75 ? 0 : 2;
  };
}

// n câu quiz cho bài "Quiz theo JD".
export function jdQuiz(list, n = JD_QUIZ_SIZE) {
  const m = matchList(trackIndex(), { skills: resolveSkills(list), ranks: list.ranks });
  return pickMatches(m.quiz, m.skills, n, quizTier(quizStore.data().stats));
}

// n câu hỏi cho buổi "Phỏng vấn thử theo JD".
export function jdQuestions(list, n) {
  const m = matchList(trackIndex(), { skills: resolveSkills(list), ranks: list.ranks });
  return pickMatches(m.questions, m.skills, n, questionTier(srs.cards(), study.all()));
}

// Số câu hỏi phỏng vấn (khớp trực tiếp + cùng chủ đề) của danh sách.
export function jdQuestionCount(list) {
  return matchList(trackIndex(), { skills: resolveSkills(list), ranks: list.ranks }).questions.length;
}
