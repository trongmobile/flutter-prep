// Bản đồ lỗ hổng kiến thức: độ vững theo chủ đề + bài "Luyện riêng phần hay sai".
// Gộp hai nguồn dữ liệu của track đang chọn:
//  - Quiz (khách quan): mỗi câu đã làm = 60% kết quả lần gần nhất + 40% tỷ lệ đúng tích luỹ,
//    nên câu từng sai nhưng đã làm đúng lại được ghi nhận là đã tiến bộ.
//  - Câu hỏi phỏng vấn (tự chấm ở Ôn luyện, Ôn hôm nay, Phỏng vấn thử): điểm theo hộp Leitner hiện tại,
//    tính nửa trọng số vì tự đánh giá thường lạc quan hơn kết quả quiz.
// Các hàm compute/build là hàm thuần (nhận dữ liệu qua tham số) để chạy thử được bằng node.
import { allQuiz, allQuestions, topics } from "../data/index.js";
import { quiz, srs, study } from "./store.js";
import { shuffle } from "./utils.js";

export const DRILL_SIZE = 10;
export const MIN_EVIDENCE = 3; // dưới mức này (số câu quy đổi) thì gắn nhãn "ít dữ liệu"
export const LEVELS = {
  weak: { label: "Hổng", range: "< 50%" },
  shaky: { label: "Chưa vững", range: "50–74%" },
  solid: { label: "Vững", range: "≥ 75%" },
  none: { label: "Chưa có dữ liệu", range: "" },
};
const THEORY_WEIGHT = 0.5;
const BOX_SCORE = [0.25, 0.5, 0.75, 0.9, 1, 1]; // hộp Leitner 1..6
const PRIOR = 2; // số câu "ảo" 50% cộng thêm khi xếp hạng, để chủ đề ít dữ liệu không bị đẩy lên quá cao
const FOCUS_MAX = 3; // bài luyện tập trung tối đa 3 chủ đề yếu nhất

// Điểm 0..1 của một câu quiz từ thống kê { c, w, last }; null nếu chưa làm.
export function quizItemScore(s) {
  const n = s ? s.c + s.w : 0;
  if (!n) return null;
  return 0.6 * (s.last ? 1 : 0) + 0.4 * (s.c / n);
}

// Điểm 0..1 của một câu hỏi phỏng vấn theo thẻ ôn ngắt quãng / đánh dấu; null nếu chưa ôn.
export function theoryItemScore(card, mark) {
  if (card && card.box >= 1) return BOX_SCORE[Math.min(card.box, BOX_SCORE.length) - 1];
  if (mark === "known") return BOX_SCORE[2];
  if (mark === "review") return BOX_SCORE[0];
  return null;
}

function levelOf(score) {
  if (score === null) return "none";
  return score < 0.5 ? "weak" : score < 0.75 ? "shaky" : "solid";
}

// Độ vững từng chủ đề (giữ thứ tự topicIds):
// { topic, score (0..1 | null), smoothed, gap (số câu sai quy đổi), weight, level, few,
//   quizN, quizWrong (sai ở lần gần nhất), theoryN, theoryWeak (đang ở hộp 1) }
export function computeMastery({ topicIds, quizItems, questionItems, stats, cards, marks }) {
  const acc = new Map(topicIds.map((t) => [t, { topic: t, quizN: 0, quizWrong: 0, theoryN: 0, theoryWeak: 0, weight: 0, sum: 0 }]));
  for (const q of quizItems) {
    const a = acc.get(q.topic);
    const v = quizItemScore(stats[q.id]);
    if (!a || v === null) continue;
    a.quizN++;
    if (!stats[q.id].last) a.quizWrong++;
    a.weight += 1;
    a.sum += v;
  }
  for (const q of questionItems) {
    const a = acc.get(q.topic);
    const v = theoryItemScore(cards[q.id], marks[q.id]);
    if (!a || v === null) continue;
    a.theoryN++;
    if (v <= BOX_SCORE[0]) a.theoryWeak++;
    a.weight += THEORY_WEIGHT;
    a.sum += THEORY_WEIGHT * v;
  }
  return topicIds.map((t) => {
    const { sum, ...a } = acc.get(t);
    const score = a.weight ? sum / a.weight : null;
    return {
      ...a,
      score,
      smoothed: (sum + PRIOR * 0.5) / (a.weight + PRIOR),
      gap: a.weight - sum,
      level: levelOf(score),
      few: a.weight > 0 && a.weight < MIN_EVIDENCE,
    };
  });
}

// Chủ đề cần luyện: chưa đạt mức "Vững" và có lỗi sai đáng kể; xếp theo điểm đã làm mượt, yếu nhất đứng trước.
export function focusTopics(mastery, max = FOCUS_MAX) {
  return mastery
    .filter((m) => m.level !== "none" && m.level !== "solid" && m.gap >= 0.5)
    .sort((a, b) => a.smoothed - b.smoothed || b.gap - a.gap)
    .slice(0, max);
}

// Chia `size` suất cho các chủ đề theo mức yếu (1 - smoothed), làm tròn kiểu phần dư lớn nhất.
function allocate(focus, size) {
  const weights = focus.map((m) => 1 - m.smoothed);
  const total = weights.reduce((s, w) => s + w, 0);
  const raw = weights.map((w) => (w / total) * size);
  const out = raw.map(Math.floor);
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]);
  const left = size - out.reduce((s, n) => s + n, 0);
  for (let k = 0; k < left; k++) out[order[k][1]]++;
  return out;
}

// Bài luyện `size` câu quiz tập trung vào chủ đề yếu nhất; null nếu chưa phát hiện chủ đề yếu.
// Trong mỗi chủ đề ưu tiên: câu đang sai → câu từng sai → câu chưa làm cùng rank đã luyện → câu chưa làm rank khác
// → câu luôn đúng. Thiếu câu thì lấy thêm từ các chủ đề yếu kế tiếp. Thứ tự cuối được xáo để xen kẽ chủ đề.
export function buildDrill({ mastery, quizItems, stats, size = DRILL_SIZE }) {
  const focus = focusTopics(mastery);
  if (!focus.length) return null;
  const backup = mastery
    .filter((m) => m.weight > 0 && !focus.includes(m))
    .sort((a, b) => a.smoothed - b.smoothed);
  const practicedRanks = new Set(quizItems.filter((q) => quizItemScore(stats[q.id]) !== null).map((q) => q.rank));
  const tier = (q) => {
    const s = stats[q.id];
    if (quizItemScore(s) !== null) return !s.last ? 0 : s.w > 0 ? 1 : 4;
    return !practicedRanks.size || practicedRanks.has(q.rank) ? 2 : 3;
  };
  const queues = new Map([...focus, ...backup].map((m) => [m.topic, []]));
  for (const q of shuffle(quizItems)) if (queues.has(q.topic)) queues.get(q.topic).push(q);
  for (const list of queues.values()) list.sort((a, b) => tier(a) - tier(b) || (stats[b.id]?.w || 0) - (stats[a.id]?.w || 0));

  const picked = [];
  allocate(focus, size).forEach((n, i) => picked.push(...queues.get(focus[i].topic).splice(0, n)));
  // Chủ đề thiếu câu: lấy vòng tròn từ các chủ đề tập trung, rồi tới chủ đề dự phòng.
  for (const group of [focus, backup]) {
    let more = true;
    while (picked.length < size && more) {
      more = false;
      for (const m of group) {
        const q = picked.length < size && queues.get(m.topic).shift();
        if (q) {
          picked.push(q);
          more = true;
        }
      }
    }
  }
  return picked.length ? { topics: focus, questions: shuffle(picked) } : null;
}

// ---- Dữ liệu của track đang chọn ----
export function trackMastery() {
  return computeMastery({
    topicIds: Object.keys(topics()),
    quizItems: allQuiz(),
    questionItems: allQuestions(),
    stats: quiz.data().stats,
    cards: srs.cards(),
    marks: study.all(),
  });
}

export function weakDrill(size = DRILL_SIZE) {
  return buildDrill({ mastery: trackMastery(), quizItems: allQuiz(), stats: quiz.data().stats, size });
}

export function drillFocus() {
  return focusTopics(trackMastery());
}

// "42%" hoặc "—" khi chưa có dữ liệu.
export function masteryPct(score) {
  return score === null || score === undefined ? "—" : `${Math.round(score * 100)}%`;
}
