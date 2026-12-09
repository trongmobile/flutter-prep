// Cấp tốc trước buổi phỏng vấn. #/<track>/cram/<rank>: còn 24–48 giờ thì không cần lộ trình dài —
// ôn 15–20 câu tủ của rank (data/<track>/cram.js) kèm ý chính phải nhắc khi trả lời trong 30 giây,
// luyện nói 30 giây từng câu rồi tự đối chiếu ý chính, và rà checklist trước giờ G (data/checklist.js).
// Giờ phỏng vấn, kết quả luyện và checklist lưu ở store.cram.
import { RANKS, getRank, currentTrack, loadCram } from "../../data/index.js";
import { CHECKLIST } from "../../data/checklist.js";
import { cram as cramStore, study, prefs } from "../store.js";
import { escapeHtml, fmt, codeOf, topicTag, rankTag, docHtml, formatDuration, formatTimeLeft, percent, stackedBar, confirmClick, toast, link } from "../utils.js";
import { trackEvent } from "../analytics.js";

const DRILL_SECONDS = 30;
const HOUR = 3600e3;
const STATUS_LABEL = { ok: "Nói được", shaky: "Chưa chắc", new: "Chưa luyện" };

// Nên làm gì với thời gian còn lại. ms: thời gian tới giờ phỏng vấn (âm = đã qua), null = chưa đặt giờ.
function planFor(ms) {
  if (ms === null) return null;
  const h = ms / HOUR;
  if (h <= -3) return { past: true };
  if (h <= 0)
    return {
      title: "Đến giờ rồi!",
      steps: ["Hít thở sâu — bạn đã chuẩn bị rồi.", "Nghe hết câu hỏi, chưa rõ thì hỏi lại; nói ý chính trước rồi mới giải thích."],
    };
  if (h < 3) return { title: "Nước rút", steps: ["Chỉ lướt lại ý chính các câu <em>chưa chắc</em>.", "Rà mục <em>Hậu cần</em> trong checklist.", "Không học thêm kiến thức mới."] };
  if (h < 24)
    return {
      title: "Ngày cuối",
      steps: ["Luyện 30 giây lại các câu chưa chắc.", "Rà hết checklist, đọc to các câu mẫu vài lần.", "Chuẩn bị thiết bị / đường đi rồi ngủ sớm."],
    };
  if (h <= 48)
    return {
      title: "Còn 1–2 ngày",
      steps: ["Hôm nay: đọc hết câu tủ và ý chính, luyện 30 giây một lượt.", "Ngày mai: luyện lại câu chưa chắc, chuẩn bị câu chuyện của bạn, rà checklist."],
    };
  return {
    title: "Còn khá thời gian",
    steps: [
      `Ôn đều mỗi ngày với <a href="${link("review")}">Ôn hôm nay</a> và <a href="${link("interview")}">Phỏng vấn thử</a>.`,
      "Quay lại chế độ này trong 1–2 ngày cuối.",
    ],
  };
}

// Giá trị cho <input type="datetime-local"> từ Date (giờ máy).
function localInputValue(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const keysHtml = (keys) => `<ol class="cram-keys">${keys.map((k) => `<li>${fmt(k)}</li>`).join("")}</ol>`;

export function mount(el, params) {
  const track = currentTrack();
  const fallback = [prefs.get("cramRank"), prefs.get("interviewRank"), prefs.get("lastRank")].find((id) => getRank(id)) || "junior";
  let rank = params[0] && getRank(params[0]) ? params[0] : fallback;
  if (params[0] !== rank) {
    location.replace(link(`cram/${rank}`));
    return;
  }

  let data = null; // { [rankId]: câu tủ } của track
  let drill = null; // lượt luyện 30 giây đang diễn ra
  let ticker = null;
  let clock = null;
  let alive = true;
  const opened = new Set();
  const slot = (name) => el.querySelector(`[data-slot="${name}"]`);
  const items = () => (data && data[rank]) || [];
  const rankName = () => getRank(rank).name;
  const priority = (q) => items().indexOf(q) + 1;

  // ---------- Giờ phỏng vấn ----------
  function whenHtml() {
    const date = cramStore.when();
    const plan = planFor(date ? date - Date.now() : null);
    if (!plan) return `<p class="muted small">Đặt giờ phỏng vấn để xem còn bao lâu và nên ôn gì trong khoảng thời gian đó.</p>`;
    if (plan.past)
      return `<p class="muted">Buổi phỏng vấn đã qua — chúc bạn có kết quả tốt! Còn nhớ câu nào bị hỏi? <a href="#/community/new?type=question">Góp câu hỏi cho cộng đồng</a> để người sau ôn trúng hơn.</p>`;
    const ms = date - Date.now();
    return `
      <p class="cram-left">${ms > 0 ? `Còn <strong>${formatTimeLeft(ms)}</strong> tới buổi phỏng vấn` : `<strong>${plan.title}</strong>`}</p>
      ${ms > 0 ? `<div class="setup-label">Nên làm: ${plan.title}</div>` : ""}
      <ul class="cram-plan">${plan.steps.map((s) => `<li>${s}</li>`).join("")}</ul>`;
  }

  function updateWhen() {
    const s = slot("when");
    if (s) s.innerHTML = whenHtml();
    const clear = el.querySelector("[data-action=clear-at]");
    if (clear) clear.hidden = !cramStore.when();
  }

  // ---------- Tiến độ + nút luyện ----------
  function progressHtml() {
    const list = items();
    const marks = cramStore.data().marks;
    const ok = list.filter((q) => marks[q.id] === "ok").length;
    const shaky = list.filter((q) => marks[q.id] === "shaky").length;
    const pending = list.length - ok;
    const label = pending === list.length ? `Luyện ${list.length} câu` : pending ? `Luyện ${pending} câu còn lại` : `Luyện lại cả ${list.length} câu`;
    return `
      <section class="card drill-cta cram-cta">
        <div>
          <strong>Luyện nói 30 giây</strong>
          <p class="muted">Đọc câu hỏi, trả lời thành tiếng trong 30 giây, rồi đối chiếu ý chính và đánh dấu ý bạn đã nhắc. Nhắc đủ mọi ý thì câu được tính là <em>nói được</em>.</p>
          ${stackedBar(
            [
              { value: ok, cls: "seg-known" },
              { value: shaky, cls: "seg-review" },
            ],
            list.length || 1,
            `${ok} câu nói được, ${shaky} câu chưa chắc trên ${list.length} câu`,
          )}
          <div class="bar-label"><span>${ok} nói được · ${shaky} chưa chắc · ${list.length - ok - shaky} chưa luyện</span><span>${percent(ok, list.length)}%</span></div>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-action="drill" data-set="${pending ? "pending" : "all"}"${list.length ? "" : " disabled"}>⏱ ${label}</button>
          ${shaky && shaky < pending ? `<button type="button" class="btn btn-ghost" data-action="drill" data-set="shaky">Chỉ ${shaky} câu chưa chắc</button>` : ""}
          ${ok + shaky ? `<button type="button" class="link-btn subtle" data-action="reset-marks">Luyện lại từ đầu</button>` : ""}
        </div>
      </section>`;
  }

  // ---------- Danh sách câu tủ ----------
  function cardHtml(q, i, status) {
    const open = opened.has(q.id);
    const cls = status === "ok" ? " is-known" : status === "shaky" ? " is-review" : "";
    return `
      <article class="q-card cram-card${open ? " open" : ""}${cls}" data-id="${escapeHtml(q.id)}">
        <button type="button" class="q-head" data-action="toggle" aria-expanded="${open}">
          <span class="q-index">#${i + 1}</span>
          <span class="q-text">${fmt(q.q)}</span>
          <span class="q-side">${topicTag(q.topic)}<span class="q-status" aria-label="${STATUS_LABEL[status || "new"]}"></span></span>
        </button>
        <div class="q-answer"><div class="q-answer-clip"><div class="q-answer-inner">
          <div class="cram-keys-label">Ý chính phải nhắc · ~30 giây</div>
          ${keysHtml(q.keys)}
          <details class="cram-full">
            <summary>Xem đáp án đầy đủ</summary>
            <div class="answer-text">${fmt(q.a)}</div>
            ${codeOf(q)}
            ${docHtml(q)}
          </details>
          <div class="mark-row">
            <button type="button" class="mark-btn mark-known${status === "ok" ? " active" : ""}" data-action="mark" data-value="ok">✓ Nói được</button>
            <button type="button" class="mark-btn mark-review${status === "shaky" ? " active" : ""}" data-action="mark" data-value="shaky">↻ Chưa chắc</button>
            <button type="button" class="feedback-link" data-action="drill-one">⏱ Luyện 30 giây câu này</button>
          </div>
        </div></div></div>
      </article>`;
  }

  function listHtml() {
    const list = items();
    const marks = cramStore.data().marks;
    const allOpen = list.length > 0 && list.every((q) => opened.has(q.id));
    if (!list.length) return `<div class="empty"><p>Rank này chưa có bộ câu tủ. Hãy chọn rank khác.</p></div>`;
    return `
      <div class="section-head">
        <h2>${list.length} câu tủ ${escapeHtml(track.name)} ${escapeHtml(rankName())}</h2>
        <button type="button" class="link-btn" data-action="toggle-all">${allOpen ? "Thu gọn tất cả" : "Mở tất cả ý chính"}</button>
      </div>
      <p class="muted small cram-note">Xếp theo mức hay được hỏi — gấp quá thì ôn từ trên xuống. Câu nào đã chắc thì bấm <em>Nói được</em>.</p>
      <div class="q-list">${list.map((q, i) => cardHtml(q, i, marks[q.id])).join("")}</div>`;
  }

  // ---------- Checklist trước giờ G ----------
  const withTrack = (s) => s.replace(/\{track\}/g, track.name);
  // Câu mẫu: [chỗ tự điền] được tô khác màu.
  const sayHtml = (s) => fmt(withTrack(s)).replace(/\[([^\]]+)\]/g, '<span class="fill">[$1]</span>');

  function checklistHtml() {
    const checks = cramStore.data().checks;
    const groups = CHECKLIST.map((g) => ({ ...g, items: g.items.filter((it) => !it.ranks || it.ranks.includes(rank)) }));
    const all = groups.flatMap((g) => g.items);
    const done = all.filter((it) => checks[it.id]).length;
    const itemHtml = (it) => {
      const on = !!checks[it.id];
      const example = it.examples && it.examples[track.id];
      return `
        <li class="check-item${on ? " done" : ""}">
          <label class="check-label"><input type="checkbox" data-check="${escapeHtml(it.id)}"${on ? " checked" : ""} /><span>${fmt(withTrack(it.text))}</span></label>
          ${it.say ? `<p class="check-extra"><span class="check-extra-label">Câu mẫu</span>${sayHtml(it.say)}</p>` : ""}
          ${example ? `<p class="check-extra"><span class="check-extra-label">Ví dụ ${escapeHtml(track.name)}</span>${fmt(example)}</p>` : ""}
          ${it.tip ? `<p class="check-extra"><span class="check-extra-label">Lưu ý</span>${fmt(withTrack(it.tip))}</p>` : ""}
        </li>`;
    };
    return `
      <div class="section-head">
        <h2>Checklist trước giờ G</h2>
        <span class="section-sub">${done}/${all.length} mục đã xong${
          done ? ` · <button type="button" class="link-btn" data-action="clear-checks">Bỏ tick tất cả</button>` : ""
        }</span>
      </div>
      <div class="check-groups">
        ${groups
          .map(
            (g) => `
          <div class="card check-group">
            <h3>${escapeHtml(g.title)}</h3>
            <p class="muted small">${escapeHtml(g.desc)}</p>
            <ul class="check-list">${g.items.map(itemHtml).join("")}</ul>
          </div>`,
          )
          .join("")}
      </div>`;
  }

  // ---------- Trang chính ----------
  function renderPage() {
    drill = null;
    const date = cramStore.when();
    el.innerHTML = `
      <header class="view-head">
        <div class="eyebrow">cấp tốc · ${escapeHtml(track.name)}</div>
        <h1>Cấp tốc trước buổi phỏng vấn</h1>
        <p class="subtitle">Còn 24–48 giờ thì không cần lộ trình dài. Ôn ${items().length} câu tủ ${escapeHtml(track.name)} ${escapeHtml(rankName())} — mỗi câu kèm ý chính phải nhắc trong 30 giây — rồi rà checklist trước giờ G.</p>
      </header>
      <div class="cram-top">
        <section class="card cram-when">
          <div class="cram-when-row">
            <label class="setup-label" for="cram-at">Giờ phỏng vấn</label>
            <input type="datetime-local" id="cram-at" class="input cram-at" data-control="at" value="${date ? localInputValue(date) : ""}" />
            <button type="button" class="link-btn subtle" data-action="clear-at"${date ? "" : " hidden"}>Xoá</button>
          </div>
          <div data-slot="when">${whenHtml()}</div>
        </section>
        <section class="card cram-rank">
          <div class="setup-label">Rank ứng tuyển</div>
          <div class="chips" role="group" aria-label="Rank ứng tuyển">
            ${RANKS.map((r) => {
              const on = r.id === rank;
              return `<button type="button" class="chip rank-${r.color}${on ? " active" : ""}" data-rank="${r.id}" aria-pressed="${on}">${escapeHtml(r.name)} <span class="count">${(data[r.id] || []).length}</span></button>`;
            }).join("")}
          </div>
          <p class="muted small">Đổi nền tảng ở ô chọn trên cùng. Nhiều thời gian hơn? <a href="${link(`study/${rank}`)}">Xem cả ngân hàng câu hỏi</a>.</p>
        </section>
      </div>
      <div data-slot="progress">${progressHtml()}</div>
      <section data-slot="list">${listHtml()}</section>
      <section data-slot="checklist" class="cram-checklist">${checklistHtml()}</section>`;
  }

  function refreshMarks(focusSelector) {
    slot("progress").innerHTML = progressHtml();
    slot("list").innerHTML = listHtml();
    if (focusSelector) el.querySelector(focusSelector)?.focus();
  }

  // ---------- Luyện 30 giây ----------
  function startDrill(list) {
    if (!list.length) return;
    clearInterval(ticker);
    drill = { list, index: 0, phase: "ready", checked: new Set(), results: [] };
    trackEvent("cram/drill", "Luyện 30 giây (Cấp tốc)");
    renderDrill();
    window.scrollTo(0, 0);
  }

  function verdictHtml(q) {
    const n = q.keys.length;
    const c = drill.checked.size;
    return c === n
      ? `Nhắc đủ ${n}/${n} ý → tính là <strong class="is-ok">nói được</strong>`
      : `Nhắc ${c}/${n} ý → tính là <strong>chưa chắc</strong>, sẽ được gợi ý luyện lại`;
  }

  function renderDrill() {
    const q = drill.list[drill.index];
    const n = drill.list.length;
    const { phase } = drill;
    let body;
    if (phase === "ready") {
      body = `
        <p class="muted center-text">Trả lời thành tiếng trong ${DRILL_SECONDS} giây — chỉ cần nói đủ ý chính, chưa cần giải thích dài.</p>
        <div class="btn-row center">
          <button type="button" class="btn btn-primary btn-lg" data-action="begin">▶ Bắt đầu ${DRILL_SECONDS} giây</button>
          <button type="button" class="btn btn-ghost" data-action="reveal">Xem ý chính luôn</button>
        </div>`;
    } else if (phase === "answering") {
      body = `
        <div class="answer-live">
          <div class="time-bar"><span data-slot="timebar" style="width:100%"></span></div>
          <p class="muted center-text">Đang tính giờ — nói thành tiếng như đang ngồi trước người phỏng vấn.</p>
          <div class="btn-row center"><button type="button" class="btn btn-primary btn-lg" data-action="reveal">Trả lời xong</button></div>
        </div>`;
    } else {
      body = `
        <div class="answer-review">
          <div class="setup-label">Bạn đã nhắc tới ý nào? <span class="muted">— bấm để đánh dấu</span></div>
          <div class="key-checks" role="group" aria-label="Ý chính phải nhắc">
            ${q.keys
              .map((k, i) => {
                const on = drill.checked.has(i);
                return `<button type="button" class="key-check${on ? " on" : ""}" data-key="${i}" aria-pressed="${on}"><span class="key-box" aria-hidden="true"></span><span class="key-text">${fmt(k)}</span><kbd>${i + 1}</kbd></button>`;
              })
              .join("")}
          </div>
          <details class="cram-full">
            <summary>Xem đáp án đầy đủ</summary>
            <div class="answer-text">${fmt(q.a)}</div>
            ${codeOf(q)}
            ${docHtml(q)}
          </details>
          <p class="cram-verdict" data-slot="verdict" role="status">${verdictHtml(q)}</p>
          <div class="btn-row center"><button type="button" class="btn btn-primary btn-lg" data-action="next">${drill.index < n - 1 ? "Câu tiếp →" : "Xem kết quả"}</button></div>
        </div>`;
    }
    el.innerHTML = `
      <div class="quiz-top">
        <button type="button" class="link-btn" data-action="stop">✕ Dừng</button>
        <div class="quiz-progress">
          <div class="progress-track slim"><div class="progress-fill" style="width:${((drill.index + (phase === "reveal" ? 1 : 0)) / n) * 100}%"></div></div>
          <span class="muted">Câu ${drill.index + 1}/${n}</span>
        </div>
        ${phase === "answering" ? `<span class="quiz-timer" data-slot="timer">${formatDuration(DRILL_SECONDS)}</span>` : ""}
      </div>
      <article class="quiz-card interview-card cram-drill">
        <div class="quiz-tags"><span class="tag">Câu tủ #${priority(q)}</span>${rankTag(q.rank)}${topicTag(q.topic)}</div>
        <h2 class="interview-q">${fmt(q.q)}</h2>
        ${body}
      </article>
      <p class="kbd-hint">Phím tắt: <kbd>Enter</kbd> bắt đầu / trả lời xong / câu tiếp · <kbd>1</kbd>–<kbd>${Math.max(2, q.keys.length)}</kbd> đánh dấu ý đã nhắc</p>`;
  }

  function begin() {
    drill.phase = "answering";
    const deadline = Date.now() + DRILL_SECONDS * 1000;
    renderDrill();
    ticker = setInterval(() => {
      const left = (deadline - Date.now()) / 1000;
      const t = slot("timer");
      const bar = slot("timebar");
      if (t) {
        t.textContent = formatDuration(left);
        t.classList.toggle("urgent", left <= 5);
      }
      if (bar) bar.style.width = `${Math.max(0, (left / DRILL_SECONDS) * 100)}%`;
      if (left <= 0) reveal();
    }, 200);
  }

  function reveal() {
    clearInterval(ticker);
    ticker = null;
    drill.phase = "reveal";
    renderDrill();
  }

  function toggleKey(i) {
    const q = drill.list[drill.index];
    if (i < 0 || i >= q.keys.length) return;
    if (!drill.checked.delete(i)) drill.checked.add(i);
    const btn = el.querySelector(`.key-check[data-key="${i}"]`);
    if (btn) {
      btn.classList.toggle("on", drill.checked.has(i));
      btn.setAttribute("aria-pressed", String(drill.checked.has(i)));
    }
    slot("verdict").innerHTML = verdictHtml(q);
  }

  function next() {
    const q = drill.list[drill.index];
    const status = drill.checked.size === q.keys.length ? "ok" : "shaky";
    cramStore.mark(q.id, status);
    drill.results.push({ item: q, status });
    if (drill.index < drill.list.length - 1) {
      drill.index++;
      drill.phase = "ready";
      drill.checked = new Set();
      renderDrill();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else renderSummary();
  }

  function renderSummary() {
    drill.phase = "summary";
    const { results } = drill;
    const ok = results.filter((r) => r.status === "ok").length;
    const shaky = results.filter((r) => r.status === "shaky");
    const p = percent(ok, results.length);
    const verdict =
      p >= 80 ? "Rất tốt — bạn đã nắm chắc phần lớn câu tủ!" : p >= 50 ? "Khá ổn — luyện thêm các câu chưa chắc nhé." : "Cần thêm một lượt — đọc kỹ ý chính rồi luyện lại.";
    el.innerHTML = `
      <section class="card result-hero">
        <div class="score-ring" style="--p:${p}">
          <span class="score-num">${ok}/${results.length}</span>
          <span class="score-pct">${p}%</span>
        </div>
        <div class="result-info">
          <div class="eyebrow">luyện 30 giây · ${escapeHtml(track.name)} ${escapeHtml(rankName())}</div>
          <h1>${verdict}</h1>
          <p class="muted">${
            shaky.length
              ? `${shaky.length} câu chưa chắc — ý chính của chúng ở ngay bên dưới, đọc lại rồi luyện thêm lượt nữa.`
              : "Bạn nói đủ ý chính ở mọi câu. Rà checklist trước giờ G là xong!"
          }</p>
          <div class="btn-row">
            ${shaky.length ? `<button type="button" class="btn btn-primary" data-action="drill-again">Luyện lại ${shaky.length} câu chưa chắc</button>` : ""}
            <button type="button" class="btn ${shaky.length ? "btn-ghost" : "btn-primary"}" data-action="stop">Về câu tủ & checklist</button>
            ${shaky.length ? `<button type="button" class="btn btn-ghost" data-action="to-review">+ Thêm vào Ôn hôm nay</button>` : ""}
          </div>
        </div>
      </section>
      <section>
        <div class="section-head"><h2>Từng câu</h2><a class="link-btn" href="${link("interview")}">Phỏng vấn thử đầy đủ →</a></div>
        ${results
          .map(
            ({ item: q, status }) => `
          <article class="review-card ${status === "ok" ? "ok" : "bad"}">
            <div class="review-head">
              <span class="review-num">#${priority(q)}</span>${topicTag(q.topic)}
              <span class="review-verdict">${STATUS_LABEL[status]}</span>
            </div>
            <a class="quiz-q small q-link" href="#/q/${encodeURIComponent(q.id)}">${fmt(q.q)}</a>
            ${status === "shaky" ? keysHtml(q.keys) : ""}
          </article>`,
          )
          .join("")}
      </section>`;
    window.scrollTo(0, 0);
  }

  function stopDrill() {
    clearInterval(ticker);
    ticker = null;
    renderPage();
    window.scrollTo(0, 0);
  }

  // ---------- Sự kiện ----------
  el.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || !el.contains(t) || t.disabled) return;
    if (t.dataset.rank) {
      rank = t.dataset.rank;
      prefs.set("cramRank", rank);
      opened.clear();
      history.replaceState(null, "", link(`cram/${rank}`));
      renderPage();
      el.querySelector(`[data-rank="${rank}"]`)?.focus();
      return;
    }
    if (t.dataset.key !== undefined) return toggleKey(Number(t.dataset.key));
    const card = t.closest(".cram-card");
    const item = card && items().find((q) => q.id === card.dataset.id);
    switch (t.dataset.action) {
      case "toggle": {
        if (!opened.delete(item.id)) opened.add(item.id);
        card.classList.toggle("open", opened.has(item.id));
        t.setAttribute("aria-expanded", String(opened.has(item.id)));
        return;
      }
      case "toggle-all": {
        const allOpen = items().every((q) => opened.has(q.id));
        opened.clear();
        if (!allOpen) items().forEach((q) => opened.add(q.id));
        slot("list").innerHTML = listHtml();
        return;
      }
      case "mark": {
        const value = cramStore.data().marks[item.id] === t.dataset.value ? null : t.dataset.value;
        cramStore.mark(item.id, value);
        return refreshMarks(`.cram-card[data-id="${CSS.escape(item.id)}"] [data-value="${t.dataset.value}"]`);
      }
      case "drill": {
        const marks = cramStore.data().marks;
        const set = t.dataset.set;
        return startDrill(items().filter((q) => (set === "shaky" ? marks[q.id] === "shaky" : set === "pending" ? marks[q.id] !== "ok" : true)));
      }
      case "drill-one":
        return startDrill([item]);
      case "reset-marks":
        return confirmClick(t, "Luyện lại từ đầu", () => {
          cramStore.clearMarks(items().map((q) => q.id));
          refreshMarks();
        });
      case "clear-at":
        cramStore.setAt("");
        el.querySelector("[data-control=at]").value = "";
        return updateWhen();
      case "clear-checks":
        return confirmClick(t, "Bỏ tick tất cả", () => {
          cramStore.clearChecks();
          slot("checklist").innerHTML = checklistHtml();
        });
      case "begin":
        return begin();
      case "reveal":
        return reveal();
      case "next":
        return next();
      case "stop":
        return stopDrill();
      case "drill-again":
        return startDrill(drill.results.filter((r) => r.status === "shaky").map((r) => r.item));
      case "to-review": {
        const shaky = drill.results.filter((r) => r.status === "shaky");
        for (const r of shaky) study.set(r.item.id, "review");
        t.disabled = true;
        t.textContent = "✓ Đã thêm vào Ôn hôm nay";
        toast(`Đã thêm ${shaky.length} câu vào Ôn hôm nay`);
        return;
      }
    }
  });

  el.addEventListener("change", (e) => {
    const target = e.target;
    if (target.dataset.control === "at") {
      // Chỉ cập nhật phần chữ: vẽ lại ô nhập sẽ làm mất vị trí con trỏ khi đang gõ từng phần ngày giờ.
      cramStore.setAt(target.value);
      return updateWhen();
    }
    if (target.dataset.check) {
      cramStore.setCheck(target.dataset.check, target.checked);
      slot("checklist").innerHTML = checklistHtml();
      el.querySelector(`[data-check="${CSS.escape(target.dataset.check)}"]`)?.focus();
    }
  });

  function onKey(e) {
    if (!drill || drill.phase === "summary" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.closest("input, textarea, select, summary")) return;
    if (e.key === "Enter" && !e.target.closest("button, a")) {
      e.preventDefault();
      if (drill.phase === "ready") begin();
      else if (drill.phase === "answering") reveal();
      else next();
    } else if (drill.phase === "reveal" && /^[1-9]$/.test(e.key)) {
      e.preventDefault();
      toggleKey(Number(e.key) - 1);
    }
  }
  document.addEventListener("keydown", onKey);

  // Cập nhật thời gian còn lại mỗi 30 giây (chỉ phần chữ, không vẽ lại ô nhập giờ).
  clock = setInterval(() => {
    if (!drill) updateWhen();
  }, 30000);

  el.innerHTML = `<p class="loading">Đang tải câu tủ…</p>`;
  loadCram(track.id).then(
    (d) => {
      if (!alive) return;
      data = d;
      renderPage();
    },
    () => {
      if (!alive) return;
      el.innerHTML = `<div class="empty"><p>Không tải được bộ câu tủ. Kiểm tra kết nối mạng rồi tải lại trang.</p></div>`;
    },
  );

  return {
    destroy() {
      alive = false;
      clearInterval(ticker);
      clearInterval(clock);
      document.removeEventListener("keydown", onKey);
    },
  };
}
