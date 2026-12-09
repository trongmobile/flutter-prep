// Ảnh chia sẻ (1080×1080, hợp với feed Facebook, LinkedIn, Threads, Instagram) vẽ bằng canvas ngay trên
// trình duyệt, cộng bảng chia sẻ: chia sẻ ảnh (điện thoại), tải/copy ảnh, mở Facebook / LinkedIn / Threads / X.
// Ba loại thẻ: kết quả quiz, chuỗi ngày học, thách đấu 1v1 (lời mời hoặc kết quả so điểm).
import { SITE_URL } from "./config.js";
import { getRank, getTrack, TRACKS } from "../data/index.js";
import { activity, study, quiz, interview, todayKey, addDays } from "./store.js";
import { escapeHtml, formatDuration, percent, toast } from "./utils.js";
import { trackEvent } from "./analytics.js";

const SIZE = 1080;
const PAD = 80;
const INNER = SIZE - PAD * 2;
const C = {
  bg: "#0b1220",
  surface: "#141f33",
  surface2: "#1c2a45",
  border: "#2a3b58",
  text: "#e7ecf5",
  muted: "#8d98af",
  faint: "#6b7690",
  blue: "#3fb8d6",
  green: "#4cbf9b",
  amber: "#dda24a",
  purple: "#a78bfa",
  red: "#ef6b73",
};
const AVATAR = [C.blue, C.green, C.amber, C.purple, C.red]; // cùng thứ tự với avatar ở trang Bảng xếp hạng
const DISPLAY = '"Space Grotesk", "Segoe UI", system-ui, sans-serif';
const BODY = '"IBM Plex Sans", "Segoe UI", system-ui, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';
const BUBBLE = "M7 3h10a5 5 0 0 1 5 5v5a5 5 0 0 1-5 5h-7l-4.2 3.4a.6.6 0 0 1-1-.47V17.6A5 5 0 0 1 2 13V8a5 5 0 0 1 5-5z";
const PROMPT = "M7.5 8l3 2.5-3 2.5M12.5 13h4";
const FLAME = "M12 1.5c.7 3.4 3 5.3 4.8 7.4C18.5 10.8 19.5 12.8 19.5 15.3a7.5 7.5 0 0 1-15 0c0-2.4 1-4.3 2.4-5.8.2 1.8 1.1 3 2.5 3.6-.3-4.1.8-8.6 2.6-11.6z";
const FLAME_CORE = "M12.3 12.2c1.4 1.5 2.9 2.8 2.9 4.9a3.2 3.2 0 0 1-6.4 0c0-1.5.8-2.6 1.7-3.4.1.9.6 1.6 1.3 1.8-.2-1.2.1-2.3.5-3.3z";
const CROWN = "M2 15h20l-1.7-11-5.3 4.6L12 1 9 8.6 3.7 4z"; // khung 24×16
const SITE_LABEL = SITE_URL.replace(/^https?:\/\//, "").replace(/\/$/, "");

// ---------- Vẽ ----------
const rankOf = (id) => getRank(id) || { name: id === "all" ? "Tổng hợp" : "", color: "mixed" };
const rankColor = (id) => ({ green: C.green, blue: C.blue, amber: C.amber, purple: C.purple })[rankOf(id).color] || C.blue;
const scoreColor = (p) => (p >= 70 ? C.green : p >= 50 ? C.amber : C.red);

function font(ctx, weight, size, family) {
  ctx.font = `${weight} ${size}px ${family}`;
}

// Cỡ chữ lớn nhất (≤ max) để text vừa maxWidth; đặt luôn ctx.font.
function fit(ctx, text, weight, max, family, maxWidth, min = 20) {
  let size = max;
  font(ctx, weight, size, family);
  while (size > min && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    font(ctx, weight, size, family);
  }
  return size;
}

// Cắt bớt text (thêm …) cho vừa maxWidth với font hiện tại.
function clip(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(s + "…").width > maxWidth) s = s.slice(0, -1);
  return s.trimEnd() + "…";
}

function wrap(ctx, text, maxWidth, maxLines = 2) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const rest = lines.slice(maxLines - 1).join(" ");
    lines.length = maxLines - 1;
    lines.push(clip(ctx, rest, maxWidth));
  }
  return lines;
}

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else {
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}

// Vẽ path SVG (toạ độ trong khung box×box) tại (x, y) với kích thước size.
function icon(ctx, d, x, y, size, box = 24, draw = (c) => c.fill(new Path2D(d))) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / box, size / box);
  draw(ctx);
  ctx.restore();
}

function spaced(ctx, text, x, y, spacing) {
  if ("letterSpacing" in ctx) {
    ctx.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    ctx.letterSpacing = "0px";
  } else ctx.fillText(text, x, y);
}

function initials(name) {
  const words = name.split(/[\s._-]+/).filter(Boolean);
  const s = words.length > 1 ? words[0][0] + words[1][0] : (words[0] || name).slice(0, 2);
  return s.toLocaleUpperCase("vi");
}
function avatarColor(name) {
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return AVATAR[h % AVATAR.length];
}

function avatar(ctx, name, cx, cy, r) {
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  if (name) {
    const color = avatarColor(name);
    ctx.fillStyle = color + "2e";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.fillStyle = color;
  } else {
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.border;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = C.muted;
  }
  font(ctx, 700, Math.round(r * 0.8), DISPLAY);
  ctx.textAlign = "center";
  ctx.fillText(name ? initials(name) : "?", cx, cy + r * 0.28);
  ctx.textAlign = "left";
}

// Nền, logo + "~/interview/<track>" ở trên, địa chỉ site ở dưới.
function frame(ctx, { trackId, glow }) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, SIZE, SIZE);
  const g1 = ctx.createRadialGradient(SIZE, 0, 0, SIZE, 0, SIZE * 0.95);
  g1.addColorStop(0, glow + "40");
  g1.addColorStop(1, glow + "00");
  ctx.fillStyle = g1;
  ctx.fillRect(0, 0, SIZE, SIZE);
  const g2 = ctx.createRadialGradient(0, SIZE, 0, 0, SIZE, SIZE * 0.7);
  g2.addColorStop(0, C.blue + "1f");
  g2.addColorStop(1, C.blue + "00");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, SIZE, SIZE);

  icon(ctx, BUBBLE, PAD, 76, 60, 24, (c) => {
    c.fillStyle = C.blue;
    c.fill(new Path2D(BUBBLE));
    c.strokeStyle = C.bg;
    c.lineWidth = 2;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.stroke(new Path2D(PROMPT));
  });
  ctx.fillStyle = C.muted;
  font(ctx, 400, 32, MONO);
  ctx.fillText(`~/interview/${trackId}`, PAD + 78, 118);

  ctx.fillStyle = C.border;
  ctx.fillRect(PAD, 968, INNER, 2);
  ctx.fillStyle = C.faint;
  font(ctx, 400, 28, MONO);
  ctx.fillText(SITE_LABEL, PAD, 1022);
  ctx.textAlign = "right";
  ctx.fillStyle = C.muted;
  font(ctx, 600, 28, DISPLAY);
  ctx.fillText("Mobile Interview", SIZE - PAD, 1022);
  ctx.textAlign = "left";
}

function eyebrow(ctx, text, color, y = 222) {
  ctx.fillStyle = color;
  font(ctx, 500, 28, MONO);
  spaced(ctx, text.toLocaleUpperCase("vi"), PAD, y, 3);
}

// "Flutter Senior": tên nền tảng màu xanh, rank theo màu rank; tự thu nhỏ cho vừa.
function trackRankTitle(ctx, trackName, rankId, y, max = 96) {
  const rName = rankOf(rankId).name;
  const full = rName ? `${trackName} ${rName}` : trackName;
  fit(ctx, full, 700, max, DISPLAY, INNER);
  ctx.fillStyle = C.text;
  ctx.fillText(trackName, PAD, y);
  if (rName) {
    ctx.fillStyle = rankColor(rankId);
    ctx.fillText(` ${rName}`, PAD + ctx.measureText(trackName).width, y);
  }
}

function ring(ctx, cx, cy, r, width, p, color) {
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.strokeStyle = C.surface2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  if (p > 0) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, p / 100));
    ctx.stroke();
  }
}

function stat(ctx, label, value, x, y, maxWidth, color = C.text) {
  ctx.fillStyle = C.faint;
  font(ctx, 500, 24, MONO);
  spaced(ctx, label.toLocaleUpperCase("vi"), x, y, 2);
  ctx.fillStyle = color;
  fit(ctx, value, 600, 46, DISPLAY, maxWidth);
  ctx.fillText(value, x, y + 54);
}

function verdictOf(p) {
  if (p >= 90) return ["Xuất sắc!", "Kiến thức rất chắc, sẵn sàng phỏng vấn."];
  if (p >= 70) return ["Làm tốt lắm!", "Ôn thêm vài chủ đề là ổn."];
  if (p >= 50) return ["Tạm ổn", "Đang tiến bộ, cố thêm chút nữa."];
  return ["Cần ôn thêm", "Làm nhiều sẽ nhớ lâu hơn."];
}

// d: { track, rank, mode, correct, total, duration, name, week, all }
function drawResult(ctx, d) {
  const track = getTrack(d.track);
  const p = percent(d.correct, d.total);
  const color = scoreColor(p);
  frame(ctx, { trackId: track.id, glow: rankColor(d.rank) });
  eyebrow(ctx, d.mode === "exam" ? "Kết quả thi thử" : "Kết quả luyện tập", rankColor(d.rank));
  trackRankTitle(ctx, track.name, d.rank, 318);

  const cx = PAD + 190;
  const cy = 590;
  ring(ctx, cx, cy, 168, 30, p, color);
  ctx.textAlign = "center";
  ctx.fillStyle = C.text;
  fit(ctx, `${d.correct}/${d.total}`, 700, 104, DISPLAY, 250);
  ctx.fillText(`${d.correct}/${d.total}`, cx, cy + 22);
  ctx.fillStyle = C.muted;
  font(ctx, 500, 36, MONO);
  ctx.fillText(`${p}%`, cx, cy + 78);
  ctx.textAlign = "left";

  const x = 560;
  const w = SIZE - PAD - x;
  const [title, sub] = verdictOf(p);
  ctx.fillStyle = color;
  fit(ctx, title, 700, 64, DISPLAY, w);
  ctx.fillText(title, x, 470);
  ctx.fillStyle = C.muted;
  font(ctx, 400, 30, BODY);
  wrap(ctx, sub, w, 2).forEach((line, i) => ctx.fillText(line, x, 520 + i * 40));
  const half = (w - 20) / 2;
  stat(ctx, "Thời gian", formatDuration(d.duration), x, 640, half);
  stat(ctx, "Mỗi câu", `${Math.max(1, Math.round(d.duration / Math.max(1, d.total)))} giây`, x + half + 20, 640, half);
  if (d.week) stat(ctx, "Bảng xếp hạng", `#${d.week} tuần này`, x, 750, w, C.amber);
  else stat(ctx, "Chế độ", d.mode === "exam" ? "Thi thử, đếm giờ" : "Luyện tập", x, 750, w);

  if (d.name) {
    avatar(ctx, d.name, PAD + 30, 880, 30);
    ctx.fillStyle = C.text;
    font(ctx, 600, 34, DISPLAY);
    ctx.fillText(clip(ctx, d.name, 520), PAD + 76, 892);
  }
  ctx.textAlign = "right";
  ctx.fillStyle = C.text;
  font(ctx, 500, 30, BODY);
  ctx.fillText("Bạn được mấy điểm? →", SIZE - PAD, 892);
  ctx.textAlign = "left";
}

// d: { track, days, active: Set<"YYYY-MM-DD">, known, quizzes, interviews }
function drawStreak(ctx, d) {
  const track = getTrack(d.track);
  frame(ctx, { trackId: track.id, glow: C.amber });
  eyebrow(ctx, "Chuỗi ngày học", C.amber);

  icon(ctx, FLAME, PAD - 10, 268, 250, 24, (c) => {
    const g = c.createLinearGradient(0, 2, 0, 23);
    g.addColorStop(0, "#f5c04a");
    g.addColorStop(1, C.red);
    c.fillStyle = g;
    c.fill(new Path2D(FLAME));
    c.fillStyle = "#ffe7a3";
    c.fill(new Path2D(FLAME_CORE));
  });
  const num = String(d.days);
  const g = ctx.createLinearGradient(0, 300, 0, 560);
  g.addColorStop(0, "#f5c04a");
  g.addColorStop(1, C.amber);
  ctx.fillStyle = g;
  fit(ctx, num, 700, 300, DISPLAY, INNER - 260);
  ctx.fillText(num, PAD + 270, 535);

  ctx.fillStyle = C.text;
  fit(ctx, "ngày học liên tiếp", 700, 68, DISPLAY, INNER);
  ctx.fillText("ngày học liên tiếp", PAD, 636);
  ctx.fillStyle = C.muted;
  font(ctx, 400, 32, BODY);
  ctx.fillText(clip(ctx, `Ôn phỏng vấn ${track.name} mỗi ngày, không bỏ buổi nào.`, INNER), PAD, 690);

  // 30 ngày gần nhất: 2 hàng × 15 ô, cũ nhất ở góc trên trái.
  const cols = 15;
  const cell = 50;
  const gap = (INNER - cols * cell) / (cols - 1);
  const today = todayKey();
  for (let i = 0; i < 30; i++) {
    const key = addDays(i - 29);
    const x = PAD + (i % cols) * (cell + gap);
    const y = 740 + Math.floor(i / cols) * (cell + 14);
    rrect(ctx, x, y, cell, cell, 10);
    ctx.fillStyle = d.active.has(key) ? C.amber : C.surface2;
    ctx.fill();
    if (key === today) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = C.text;
      ctx.stroke();
    }
  }
  ctx.fillStyle = C.muted;
  font(ctx, 500, 30, BODY);
  const parts = [];
  if (d.known) parts.push(`${d.known} câu đã thuộc`);
  if (d.quizzes) parts.push(`${d.quizzes} lượt quiz`);
  if (d.interviews) parts.push(`${d.interviews} buổi phỏng vấn thử`);
  ctx.fillText(clip(ctx, parts.length ? parts.join("  ·  ") : "Mỗi ngày một chút, đều đặn là thắng.", INNER), PAD, 916);
}

// Một bên trong thẻ thách đấu. e = { name, correct, total, duration } hoặc null (chỗ trống cho người nhận lời).
function side(ctx, e, x, y, w, h, { win, total }) {
  rrect(ctx, x, y, w, h, 28);
  ctx.fillStyle = e ? C.surface : C.bg + "00";
  ctx.fill();
  if (e) {
    ctx.lineWidth = win ? 4 : 2;
    ctx.strokeStyle = win ? C.green : C.border;
  } else {
    ctx.setLineDash([14, 10]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = C.border;
  }
  ctx.stroke();
  ctx.setLineDash([]);
  const cx = x + w / 2;
  if (win) {
    ctx.fillStyle = C.amber;
    icon(ctx, CROWN, cx - 30, y - 22, 60, 24);
  }
  avatar(ctx, e ? e.name : "", cx, y + 92, 52);
  ctx.textAlign = "center";
  ctx.fillStyle = e ? C.text : C.muted;
  font(ctx, 600, 36, DISPLAY);
  ctx.fillText(clip(ctx, e ? e.name : "Bạn?", w - 40), cx, y + 192);
  const score = e ? `${e.correct}/${e.total}` : `?/${total}`;
  ctx.fillStyle = e ? scoreColor(percent(e.correct, e.total)) : C.muted;
  fit(ctx, score, 700, 92, DISPLAY, w - 60);
  ctx.fillText(score, cx, y + 292);
  ctx.fillStyle = C.muted;
  font(ctx, 400, 28, MONO);
  ctx.fillText(e ? formatDuration(e.duration) : "--:--", cx, y + 336);
  ctx.textAlign = "left";
}

// d: { track, rank, total, me, opp, code, title } — opp = null: thẻ mời (chưa ai nhận lời).
function drawVersus(ctx, d) {
  const track = getTrack(d.track);
  const rName = rankOf(d.rank).name;
  frame(ctx, { trackId: track.id, glow: C.red });
  eyebrow(ctx, `Thách đấu 1v1 · ${track.name}${rName ? ` ${rName}` : ""}`, C.red);
  ctx.fillStyle = C.text;
  fit(ctx, d.title, 700, 84, DISPLAY, INNER);
  ctx.fillText(d.title, PAD, 314);

  const w = 400;
  const y = 384;
  const h = 370;
  const winMe = d.opp && d.me && cmp(d.me, d.opp) < 0;
  const winOpp = d.opp && d.me && cmp(d.opp, d.me) < 0;
  side(ctx, d.me, PAD, y, w, h, { win: winMe, total: d.total });
  side(ctx, d.opp, SIZE - PAD - w, y, w, h, { win: winOpp, total: d.total });
  ctx.beginPath();
  ctx.arc(SIZE / 2, y + h / 2, 50, 0, Math.PI * 2);
  ctx.fillStyle = C.red;
  ctx.fill();
  ctx.fillStyle = C.bg;
  font(ctx, 700, 40, DISPLAY);
  ctx.textAlign = "center";
  ctx.fillText("VS", SIZE / 2, y + h / 2 + 14);
  ctx.textAlign = "left";

  if (d.opp && d.me.answers && d.opp.answers) {
    // Từng câu: ô xanh = đúng, đỏ = sai.
    const rows = [d.me, d.opp];
    const n = d.me.answers.length;
    const labelW = 200;
    const gap = 8;
    const cell = Math.min(46, (INNER - labelW - gap * (n - 1)) / n);
    rows.forEach((e, r) => {
      const ry = 800 + r * 70;
      ctx.fillStyle = C.muted;
      font(ctx, 500, 26, BODY);
      ctx.fillText(clip(ctx, e.name, labelW - 20), PAD, ry + cell / 2 + 9);
      for (let i = 0; i < n; i++) {
        rrect(ctx, PAD + labelW + i * (cell + gap), ry, cell, cell, 8);
        const a = e.answers[i];
        ctx.fillStyle = a === "1" ? C.green : a === "0" ? C.red : C.surface2;
        ctx.fill();
      }
    });
  } else {
    ctx.fillStyle = C.text;
    font(ctx, 500, 34, BODY);
    ctx.fillText(clip(ctx, `${d.total} câu · cùng đề · 45 giây/câu`, INNER), PAD, 836);
    if (d.code) {
      ctx.fillStyle = C.muted;
      font(ctx, 400, 30, MONO);
      ctx.fillText("Mã phòng ", PAD, 900);
      const x = PAD + ctx.measureText("Mã phòng ").width;
      ctx.fillStyle = C.amber;
      font(ctx, 500, 34, MONO);
      spaced(ctx, d.code, x, 900, 6);
    }
  }
}

// Xếp hạng trong phòng: nhiều câu đúng hơn, rồi nhanh hơn.
export function cmp(a, b) {
  return b.correct - a.correct || a.duration - b.duration;
}

const DRAW = { result: drawResult, streak: drawStreak, versus: drawVersus };

async function loadFonts() {
  if (!document.fonts || !document.fonts.load) return;
  const sample = "Kết quả thi thử ngày học liên tiếp Thách đấu 0123456789 ?/→·";
  const specs = [`700 64px ${DISPLAY}`, `600 40px ${DISPLAY}`, `400 30px ${BODY}`, `500 30px ${BODY}`, `400 30px ${MONO}`, `500 30px ${MONO}`];
  await Promise.race([
    Promise.all(specs.map((s) => document.fonts.load(s, sample).catch(() => null))),
    new Promise((r) => setTimeout(r, 2500)), // offline chưa có font: vẽ bằng font hệ thống
  ]);
}

// Vẽ thẻ, trả về Blob PNG.
export async function renderCard(card) {
  await loadFonts();
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  ctx.textBaseline = "alphabetic";
  DRAW[card.kind](ctx, card);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
}

// ---------- Bảng chia sẻ ----------
const enc = encodeURIComponent;
const NETWORKS = [
  { id: "facebook", name: "Facebook", href: (text, url) => `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, copy: true },
  { id: "linkedin", name: "LinkedIn", href: (text, url) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`, copy: true },
  { id: "threads", name: "Threads", href: (text, url) => `https://www.threads.net/intent/post?text=${enc(`${text}\n${url}`)}` },
  { id: "x", name: "X", href: (text, url) => `https://twitter.com/intent/tweet?text=${enc(text)}&url=${enc(url)}` },
];

async function copyText(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
    return true;
  } catch (err) {
    window.prompt("Copy nội dung:", text);
    return false;
  }
}

// opts: { title, card, text, url, filename, event } — event dùng cho thống kê ("result", "streak", "challenge").
export function openShareSheet({ title, card, text, url, filename = "mobile-interview.png", event = "card" }) {
  const dialog = document.createElement("dialog");
  dialog.className = "share-sheet";
  dialog.setAttribute("aria-labelledby", "share-title");
  const canFiles = typeof navigator.canShare === "function";
  const canCopyImage = typeof window.ClipboardItem === "function" && navigator.clipboard && typeof navigator.clipboard.write === "function";
  dialog.innerHTML = `
    <div class="share-inner">
      <div class="share-head">
        <h2 id="share-title">${escapeHtml(title)}</h2>
        <button type="button" class="icon-btn" data-share="close" aria-label="Đóng">✕</button>
      </div>
      <div class="share-body">
        <div class="share-preview" data-slot="preview"><span class="muted small">Đang tạo ảnh...</span></div>
        <div class="share-side">
          <label class="share-label" for="share-text">Nội dung bài đăng <span class="muted">(sửa được)</span></label>
          <textarea id="share-text" class="input" rows="4">${escapeHtml(text)}</textarea>
          <div class="share-link">
            <input class="input" value="${escapeHtml(url)}" readonly aria-label="Link chia sẻ" />
            <button type="button" class="btn btn-ghost" data-share="link">Copy link</button>
          </div>
          <div class="share-actions">
            ${navigator.share ? `<button type="button" class="btn btn-primary" data-share="native" disabled>Chia sẻ…</button>` : ""}
            <button type="button" class="btn ${navigator.share ? "btn-ghost" : "btn-primary"}" data-share="download" disabled>Tải ảnh</button>
            ${canCopyImage ? `<button type="button" class="btn btn-ghost" data-share="copy-image" disabled>Copy ảnh</button>` : ""}
          </div>
          <div class="share-networks">
            ${NETWORKS.map((n) => `<button type="button" class="share-net net-${n.id}" data-net="${n.id}">${n.name}</button>`).join("")}
          </div>
          <p class="muted small">Facebook và LinkedIn chỉ nhận link: nội dung được copy sẵn để bạn dán vào bài, đính kèm ảnh vừa tải để bài nổi bật hơn.</p>
        </div>
      </div>
    </div>`;
  document.body.append(dialog);

  let blob = null;
  let objectUrl = null;
  const caption = () => dialog.querySelector("#share-text").value.trim();
  const full = () => `${caption()}\n${url}`;
  const file = () => new File([blob], filename, { type: "image/png" });

  renderCard(card)
    .then((png) => {
      blob = png;
      objectUrl = URL.createObjectURL(png);
      dialog.querySelector('[data-slot="preview"]').innerHTML = `<img src="${objectUrl}" alt="Ảnh chia sẻ: ${escapeHtml(title)}" width="540" height="540" />`;
      for (const btn of dialog.querySelectorAll("[data-share][disabled]")) btn.disabled = false;
      const native = dialog.querySelector('[data-share="native"]');
      if (native) native.textContent = canFiles && navigator.canShare({ files: [file()] }) ? "Chia sẻ ảnh…" : "Chia sẻ link…";
    })
    .catch(() => {
      dialog.querySelector('[data-slot="preview"]').innerHTML = `<span class="muted small">Trình duyệt không tạo được ảnh, bạn vẫn chia sẻ link được.</span>`;
      const native = dialog.querySelector('[data-share="native"]');
      if (native) {
        native.disabled = false;
        native.textContent = "Chia sẻ link…";
      }
    });

  async function act(kind) {
    trackEvent(`share/${event}/${kind}`, `Chia sẻ ${event} · ${kind}`);
    switch (kind) {
      case "close":
        return dialog.close();
      case "link":
        return copyText(url, "Đã copy link");
      case "download": {
        const a = document.createElement("a");
        a.href = objectUrl;
        a.download = filename;
        document.body.append(a);
        a.click();
        a.remove();
        return toast("Đã tải ảnh");
      }
      case "copy-image":
        try {
          await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
          return toast("Đã copy ảnh, dán (Ctrl/⌘ V) vào bài đăng");
        } catch (err) {
          return toast("Trình duyệt không cho copy ảnh, hãy tải ảnh về");
        }
      case "native": {
        const withFile = blob && canFiles && navigator.canShare({ files: [file()] });
        const data = withFile ? { files: [file()], title, text: full() } : { title, text: caption(), url };
        try {
          await navigator.share(data);
        } catch (err) {
          if (err && err.name === "AbortError") return;
          if (withFile) {
            // Một số ứng dụng từ chối ảnh: thử lại chỉ với link.
            try {
              await navigator.share({ title, text: caption(), url });
            } catch (e) {
              /* người dùng đóng bảng chia sẻ */
            }
          }
        }
      }
    }
  }

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) return dialog.close(); // bấm ra ngoài
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.share) return act(b.dataset.share);
    const net = NETWORKS.find((n) => n.id === b.dataset.net);
    if (!net) return;
    trackEvent(`share/${event}/${net.id}`, `Chia sẻ ${event} · ${net.name}`);
    if (net.copy) copyText(full(), "Đã copy nội dung, dán vào bài đăng nhé");
    window.open(net.href(caption(), url), "_blank", "noopener,width=680,height=720");
  });
  dialog.addEventListener("close", () => {
    dialog.remove();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  });
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
  return dialog;
}

// ---------- Chuỗi ngày học ----------
export function shareStreak(trackId) {
  const days = activity.streak();
  const marks = study.all();
  const known = Object.values(marks).filter((s) => s === "known").length;
  const track = getTrack(trackId) || TRACKS[0];
  openShareSheet({
    title: `Chia sẻ chuỗi ${days} ngày học`,
    event: "streak",
    filename: `chuoi-${days}-ngay.png`,
    url: SITE_URL,
    text: `🔥 ${days} ngày liên tiếp ôn phỏng vấn ${track.name} trên Mobile Interview${known ? `, ${known} câu đã thuộc` : ""}, chưa bỏ buổi nào! Ai đang chuẩn bị đi phỏng vấn mobile thì vào ôn cùng nhé 👇`,
    card: {
      kind: "streak",
      track: track.id,
      days,
      active: new Set(activity.days()),
      known,
      quizzes: quiz.data().history.length,
      interviews: interview.history().length,
    },
  });
}

// Thông báo nhỏ ở cuối màn hình khi chuỗi ngày học chạm mốc (7, 14, 21, 30...).
export function celebrateStreak(days, trackId) {
  document.querySelector(".celebrate")?.remove();
  const el = document.createElement("div");
  el.className = "celebrate";
  el.setAttribute("role", "status");
  el.innerHTML = `
    <span class="celebrate-icon" aria-hidden="true">🔥</span>
    <div class="celebrate-text"><strong>${days} ngày học liên tiếp!</strong><span>Giữ vững phong độ. Khoe thành tích với bạn bè nhé?</span></div>
    <button type="button" class="btn btn-primary" data-act="share">Chia sẻ</button>
    <button type="button" class="icon-btn" data-act="close" aria-label="Đóng">✕</button>`;
  document.body.append(el);
  requestAnimationFrame(() => el.classList.add("show"));
  const close = () => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 300);
  };
  const timer = setTimeout(close, 15000);
  el.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    clearTimeout(timer);
    close();
    if (b.dataset.act === "share") shareStreak(trackId);
  });
  trackEvent(`streak/${days}`, `Chuỗi ${days} ngày`);
}
