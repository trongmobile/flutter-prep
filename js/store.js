// Lưu tiến độ trong localStorage. Mọi thao tác đều bọc try/catch để trang vẫn
// chạy được khi trình duyệt chặn storage (chế độ ẩn danh, iframe...).

export const KEYS = {
  roadmap: "flutter-senior-completed-days", // giữ key cũ để không mất tiến độ đã có
  study: "fip.study.v1",
  quiz: "fip.quiz.v1",
  activity: "fip.activity.v1",
  srs: "fip.srs.v1",
  interview: "fip.interview.v1",
  prefs: "fip.prefs.v1",
  player: "fip.player.v1",
  jd: "fip.jd.v1",
  cram: "fip.cram.v1",
};

const cache = {};

function read(key, fallback) {
  if (key in cache) return cache[key];
  let value = fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) value = JSON.parse(raw);
  } catch (e) {
    value = fallback;
  }
  cache[key] = value;
  return value;
}

function write(key, value) {
  cache[key] = value;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

function remove(key) {
  delete cache[key];
  try {
    window.localStorage.removeItem(key);
  } catch (e) {
    /* ignore */
  }
}

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Báo cho giao diện (badge "Ôn hôm nay") khi lịch ôn hoặc đánh dấu thay đổi.
function notifySrs() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("srs-change"));
}

export function addDays(n, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + n);
  return todayKey(d);
}

// ---- Hoạt động hằng ngày (tính chuỗi ngày học) ----
// Mốc chuỗi ngày học được chúc mừng kèm nút chia sẻ (js/sharecard.js).
export const STREAK_MILESTONES = [7, 14, 21, 30, 50, 75, 100, 150, 200, 300, 365];

export const activity = {
  days() {
    const list = read(KEYS.activity, []);
    return Array.isArray(list) ? list : [];
  },
  touch() {
    const today = todayKey();
    const days = activity.days();
    if (!days.includes(today)) {
      write(KEYS.activity, [...days, today].slice(-400));
      // Hoạt động đầu tiên trong ngày làm chuỗi chạm mốc: báo cho giao diện (mỗi ngày tối đa một lần).
      const n = activity.streak();
      if (STREAK_MILESTONES.includes(n) && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("streak-milestone", { detail: { days: n } }));
      }
    }
  },
  streak() {
    const set = new Set(activity.days());
    const d = new Date();
    // Chưa học hôm nay thì chuỗi vẫn tính đến hôm qua.
    if (!set.has(todayKey(d))) d.setDate(d.getDate() - 1);
    let n = 0;
    while (set.has(todayKey(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  },
};

// ---- Ôn luyện: trạng thái từng câu hỏi ("known" | "review") ----
// Đánh dấu cũng cập nhật lịch ôn ngắt quãng (srs) để hai bên luôn khớp nhau.
export const study = {
  all() {
    const map = read(KEYS.study, {});
    return map && typeof map === "object" ? map : {};
  },
  get(id) {
    return study.all()[id];
  },
  set(id, status) {
    writeMark(id, status);
    if (status === "known") srs.markKnown(id);
    else if (status === "review") srs.markReview(id);
    else srs.remove(id);
    activity.touch();
    notifySrs();
  },
  reset() {
    remove(KEYS.study);
  },
};

function writeMark(id, status) {
  const map = { ...study.all() };
  if (status) map[id] = status;
  else delete map[id];
  write(KEYS.study, map);
}

// ---- Ôn tập ngắt quãng (hộp Leitner) ----
// cards[id] = { box: 1..6, due: "YYYY-MM-DD", last: "YYYY-MM-DD", reps, lapses }
// Nhớ tốt thì lên hộp cao hơn, khoảng cách ôn dài hơn; quên thì về hộp 1.
export const SRS_INTERVALS = [1, 3, 7, 14, 30, 60]; // số ngày theo hộp 1..6
export const GRADES = ["again", "hard", "good"];

function srsData() {
  const d = read(KEYS.srs, null);
  return {
    cards: d && d.cards && typeof d.cards === "object" ? d.cards : {},
    newLog: d && d.newLog ? d.newLog : { date: "", ids: [] },
    migrated: !!(d && d.migrated),
  };
}
function srsWrite(next) {
  write(KEYS.srs, next);
}

// Kết quả nếu chấm `grade` cho thẻ đang ở hộp `box` (0 = thẻ mới).
export function srsSchedule(box, grade) {
  if (grade === "again") return { box: 1, days: 1 };
  if (grade === "hard") {
    const b = Math.max(1, box);
    return { box: b, days: Math.max(1, Math.ceil(SRS_INTERVALS[b - 1] / 2)) };
  }
  const b = Math.min(SRS_INTERVALS.length, box + 1);
  return { box: b, days: SRS_INTERVALS[b - 1] };
}

// Rải đều ngày đến hạn khi chuyển dữ liệu cũ để không dồn vào một ngày.
function spread(id, max) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return (h % max) + 1;
}

// only: Set id câu hỏi để chỉ tính trong một track (bỏ trống = mọi track).
const inScope = (only) => (id) => !only || only.has(id);

export const srs = {
  cards(only) {
    const cards = srsData().cards;
    return only ? Object.fromEntries(Object.entries(cards).filter(([id]) => only.has(id))) : cards;
  },
  card(id) {
    return srsData().cards[id] || null;
  },
  // Chấm điểm sau khi ôn (Ôn hôm nay, Phỏng vấn thử).
  grade(id, grade) {
    const data = srsData();
    const prev = data.cards[id] || { box: 0, reps: 0, lapses: 0 };
    const { box, days } = srsSchedule(prev.box, grade);
    data.cards = {
      ...data.cards,
      [id]: {
        box,
        due: addDays(days),
        last: todayKey(),
        reps: (prev.reps || 0) + 1,
        lapses: (prev.lapses || 0) + (grade === "again" ? 1 : 0),
      },
    };
    srsWrite(data);
    writeMark(id, grade === "good" ? "known" : "review");
    activity.touch();
    notifySrs();
  },
  // Bấm "Đã thuộc" trong danh sách: coi như đã nhớ, ôn lại sau ít nhất 7 ngày.
  markKnown(id) {
    const data = srsData();
    const prev = data.cards[id];
    const box = Math.max(3, prev ? prev.box : 0);
    data.cards = { ...data.cards, [id]: { ...(prev || { reps: 0, lapses: 0 }), box, due: addDays(SRS_INTERVALS[box - 1]), last: todayKey() } };
    srsWrite(data);
  },
  // Bấm "Cần ôn lại": đưa vào hàng đợi ôn ngay hôm nay.
  markReview(id) {
    const data = srsData();
    const prev = data.cards[id];
    data.cards = { ...data.cards, [id]: { ...(prev || { reps: 0, lapses: 0 }), box: 1, due: todayKey(), last: todayKey() } };
    srsWrite(data);
  },
  remove(id) {
    const data = srsData();
    if (!data.cards[id]) return;
    const cards = { ...data.cards };
    delete cards[id];
    srsWrite({ ...data, cards });
  },
  dueIds(day = todayKey(), only) {
    const cards = srsData().cards;
    return Object.keys(cards)
      .filter((id) => cards[id].due <= day && inScope(only)(id))
      .sort((a, b) => cards[a].due.localeCompare(cards[b].due) || cards[a].box - cards[b].box);
  },
  // Số thẻ đến hạn trong `days` ngày tới (ngày 0 gồm cả thẻ quá hạn).
  forecast(days = 7, only) {
    const cards = Object.values(srs.cards(only));
    const keys = Array.from({ length: days }, (_, i) => addDays(i));
    return keys.map((k, i) => ({ day: k, count: cards.filter((c) => (i === 0 ? c.due <= k : c.due === k)).length }));
  },
  reviewedToday(only) {
    const today = todayKey();
    return Object.values(srs.cards(only)).filter((c) => c.last === today && c.reps > 0).length;
  },
  // Câu mới đã đưa vào ôn hôm nay (giới hạn số câu mới mỗi ngày).
  newToday(only) {
    const log = srsData().newLog;
    return log.date === todayKey() ? log.ids.filter(inScope(only)) : [];
  },
  noteNew(id) {
    const data = srsData();
    const ids = data.newLog.date === todayKey() ? data.newLog.ids : [];
    if (!ids.includes(id)) srsWrite({ ...data, newLog: { date: todayKey(), ids: [...ids, id] } });
  },
  // Chạy một lần: chuyển đánh dấu cũ sang lịch ôn.
  migrate() {
    const data = srsData();
    if (data.migrated) return;
    const cards = { ...data.cards };
    for (const [id, status] of Object.entries(study.all())) {
      if (cards[id]) continue;
      if (status === "known") cards[id] = { box: 3, due: addDays(spread(id, 7)), last: "", reps: 0, lapses: 0 };
      else if (status === "review") cards[id] = { box: 1, due: todayKey(), last: "", reps: 0, lapses: 0 };
    }
    srsWrite({ ...data, cards, migrated: true });
  },
  reset() {
    write(KEYS.srs, { cards: {}, newLog: { date: "", ids: [] }, migrated: true });
    notifySrs();
  },
};

// ---- Phỏng vấn thử: lịch sử các buổi ----
// Lịch sử quiz/phỏng vấn ghi kèm track; bản ghi cũ (trước khi có nhiều track) là Flutter.
const entryTrack = (h) => h.track || "flutter";

export const interview = {
  history(trackId) {
    const list = read(KEYS.interview, []);
    if (!Array.isArray(list)) return [];
    return trackId ? list.filter((h) => entryTrack(h) === trackId) : list;
  },
  record(entry) {
    write(KEYS.interview, [...interview.history(), entry].slice(-100));
    activity.touch();
  },
  reset() {
    remove(KEYS.interview);
  },
};

// ---- Lộ trình 35 ngày: danh sách ngày đã hoàn thành ----
export const roadmap = {
  completed(max) {
    const list = read(KEYS.roadmap, []);
    if (!Array.isArray(list)) return new Set();
    return new Set(list.filter((n) => Number.isInteger(n) && n >= 1 && n <= max));
  },
  complete(day, max) {
    const set = roadmap.completed(max);
    set.add(day);
    write(KEYS.roadmap, Array.from(set).sort((a, b) => a - b));
    activity.touch();
  },
  reset() {
    remove(KEYS.roadmap);
  },
};

// ---- Quiz: lịch sử làm bài + thống kê đúng/sai từng câu ----
// stats[id] = { c: số lần đúng, w: số lần sai, last: 1 nếu lần gần nhất đúng }
export const quiz = {
  // trackId: chỉ lấy lịch sử của track đó (stats theo id câu nên dùng chung).
  data(trackId) {
    const d = read(KEYS.quiz, null);
    const history = Array.isArray(d && d.history) ? d.history : [];
    return {
      history: trackId ? history.filter((h) => entryTrack(h) === trackId) : history,
      stats: d && d.stats && typeof d.stats === "object" ? d.stats : {},
    };
  },
  record(entry, answers) {
    const { history, stats } = quiz.data();
    const nextStats = { ...stats };
    for (const { id, correct } of answers) {
      const s = nextStats[id] || { c: 0, w: 0, last: 0 };
      nextStats[id] = {
        c: s.c + (correct ? 1 : 0),
        w: s.w + (correct ? 0 : 1),
        last: correct ? 1 : 0,
      };
    }
    write(KEYS.quiz, { history: [...history, entry].slice(-200), stats: nextStats });
    activity.touch();
  },
  // Câu trả lời sai ở lần gần nhất -> cần ôn lại.
  wrongIds() {
    const { stats } = quiz.data();
    return Object.keys(stats).filter((id) => stats[id].last === 0);
  },
  best(rank, trackId) {
    const scores = quiz
      .data(trackId)
      .history.filter((h) => h.rank === rank && h.kind !== "retry" && h.total >= 5)
      .map((h) => h.correct / h.total);
    return scores.length ? Math.max(...scores) : null;
  },
  reset() {
    remove(KEYS.quiz);
  },
};

// ---- Ôn theo JD: danh sách ôn tạo từ mô tả công việc ----
// [{ id, track, name, text (JD đã dán, có thể rỗng), skills: [{ key, label, topics, terms, curated, hits }],
//    ranks: [] (rỗng = mọi rank), created, updated }]. Câu khớp được tính lại mỗi lần mở (js/jd.js).
export const JD_MAX_LISTS = 30;
export const JD_MAX_TEXT = 20000;

export const jdLists = {
  // Mới cập nhật đứng trước; trackId: chỉ lấy danh sách của nền tảng đó.
  all(trackId) {
    const list = read(KEYS.jd, []);
    const valid = Array.isArray(list) ? list.filter((l) => l && typeof l.id === "string" && Array.isArray(l.skills)) : [];
    return (trackId ? valid.filter((l) => l.track === trackId) : valid).sort((a, b) => (b.updated || 0) - (a.updated || 0));
  },
  get(id) {
    return jdLists.all().find((l) => l.id === id) || null;
  },
  save(list) {
    const now = Date.now();
    const next = { ...list, text: String(list.text || "").slice(0, JD_MAX_TEXT), updated: now, created: list.created || now };
    const rest = jdLists.all().filter((l) => l.id !== next.id);
    write(KEYS.jd, [next, ...rest].slice(0, JD_MAX_LISTS));
    return next;
  },
  remove(id) {
    write(KEYS.jd, jdLists.all().filter((l) => l.id !== id));
  },
  newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  },
};

// ---- Cấp tốc trước buổi phỏng vấn ----
// { at: "YYYY-MM-DDTHH:mm" giờ phỏng vấn theo giờ máy ("" = chưa đặt),
//   marks: { [id câu hỏi]: "ok" (nói đủ ý chính) | "shaky" (chưa chắc) }, checks: { [id mục checklist]: 1 } }
// id câu hỏi có tiền tố track nên marks dùng chung cho mọi track; checklist cũng dùng chung.
export const cram = {
  data() {
    const d = read(KEYS.cram, null);
    const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
    return { at: d && typeof d.at === "string" ? d.at : "", marks: obj(d && d.marks), checks: obj(d && d.checks) };
  },
  // Giờ phỏng vấn dạng Date, null nếu chưa đặt hoặc sai định dạng.
  when() {
    const at = cram.data().at;
    const date = at ? new Date(at) : null;
    return date && !isNaN(date) ? date : null;
  },
  setAt(at) {
    write(KEYS.cram, { ...cram.data(), at: String(at || "") });
  },
  mark(id, status) {
    const d = cram.data();
    const marks = { ...d.marks };
    if (status === "ok" || status === "shaky") marks[id] = status;
    else delete marks[id];
    write(KEYS.cram, { ...d, marks });
    if (status) activity.touch();
  },
  clearMarks(ids) {
    const d = cram.data();
    const marks = { ...d.marks };
    for (const id of ids) delete marks[id];
    write(KEYS.cram, { ...d, marks });
  },
  setCheck(id, on) {
    const d = cram.data();
    const checks = { ...d.checks };
    if (on) checks[id] = 1;
    else delete checks[id];
    write(KEYS.cram, { ...d, checks });
  },
  clearChecks() {
    write(KEYS.cram, { ...cram.data(), checks: {} });
  },
};

// ---- Tuỳ chọn giao diện ----
export const prefs = {
  get(key, fallback) {
    const p = read(KEYS.prefs, {});
    return p && key in p ? p[key] : fallback;
  },
  set(key, value) {
    write(KEYS.prefs, { ...read(KEYS.prefs, {}), [key]: value });
  },
};

// ---- Bảng xếp hạng: mã người chơi + biệt danh ----
// id do máy tự sinh và giữ bí mật (ai có id thì nộp điểm được dưới tên đó), nằm trong file sao lưu
// để chuyển sang máy khác. "Xoá toàn bộ tiến độ" không xoá id, tránh mất biệt danh đã đặt.
function uuid() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export const player = {
  // { id, nick } hoặc null nếu chưa từng đặt biệt danh.
  get() {
    const p = read(KEYS.player, null);
    return p && typeof p.id === "string" ? { id: p.id, nick: typeof p.nick === "string" ? p.nick : "" } : null;
  },
  ensure() {
    const p = player.get();
    if (p) return p;
    const next = { id: uuid(), nick: "" };
    write(KEYS.player, next);
    return next;
  },
  setNick(nick) {
    write(KEYS.player, { ...player.ensure(), nick });
  },
};

// ---- Sao lưu / khôi phục ----
export function exportAll() {
  const out = { app: "flutter-prep", version: 1, exportedAt: new Date().toISOString(), data: {} };
  for (const key of Object.values(KEYS)) {
    const value = read(key, null);
    if (value !== null) out.data[key] = value;
  }
  return out;
}

export function importAll(payload) {
  if (!payload || payload.app !== "flutter-prep" || typeof payload.data !== "object") {
    throw new Error("File không đúng định dạng sao lưu của interview.");
  }
  const allowed = new Set(Object.values(KEYS));
  for (const [key, value] of Object.entries(payload.data)) {
    if (allowed.has(key)) write(key, value);
  }
  notifySrs();
}

// Xoá tiến độ học; giữ tuỳ chọn, mã người chơi và danh sách ôn theo JD (nội dung người dùng tự nhập, không phải tiến độ).
export function resetAll() {
  for (const key of Object.values(KEYS)) {
    if (key !== KEYS.prefs && key !== KEYS.player && key !== KEYS.jd) remove(key);
  }
  notifySrs();
}
