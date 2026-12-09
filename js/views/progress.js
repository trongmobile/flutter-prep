import { RANKS, getRank, questionsFor, allQuestions, allQuiz, topics, roadmap as roadmapData, currentTrack } from "../../data/index.js";
import { study, quiz, roadmap, activity, srs, interview, SRS_INTERVALS, exportAll, importAll, resetAll, todayKey } from "../store.js";
import { escapeHtml, percent, stackedBar, formatDate, formatDuration, confirmClick, interviewScope } from "../utils.js";
import { shareStreak } from "../sharecard.js";
import { trackMastery, focusTopics, masteryPct, LEVELS, DRILL_SIZE } from "../mastery.js";

const STREAK_SHARE_MIN = 3; // chuỗi từ 3 ngày mới hiện nút chia sẻ

const HEATMAP_WEEKS = 15;

export function mount(el) {
  const track = currentTrack();
  const trackIds = () => new Set(allQuestions().map((q) => q.id));

  function render() {
    const marks = study.all();
    const { history, stats } = quiz.data(track.id);
    const quizById = new Map(allQuiz().map((q) => [q.id, q]));
    const known = allQuestions().filter((q) => marks[q.id] === "known").length;

    let attempts = 0;
    let correct = 0;
    for (const [id, s] of Object.entries(stats)) {
      if (!quizById.has(id)) continue;
      attempts += s.c + s.w;
      correct += s.c;
    }

    const rankRows = RANKS.map((r) => {
      const qs = questionsFor(r.id);
      const k = qs.filter((q) => marks[q.id] === "known").length;
      const rv = qs.filter((q) => marks[q.id] === "review").length;
      const best = quiz.best(r.id, track.id);
      return `
        <div class="rank-row rank-${r.color}">
          <a class="rank-row-name" href="#/study/${r.id}">${escapeHtml(r.name)}</a>
          <div class="rank-row-bar">
            ${stackedBar(
              [
                { value: k, cls: "seg-known" },
                { value: rv, cls: "seg-review" },
              ],
              qs.length || 1,
              `${k} đã thuộc, ${rv} cần ôn lại`,
            )}
            <div class="bar-label"><span>${k} thuộc · ${rv} cần ôn · ${qs.length - k - rv} chưa ôn</span><span>${percent(k, qs.length)}%</span></div>
          </div>
          <div class="rank-row-best"><span class="muted">Quiz tốt nhất</span><strong>${best === null ? "—" : Math.round(best * 100) + "%"}</strong></div>
        </div>`;
    }).join("");

    const recent = history.slice(-15).reverse();
    const plan = roadmapData();
    const doneDays = plan ? roadmap.completed(plan.DAYS.length).size : 0;

    el.innerHTML = `
      <header class="view-head">
        <div class="eyebrow">tiến độ · ${escapeHtml(track.name)}</div>
        <h1>Tiến độ ${escapeHtml(track.name)} của bạn</h1>
        <p class="subtitle">Số liệu bên dưới tính riêng cho ${escapeHtml(track.name)}; đổi nền tảng ở menu để xem track khác. Dữ liệu chỉ lưu trên trình duyệt này, dùng "Sao lưu" để chuyển sang máy khác.</p>
      </header>

      <div class="tile-grid">
        <div class="tile${activity.streak() >= STREAK_SHARE_MIN ? " tile-share" : ""}"><span class="tile-value">${activity.streak()}</span><span class="tile-label">ngày học liên tiếp</span>${
          activity.streak() >= STREAK_SHARE_MIN ? `<button type="button" class="link-btn tile-action" data-action="share-streak">↗ Chia sẻ</button>` : ""
        }</div>
        <div class="tile"><span class="tile-value">${known}<small>/${allQuestions().length}</small></span><span class="tile-label">câu hỏi đã thuộc</span></div>
        <div class="tile"><span class="tile-value">${history.length}</span><span class="tile-label">lượt quiz</span></div>
        <div class="tile"><span class="tile-value">${attempts ? percent(correct, attempts) + "%" : "—"}</span><span class="tile-label">độ chính xác quiz</span></div>
        ${plan ? `<div class="tile"><span class="tile-value">${doneDays}<small>/${plan.DAYS.length}</small></span><span class="tile-label">ngày lộ trình</span></div>` : ""}
      </div>

      <section>
        <div class="section-head"><h2>Hoạt động ${HEATMAP_WEEKS} tuần gần đây</h2></div>
        <div class="card">${heatmap()}</div>
      </section>

      <section>
        <div class="section-head"><h2>Theo rank</h2></div>
        <div class="card rank-rows">${rankRows}</div>
      </section>

      <section>
        <div class="section-head"><h2>Lịch ôn tập</h2><a class="link-btn" href="#/review">Ôn hôm nay →</a></div>
        ${srsHtml()}
      </section>

      <section>
        <div class="section-head"><h2>Phỏng vấn thử</h2><a class="link-btn" href="#/interview">Phỏng vấn ngay →</a></div>
        ${interviewHtml()}
      </section>

      <section>
        <div class="section-head">
          <h2>Bản đồ lỗ hổng kiến thức</h2>
          <span class="section-sub">Gộp kết quả quiz và phần tự chấm khi ôn, ưu tiên lần làm gần nhất</span>
        </div>
        ${gapMapHtml()}
      </section>

      <section>
        <div class="section-head"><h2>Lịch sử quiz</h2></div>
        ${
          recent.length
            ? `<div class="table-wrap"><table class="history">
                <thead><tr><th>Thời gian</th><th>Rank</th><th>Chế độ</th><th>Điểm</th><th>Thời lượng</th></tr></thead>
                <tbody>${recent
                  .map((h) => {
                    const p = percent(h.correct, h.total);
                    const rank = h.rank === "all" ? "Tổng hợp" : h.rank === "mixed" ? (h.kind === "drill" ? "Phần hay sai" : h.kind === "jd" ? "Theo JD" : "Câu sai") : getRank(h.rank)?.name || h.rank;
                    return `<tr>
                      <td>${formatDate(h.ts)}</td>
                      <td>${escapeHtml(rank)}</td>
                      <td>${h.kind === "retry" ? "Làm lại" : h.kind === "drill" ? "Luyện phần yếu" : h.kind === "jd" ? "Ôn theo JD" : h.kind === "challenge" ? "Thách đấu" : h.mode === "exam" ? "Thi thử" : "Luyện tập"}</td>
                      <td><span class="score-pill ${p >= 70 ? "good" : p >= 50 ? "mid" : "low"}">${h.correct}/${h.total} · ${p}%</span></td>
                      <td>${formatDuration(h.duration)}</td>
                    </tr>`;
                  })
                  .join("")}</tbody>
              </table></div>`
            : `<div class="empty"><p>Chưa có lượt quiz nào.</p></div>`
        }
      </section>

      <section>
        <div class="section-head"><h2>Dữ liệu</h2></div>
        <div class="card data-actions">
          <div class="btn-row">
            <button type="button" class="btn btn-ghost" data-action="export">Sao lưu (tải file JSON)</button>
            <label class="btn btn-ghost file-btn">Khôi phục từ file<input type="file" accept="application/json,.json" data-action="import" /></label>
          </div>
          <p class="muted small" data-slot="data-msg" role="status"></p>
          <p class="muted small">Sao lưu, khôi phục và các nút xoá bên dưới áp dụng cho mọi nền tảng.</p>
          <div class="btn-row danger-row">
            <button type="button" class="btn btn-danger" data-action="reset-study">Xoá đánh dấu ôn luyện</button>
            <button type="button" class="btn btn-danger" data-action="reset-quiz">Xoá lịch sử quiz</button>
            <button type="button" class="btn btn-danger" data-action="reset-interview">Xoá lịch sử phỏng vấn thử</button>
            <button type="button" class="btn btn-danger" data-action="reset-all">Xoá toàn bộ tiến độ</button>
          </div>
        </div>
      </section>
    `;
  }

  // Mỗi chủ đề một ô, giữ thứ tự chủ đề của track để dễ so sánh qua các lần xem; màu theo mức độ vững.
  function gapMapHtml() {
    const mastery = trackMastery();
    if (!mastery.some((m) => m.weight > 0)) {
      return `<div class="empty"><p>Làm vài bài quiz hoặc ôn câu hỏi để hệ thống nhận diện chủ đề bạn còn hổng.</p>
        <div class="btn-row center"><a class="btn btn-primary" href="#/${track.id}/quiz">Làm quiz</a><a class="btn btn-ghost" href="#/${track.id}/review">Ôn hôm nay</a></div></div>`;
    }
    const focus = focusTopics(mastery);
    const name = (t) => escapeHtml(topics()[t]);
    const drill = focus.length
      ? `<div class="card drill-cta">
          <div><strong>🎯 Luyện riêng phần hay sai</strong>
          <p class="muted">${DRILL_SIZE} câu quiz tập trung vào chủ đề bạn sai nhiều nhất. Câu đang sai được hỏi lại trước, sau đó tới câu mới cùng chủ đề.</p>
          <div class="drill-topics">${focus.map((m) => `<span class="drill-topic lv-${m.level}">${name(m.topic)} · ${masteryPct(m.score)}</span>`).join("")}</div></div>
          <a class="btn btn-primary" href="#/${track.id}/quiz?drill=1">Luyện ${DRILL_SIZE} câu →</a>
        </div>`
      : `<p class="gap-note muted small">Chưa thấy chủ đề nào hổng rõ rệt 👏 Làm thêm quiz ở các ô chưa có dữ liệu để bản đồ đầy đủ hơn.</p>`;
    const cells = mastery
      .map((m) => {
        const parts = [];
        if (m.quizN) parts.push(`${m.quizN} quiz${m.quizWrong ? ` (${m.quizWrong} sai)` : ""}`);
        if (m.theoryN) parts.push(`${m.theoryN} tự chấm`);
        if (m.few) parts.push("ít dữ liệu");
        const meta = parts.length ? parts.join(" · ") : "Bấm để làm quiz chủ đề này";
        const pct = m.score === null ? 0 : Math.round(m.score * 100);
        const tip = `${topics()[m.topic]}: ${m.score === null ? "chưa có dữ liệu" : `${pct}% · ${LEVELS[m.level].label}`}. Bấm để làm quiz chủ đề này.`;
        return `<a class="gap-cell lv-${m.level}${m.few ? " few" : ""}" href="#/${track.id}/quiz?topic=${m.topic}" title="${escapeHtml(tip)}">
            <span class="gap-name">${name(m.topic)}</span>
            <span class="gap-score">${masteryPct(m.score)}<small>${LEVELS[m.level].label}</small></span>
            <span class="gap-meta">${escapeHtml(meta)}</span>
            <span class="gap-bar" aria-hidden="true"><span style="width:${pct}%"></span></span>
          </a>`;
      })
      .join("");
    const count = (lv) => mastery.filter((m) => m.level === lv).length;
    const legend = ["weak", "shaky", "solid", "none"]
      .map((lv) => `<span><i class="gap-swatch lv-${lv}"></i>${LEVELS[lv].label}${LEVELS[lv].range ? ` (${LEVELS[lv].range})` : ""} · ${count(lv)}</span>`)
      .join("");
    return `${drill}
      <div class="gap-map">${cells}</div>
      <div class="gap-legend">${legend}<span class="muted">Viền nét đứt: ít dữ liệu, kết quả còn dao động</span></div>`;
  }

  function srsHtml() {
    const ids = trackIds();
    const cards = Object.values(srs.cards(ids));
    if (!cards.length) {
      return `<div class="empty"><p>Chưa có câu nào trong lịch ôn. Đánh dấu câu hỏi hoặc bắt đầu <a href="#/review">Ôn hôm nay</a>.</p></div>`;
    }
    const due = srs.dueIds(todayKey(), ids).length;
    const week = srs.forecast(7, ids).reduce((sum, f) => sum + f.count, 0);
    const longTerm = cards.filter((c) => c.box >= 4).length;
    return `
      <div class="card srs-summary">
        <div class="srs-stats">
          <span><strong>${cards.length}</strong> câu trong lịch ôn</span>
          <span><strong>${due}</strong> đến hạn hôm nay</span>
          <span><strong>${week}</strong> trong 7 ngày tới</span>
          <span><strong>${longTerm}</strong> đã nhớ dài hạn (hộp 4+)</span>
        </div>
        <div class="box-grid compact">
          ${SRS_INTERVALS.map((d, i) => {
            const n = cards.filter((c) => c.box === i + 1).length;
            return `<div class="box-cell"><span class="box-name">Hộp ${i + 1}</span><span class="box-count">${n}</span><span class="box-days">${d} ngày</span></div>`;
          }).join("")}
        </div>
      </div>`;
  }

  function interviewHtml() {
    const list = interview.history(track.id).slice(-10).reverse();
    if (!list.length) return `<div class="empty"><p>Chưa có buổi phỏng vấn thử nào.</p><a class="btn btn-primary" href="#/interview">Phỏng vấn thử</a></div>`;
    return `<div class="table-wrap"><table class="history">
      <thead><tr><th>Thời gian</th><th>Rank</th><th>Số câu</th><th>Điểm tự chấm</th><th>Thời lượng</th></tr></thead>
      <tbody>${list
        .map((h) => {
          const p = percent(h.score, h.max);
          return `<tr><td>${formatDate(h.ts)}</td><td>${escapeHtml(interviewScope(h))}</td><td>${h.total}</td>
            <td><span class="score-pill ${p >= 70 ? "good" : p >= 50 ? "mid" : "low"}">${h.score}/${h.max} · ${p}%</span></td><td>${formatDuration(h.duration)}</td></tr>`;
        })
        .join("")}</tbody>
    </table></div>`;
  }

  function heatmap() {
    const days = new Set(activity.days());
    const end = new Date();
    // Cột cuối là tuần hiện tại; hàng = thứ (T2 → CN).
    const dow = (end.getDay() + 6) % 7;
    const start = new Date(end);
    start.setDate(end.getDate() - dow - (HEATMAP_WEEKS - 1) * 7);
    const today = todayKey(end);
    const cells = [];
    const d = new Date(start);
    for (let i = 0; i < HEATMAP_WEEKS * 7; i++) {
      const key = todayKey(d);
      const future = d > end && key !== today;
      cells.push(
        `<span class="hm-cell${days.has(key) ? " on" : ""}${key === today ? " today" : ""}${future ? " future" : ""}" title="${key}${days.has(key) ? " · có học" : ""}"></span>`,
      );
      d.setDate(d.getDate() + 1);
    }
    return `<div class="heatmap" style="--weeks:${HEATMAP_WEEKS}" role="img" aria-label="${days.size} ngày có hoạt động">${cells.join("")}</div>
      <div class="hm-legend"><span class="hm-cell"></span> không học <span class="hm-cell on"></span> có học</div>`;
  }

  function message(text) {
    const m = el.querySelector("[data-slot=data-msg]");
    if (m) m.textContent = text;
  }

  el.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || !el.contains(t)) return;
    switch (t.dataset.action) {
      case "share-streak":
        shareStreak(track.id);
        break;
      case "export": {
        const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: "application/json" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `interview-backup-${todayKey()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        message("Đã tải file sao lưu.");
        break;
      }
      case "reset-study":
        confirmClick(t, "Xoá đánh dấu ôn luyện", () => {
          study.reset();
          srs.reset();
          render();
        });
        break;
      case "reset-interview":
        confirmClick(t, "Xoá lịch sử phỏng vấn thử", () => {
          interview.reset();
          render();
        });
        break;
      case "reset-quiz":
        confirmClick(t, "Xoá lịch sử quiz", () => {
          quiz.reset();
          render();
        });
        break;
      case "reset-all":
        confirmClick(t, "Xoá toàn bộ tiến độ", () => {
          resetAll();
          render();
        });
        break;
    }
  });

  el.addEventListener("change", async (e) => {
    const input = e.target.closest("input[type=file]");
    if (!input || !input.files[0]) return;
    try {
      importAll(JSON.parse(await input.files[0].text()));
      render();
      message("Đã khôi phục tiến độ từ file.");
    } catch (err) {
      message("Không đọc được file: " + err.message);
    }
  });

  render();
}
