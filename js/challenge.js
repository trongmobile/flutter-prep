// Thách đấu bạn bè: người tạo làm bài xong thì tạo phòng (Supabase, xem supabase/challenge.sql),
// gửi link cho bạn bè làm cùng bộ câu hỏi và so điểm trên bảng của phòng.
// Dùng chung Supabase và mã người chơi với bảng xếp hạng, nhưng tên trong phòng không cần là biệt danh
// đã đăng ký (trùng tên với người khác cũng được).
import { SITE_URL } from "./config.js";
import { player, prefs } from "./store.js";
import { rpc, leaderboardEnabled, cleanNickname, LeaderboardError } from "./leaderboard.js";

export const CHALLENGE_COUNT = 10; // số câu của đề thách đấu tạo từ trang Quiz
export const CHALLENGE_MIN = 5; // bài từ 5 đến 30 câu tạo được phòng (khớp ch_create)
export const CHALLENGE_MAX = 30;
const CODE_RE = /^[2-9A-HJKMNP-Z]{6}$/;

const MESSAGES = {
  no_room: "Không tìm thấy phòng thách đấu này. Kiểm tra lại link nhé.",
  bad_challenge: "Bộ câu hỏi không hợp lệ nên chưa tạo được phòng.",
  bad_score: "Kết quả bài làm không hợp lệ nên không được tính.",
  bad_nickname: "Tên dài 2–20 ký tự, chỉ gồm chữ, số, khoảng trắng và . _ - (không dùng từ tục).",
  too_fast: "Bạn vừa tạo phòng, đợi vài giây rồi thử lại.",
  too_many: "Hôm nay bạn đã tạo/nộp quá nhiều bài thách đấu, mai thử lại nhé.",
  room_full: "Phòng này đã đủ 100 người, tạo phòng mới để thách đấu tiếp.",
  busy: "Máy chủ đang bận, thử lại sau ít giây.",
  http_404: "Tính năng thách đấu chưa được bật trên máy chủ.",
};

export function challengeEnabled() {
  return leaderboardEnabled();
}

// Mã phòng trong link: không phân biệt hoa thường. Trả về null nếu sai định dạng.
export function normalizeCode(raw) {
  const v = String(raw || "").trim().toUpperCase();
  return CODE_RE.test(v) ? v : null;
}

// Link gửi cho bạn bè: trang tĩnh thach-dau/ có thẻ preview cho Facebook/Zalo, rồi chuyển vào app.
export function challengeUrl(room) {
  return `${SITE_URL}thach-dau/?c=${encodeURIComponent(room.code)}&t=${encodeURIComponent(room.track)}`;
}

// Link "thử sức" kèm theo ảnh kết quả: mở trang quiz của đúng nền tảng/rank.
export function tryUrl(track, rank) {
  const r = rank && rank !== "mixed" ? `&r=${encodeURIComponent(rank)}` : "";
  return `${SITE_URL}thach-dau/?t=${encodeURIComponent(track)}${r}`;
}

// Tên hiển thị trong phòng: tên đã dùng lần trước, hoặc biệt danh bảng xếp hạng.
export function savedName() {
  const p = player.get();
  return prefs.get("challengeName", "") || (p && p.nick) || "";
}

// Chuẩn hoá + lưu tên. Ném LeaderboardError("bad_nickname") nếu không hợp lệ.
export function useName(raw) {
  let name;
  try {
    name = cleanNickname(raw);
  } catch (err) {
    throw new LeaderboardError("bad_nickname", "", MESSAGES);
  }
  prefs.set("challengeName", name);
  return name;
}

function normalizeRoom(room) {
  if (!room || typeof room.code !== "string" || !Array.isArray(room.ids)) throw new LeaderboardError("bad_room", "Dữ liệu phòng không hợp lệ.");
  return { ...room, entries: Array.isArray(room.entries) ? room.entries : [] };
}

// answers: chuỗi '1' / '0' / '-' theo thứ tự ids (xem supabase/challenge.sql).
export async function createChallenge({ name, track, rank, ids, answers, duration }) {
  const { id } = player.ensure();
  const room = await rpc(
    "ch_create",
    { p_player: id, p_name: name, p_track: track, p_rank: rank, p_ids: ids, p_answers: answers, p_duration: duration },
    MESSAGES,
  );
  return normalizeRoom(room);
}

export async function fetchChallenge(code) {
  const p = player.get();
  return normalizeRoom(await rpc("ch_get", { p_code: code, p_player: p ? p.id : null }, MESSAGES));
}

export async function submitChallenge({ code, name, answers, duration }) {
  const { id } = player.ensure();
  return normalizeRoom(await rpc("ch_submit", { p_player: id, p_code: code, p_name: name, p_answers: answers, p_duration: duration }, MESSAGES));
}

// Người tạo phòng và dòng của chính mình trong bảng điểm.
export function roomCreator(room) {
  return room.entries.find((e) => e.creator) || null;
}
export function roomMe(room) {
  return room.entries.find((e) => e.me) || null;
}
