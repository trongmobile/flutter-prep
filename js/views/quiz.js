import { RANKS, getRank, getTrack, quizFor, allQuiz, topics, currentTrack } from "../../data/index.js";
import { quiz as quizStore, prefs, jdLists } from "../store.js";
import { escapeHtml, fmt, codeOf, topicTag, rankTag, shuffle, percent, formatDuration, docHtml, creditHtml, shareItem, toast } from "../utils.js";
import { RANKED_COUNT, NICK_MAX, leaderboardEnabled, isRankedRun, currentPlayer, setNickname, submitScore } from "../leaderboard.js";
import { nickForm, boardHref, boardName, avatar } from "./leaderboard.js";
import {
  CHALLENGE_COUNT,
  CHALLENGE_MIN,
  CHALLENGE_MAX,
  challengeEnabled,
  normalizeCode,
  challengeUrl,
  tryUrl,
  savedName,
  useName,
  createChallenge,
  fetchChallenge,
  submitChallenge,
  roomCreator,
  roomMe,
} from "../challenge.js";
import { openShareSheet, cmp } from "../sharecard.js";
import { trackEvent } from "../analytics.js";
import { DRILL_SIZE, weakDrill, drillFocus, trackMastery, masteryPct } from "../mastery.js";
import { JD_QUIZ_SIZE, jdQuiz, listReport } from "../jd.js";

const COUNTS = [10, 20, 30, 0]; // 0 = tất cả
const SECONDS_PER_QUESTION = 45; // bảng xếp hạng kiểm tra thời gian theo số này (lb_submit)
const LETTERS = ["A", "B", "C", "D"];

export function mount(el, _params, query) {
  const validRank = (r) => r === "all" || !!getRank(r);
  const setup = {
    rank: validRank(query.rank) ? query.rank : validRank(prefs.get("quizRank")) ? prefs.get("quizRank") : "all",
    topics: new Set(query.topic && topics()[query.topic] ? [query.topic] : []),
    count: Number(prefs.get("quizCount", 10)),
    mode: prefs.get("quizMode") === "exam" ? "exam" : "practice",
  };
  if (!COUNTS.includes(setup.count)) setup.count = 10;

  let session = null; // phiên làm bài hiện tại
  let result = null; // kết quả sau khi nộp
  let reviewFilter = "all";
  let timer = null;
  // Phòng thách đấu đang mở (#/<track>/challenge/<mã>): { code, status, room, questions, error, draft, nameError }
  let challenge = null;
  let alive = true;

  // ---------- Màn hình thiết lập ----------
  function pool() {
    const base = quizFor(setup.rank);
    return setup.topics.size ? base.filter((q) => setup.topics.has(q.topic)) : base;
  }
  function wrongPool() {
    const ids = new Set(quizStore.wrongIds());
    return allQuiz().filter((q) => ids.has(q.id));
  }

  function renderSetup() {
    const base = quizFor(setup.rank);
    const topicsAvailable = Object.keys(topics()).filter((t) => base.some((q) => q.topic === t));
    for (const t of [...setup.topics]) if (!topicsAvailable.includes(t)) setup.topics.delete(t);
    const available = pool().length;
    const wrong = wrongPool().length;
    const focus = drillFocus();
    const jdSaved = jdLists.all(currentTrack().id);
    const jdReady = jdSaved.length ? listReport(jdSaved[0]) : null;
    const take = setup.count ? Math.min(setup.count, available) : available;
    const ranked = isRankedRun({ mode: setup.mode, kind: "normal", topicCount: setup.topics.size, total: take });
    const canRank = leaderboardEnabled() && base.length >= RANKED_COUNT;

    el.innerHTML = `
      <header class="view-head">
        <div class="eyebrow">quiz · trắc nghiệm</div>
        <h1>Làm quiz ${escapeHtml(currentTrack().name)}</h1>
        <p class="subtitle">Chọn rank, chủ đề và số câu. Thứ tự câu hỏi và đáp án được xáo trộn mỗi lần làm.</p>
      </header>

      <div class="card setup">
        <div class="setup-row">
          <div class="setup-label">Rank</div>
          <div class="chips">
            <button type="button" class="chip${setup.rank === "all" ? " active" : ""}" data-rank="all" aria-pressed="${setup.rank === "all"}">Tổng hợp <span class="count">${allQuiz().length}</span></button>
            ${RANKS.map(
              (r) =>
                `<button type="button" class="chip rank-${r.color}${setup.rank === r.id ? " active" : ""}" data-rank="${r.id}" aria-pressed="${setup.rank === r.id}">${escapeHtml(r.name)} <span class="count">${quizFor(r.id).length}</span></button>`,
            ).join("")}
          </div>
        </div>

        <div class="setup-row">
          <div class="setup-label">Chủ đề <span class="muted">(bỏ trống = tất cả)</span></div>
          <div class="chips">
            ${topicsAvailable
              .map((t) => {
                const n = base.filter((q) => q.topic === t).length;
                const on = setup.topics.has(t);
                return `<button type="button" class="chip${on ? " active" : ""}" data-topic="${t}" aria-pressed="${on}">${escapeHtml(topics()[t])} <span class="count">${n}</span></button>`;
              })
              .join("")}
          </div>
        </div>

        <div class="setup-row">
          <div class="setup-label">Số câu</div>
          <div class="seg" role="group" aria-label="Số câu">
            ${COUNTS.map(
              (n) =>
                `<button type="button" data-count="${n}" class="${setup.count === n ? "active" : ""}" aria-pressed="${setup.count === n}">${n || "Tất cả"}</button>`,
            ).join("")}
          </div>
        </div>

        <div class="setup-row">
          <div class="setup-label">Chế độ</div>
          <div class="mode-grid">
            <button type="button" class="mode-card${setup.mode === "practice" ? " active" : ""}" data-mode="practice" aria-pressed="${setup.mode === "practice"}">
              <strong>Luyện tập</strong><span>Hiện đúng/sai và giải thích ngay sau mỗi câu.</span>
            </button>
            <button type="button" class="mode-card${setup.mode === "exam" ? " active" : ""}" data-mode="exam" aria-pressed="${setup.mode === "exam"}">
              <strong>Thi thử</strong><span>Đếm ngược ${SECONDS_PER_QUESTION}s/câu, chỉ chấm điểm khi nộp bài.${
                canRank ? ` Đề ${RANKED_COUNT} câu được tính vào bảng xếp hạng.` : ""
              }</span>
            </button>
          </div>
          ${
            canRank && setup.mode === "exam"
              ? ranked
                ? `<p class="ranked-hint on">✓ Bài này được tính vào <a href="${boardHref(setup.rank)}">bảng xếp hạng ${escapeHtml(boardName(setup.rank))}</a>.</p>`
                : `<p class="ranked-hint">Muốn lên bảng xếp hạng? Làm đề chuẩn ${RANKED_COUNT} câu, không lọc chủ đề.
                    <button type="button" class="link-btn" data-action="ranked-setup">Chọn đề chuẩn</button></p>`
              : ""
          }
        </div>

        <div class="setup-foot">
          <span class="muted">${available ? `Sẽ làm <strong>${take}</strong> / ${available} câu phù hợp` : "Không có câu nào phù hợp bộ lọc"}${
            setup.mode === "exam" && take ? ` · thời gian ${formatDuration(take * SECONDS_PER_QUESTION)}` : ""
          }</span>
          <button type="button" class="btn btn-primary" data-action="start" ${available ? "" : "disabled"}>Bắt đầu →</button>
        </div>
      </div>

      ${
        challengeEnabled()
          ? `<div class="card ch-cta">
              <div><strong>⚔️ Thách đấu bạn bè</strong>
              <p class="muted">Làm ${Math.min(CHALLENGE_COUNT, available)} câu ở chế độ Thi thử với rank và chủ đề đã chọn, rồi gửi link để bạn bè, đồng nghiệp làm cùng đề và so điểm với bạn.</p></div>
              <button type="button" class="btn btn-primary" data-action="start-challenge" ${available >= CHALLENGE_MIN ? "" : "disabled"}>⚔️ Tạo đề thách đấu</button>
            </div>`
          : ""
      }

      ${
        focus.length
          ? `<div class="card drill-cta">
              <div><strong>🎯 Luyện riêng phần hay sai</strong>
              <p class="muted">${DRILL_SIZE} câu tập trung vào chủ đề bạn sai nhiều nhất, ưu tiên câu đang sai.
                <a href="#/${currentTrack().id}/progress">Xem bản đồ lỗ hổng</a></p>
              <div class="drill-topics">${focus.map((m) => `<span class="drill-topic lv-${m.level}">${escapeHtml(topics()[m.topic])} · ${masteryPct(m.score)}</span>`).join("")}</div></div>
              <button type="button" class="btn btn-ghost" data-action="start-drill">Luyện ${DRILL_SIZE} câu</button>
            </div>`
          : ""
      }

      ${
        jdReady && jdReady.direct.quiz.length
          ? `<div class="card drill-cta jd-cta">
              <div><strong>📋 Quiz theo JD</strong>
              <p class="muted">${JD_QUIZ_SIZE} câu rải đều các kỹ năng của danh sách
                <a href="#/${currentTrack().id}/jd/${encodeURIComponent(jdSaved[0].id)}">${escapeHtml(jdSaved[0].name)}</a>${
                  jdReady.overall.score === null ? "" : ` (độ sẵn sàng ${masteryPct(jdReady.overall.score)})`
                }, ưu tiên câu bạn đang sai hoặc chưa làm.${
                  jdSaved.length > 1 ? ` <a href="#/${currentTrack().id}/jd">${jdSaved.length - 1} danh sách khác</a>` : ""
                }</p></div>
              <button type="button" class="btn btn-ghost" data-action="start-jd" data-jd="${escapeHtml(jdSaved[0].id)}">Quiz ${JD_QUIZ_SIZE} câu</button>
            </div>`
          : ""
      }

      ${
        wrong
          ? `<div class="card wrong-card">
              <div><strong>${wrong} câu bạn trả lời sai ở lần gần nhất</strong>
              <p class="muted">Làm lại để xoá khỏi danh sách cần ôn.</p></div>
              <button type="button" class="btn btn-ghost" data-action="start-wrong">Làm lại câu sai</button>
            </div>`
          : ""
      }
    `;
  }

  // ---------- Làm bài ----------
  function prepare(q) {
    // Xáo trộn đáp án nhưng nhớ đáp án đúng.
    const order = shuffle([0, 1, 2, 3]);
    return { ...q, opts: order.map((i) => q.options[i]), correctIndex: order.indexOf(q.answer) };
  }

  // opts.mode: ép chế độ (đề thách đấu luôn là Thi thử). opts.makeChallenge: làm xong thì tạo phòng ngay.
  // opts.challenge: { code, name, replay } khi làm bài trong một phòng thách đấu (kind "challenge").
  function start(questions, kind, opts = {}) {
    if (!questions.length) return;
    const mixed = kind === "retry" || kind === "drill" || kind === "jd";
    const mode = opts.mode || (mixed ? "practice" : setup.mode);
    session = {
      kind, // "normal" | "retry" | "drill" (luyện phần hay sai) | "jd" (quiz theo JD) | "challenge"
      track: currentTrack().id,
      rank: mixed ? "mixed" : kind === "challenge" ? challenge.room.rank : setup.rank,
      // Bài luyện phần hay sai: chụp độ vững từng chủ đề lúc bắt đầu để so với sau khi nộp.
      before: kind === "drill" ? masteryByTopic() : null,
      mode,
      makeChallenge: Boolean(opts.makeChallenge),
      challenge: opts.challenge || null,
      jd: opts.jd || null, // { id, name } của danh sách ôn theo JD
      ranked: isRankedRun({ mode, kind, topicCount: setup.topics.size, total: questions.length }),
      questions: questions.map(prepare),
      answers: new Array(questions.length).fill(null),
      locked: new Array(questions.length).fill(false),
      index: 0,
      startedAt: Date.now(),
      deadline: null,
    };
    if (session.mode === "exam") {
      session.deadline = Date.now() + questions.length * SECONDS_PER_QUESTION * 1000;
      timer = setInterval(tick, 500);
    }
    result = null;
    renderPlay();
  }

  function startFromSetup() {
    const list = shuffle(pool());
    start(setup.count ? list.slice(0, setup.count) : list, "normal");
  }

  // Luyện riêng phần hay sai: 10 câu chọn theo bản đồ lỗ hổng (js/mastery.js), chế độ Luyện tập.
  function startDrill() {
    const drill = weakDrill();
    if (!drill) return renderSetup();
    trackEvent("drill/start", "Luyện phần hay sai");
    start(drill.questions, "drill");
  }

  // Quiz theo JD (#/<track>/quiz?jd=<id>, từ trang Ôn theo JD): câu rải đều các kỹ năng của danh sách,
  // ưu tiên câu đang sai / chưa làm (js/jd.js), chế độ Luyện tập.
  function startJd(id) {
    const list = jdLists.get(id);
    if (list && list.track !== currentTrack().id && getTrack(list.track)) return location.replace(`#/${list.track}/quiz?jd=${encodeURIComponent(id)}`);
    const questions = list ? jdQuiz(list) : [];
    if (!questions.length) return renderSetup();
    trackEvent("jd/quiz", "Quiz theo JD");
    start(questions, "jd", { jd: { id: list.id, name: list.name } });
  }

  function masteryByTopic() {
    return new Map(trackMastery().map((m) => [m.topic, m.score]));
  }

  // Đề thách đấu: 10 câu Thi thử theo rank/chủ đề đang chọn, làm xong tạo phòng.
  function startChallengeRun() {
    const list = shuffle(pool()).slice(0, CHALLENGE_COUNT);
    if (list.length < CHALLENGE_MIN) return;
    challenge = null;
    start(list, "normal", { mode: "exam", makeChallenge: true });
  }

  function tick() {
    if (!session || !session.deadline) return;
    const left = (session.deadline - Date.now()) / 1000;
    const t = el.querySelector("[data-slot=timer]");
    if (t) {
      t.textContent = formatDuration(left);
      t.classList.toggle("urgent", left <= 30);
    }
    if (left <= 0) finish();
  }

  function renderPlay() {
    const s = session;
    const q = s.questions[s.index];
    const chosen = s.answers[s.index];
    const revealed = s.mode === "practice" && s.locked[s.index];
    const isLast = s.index === s.questions.length - 1;
    const correctSoFar = s.questions.filter((x, i) => s.locked[i] && s.answers[i] === x.correctIndex).length;

    const options = q.opts
      .map((text, i) => {
        let cls = "opt";
        if (chosen === i) cls += " selected";
        if (revealed && i === q.correctIndex) cls += " correct";
        if (revealed && chosen === i && i !== q.correctIndex) cls += " wrong";
        return `<button type="button" class="${cls}" data-opt="${i}" ${revealed ? "disabled" : ""}>
          <span class="opt-key">${LETTERS[i]}</span><span class="opt-text">${fmt(text)}</span>
        </button>`;
      })
      .join("");

    const ok = chosen === q.correctIndex;
    el.innerHTML = `
      ${s.kind === "drill" ? `<p class="drill-playing">🎯 Luyện riêng phần hay sai · tập trung vào chủ đề bạn còn yếu</p>` : ""}
      ${s.kind === "jd" ? `<p class="drill-playing jd-playing">📋 Quiz theo JD · ${escapeHtml(s.jd.name)}</p>` : ""}
      ${s.challenge ? `<p class="ch-playing">⚔️ Thách đấu · phòng <strong>${escapeHtml(s.challenge.code)}</strong>${s.challenge.replay ? " · làm lại để luyện, không tính điểm" : ""}</p>` : ""}
      <div class="quiz-top">
        <button type="button" class="link-btn" data-action="quit">✕ Thoát</button>
        <div class="quiz-progress">
          <div class="progress-track slim"><div class="progress-fill" style="width:${((s.index + 1) / s.questions.length) * 100}%"></div></div>
          <span class="muted">Câu ${s.index + 1}/${s.questions.length}</span>
        </div>
        ${
          s.mode === "exam"
            ? `<span class="quiz-timer" data-slot="timer">${formatDuration((s.deadline - Date.now()) / 1000)}</span>`
            : `<span class="quiz-score">✓ ${correctSoFar}</span>`
        }
      </div>

      <article class="quiz-card">
        <div class="quiz-tags">${rankTag(q.rank)}${topicTag(q.topic)}</div>
        <h2 class="quiz-q">${fmt(q.q)}</h2>
        ${codeOf(q)}
        <div class="options" role="group" aria-label="Các đáp án">${options}</div>
        ${
          revealed
            ? `<div class="explain ${ok ? "ok" : "bad"}" role="status">
                <strong>${ok ? "Chính xác!" : `Chưa đúng — đáp án là ${LETTERS[q.correctIndex]}.`}</strong>
                <div>${fmt(q.explain)}</div>
              </div>${docHtml(q)}`
            : ""
        }
        <div class="quiz-actions">
          ${
            s.mode === "practice" && !revealed
              ? `<button type="button" class="btn btn-primary" data-action="check" ${chosen === null ? "disabled" : ""}>Kiểm tra</button>`
              : `<button type="button" class="btn btn-primary" data-action="next" ${chosen === null ? "disabled" : ""}>${isLast ? "Nộp bài & xem kết quả" : "Câu tiếp theo →"}</button>`
          }
        </div>
      </article>
      <p class="kbd-hint">Phím tắt: <kbd>1</kbd>–<kbd>4</kbd> hoặc <kbd>A</kbd>–<kbd>D</kbd> để chọn · <kbd>Enter</kbd> để ${s.mode === "practice" ? "kiểm tra / tiếp tục" : "sang câu tiếp"}</p>
    `;
  }

  function choose(i) {
    const s = session;
    if (!s || (s.mode === "practice" && s.locked[s.index])) return;
    s.answers[s.index] = i;
    renderPlay();
  }

  function check() {
    const s = session;
    if (s.answers[s.index] === null) return;
    s.locked[s.index] = true;
    renderPlay();
  }

  function next() {
    const s = session;
    if (s.answers[s.index] === null) return;
    s.locked[s.index] = true;
    if (s.index < s.questions.length - 1) {
      s.index++;
      renderPlay();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      finish();
    }
  }

  function finish() {
    clearInterval(timer);
    timer = null;
    const s = session;
    const items = s.questions.map((q, i) => ({ q, chosen: s.answers[i], correct: s.answers[i] === q.correctIndex }));
    const correct = items.filter((x) => x.correct).length;
    // Tab chạy nền làm timer chậm: không tính quá thời gian làm bài.
    const duration = Math.round((Math.min(Date.now(), s.deadline || Infinity) - s.startedAt) / 1000);
    const p = currentPlayer();
    result = { ...s, items, correct, duration, lb: s.ranked ? { status: p && p.nick ? "sending" : "nick" } : null, ch: null, create: null };
    if (s.kind === "challenge") result.ch = { status: s.challenge.replay ? "replay" : "sending" };
    else if (canCreate(result)) result.create = { status: s.makeChallenge && savedName() ? "creating" : "idle", draft: savedName() };
    quizStore.record(
      { ts: Date.now(), track: s.track, rank: s.rank, mode: s.mode, kind: s.kind, total: items.length, correct, duration },
      items.map((x) => ({ id: x.q.id, correct: x.correct })),
    );
    if (s.before) result.after = masteryByTopic();
    session = null;
    reviewFilter = "all";
    renderResult();
    window.scrollTo(0, 0);
    if (result.lb && result.lb.status === "sending") sendScore();
    if (result.ch && result.ch.status === "sending") sendChallenge();
    if (result.create && result.create.status === "creating") createRoom(result.create.draft);
  }

  // ---------- Bảng xếp hạng ----------
  function lbCard(r) {
    const lb = r.lb;
    const name = `${escapeHtml(currentTrack().name)} ${escapeHtml(boardName(r.rank))}`;
    switch (lb.status) {
      case "nick":
        return `
          <div class="card lb-card">
            <div class="lb-card-text">
              <strong>Lên bảng xếp hạng ${name}</strong>
              <p class="muted">Chọn biệt danh để hiện trên bảng. Từ lần sau, điểm bài thi đề chuẩn tự gửi lên với tên này.</p>
            </div>
            ${nickForm({ value: lb.draft || "", error: lb.error || "", busy: lb.busy, submitLabel: "Gửi điểm" })}
            <button type="button" class="link-btn subtle" data-action="lb-skip">Không gửi lần này</button>
          </div>`;
      case "sending":
        return `<div class="card lb-card"><p class="muted">Đang gửi điểm lên bảng xếp hạng ${name}...</p></div>`;
      case "done": {
        const { week, all } = lb.res;
        const note = all.best ? "Đây là bài tốt nhất của bạn từ trước tới nay." : week.best ? "Bài tốt nhất của bạn tuần này." : "Bảng giữ bài tốt nhất trước đó của bạn.";
        return `
          <div class="card lb-card">
            <div class="lb-card-text">
              <strong>Hạng #${week.pos} tuần này · #${all.pos} mọi thời đại</strong>
              <p class="muted">Bảng ${name} · ${note}</p>
            </div>
            <a class="btn btn-ghost" href="${boardHref(r.rank)}">Xem bảng xếp hạng →</a>
          </div>`;
      }
      case "error":
        return `
          <div class="card lb-card">
            <div class="lb-card-text"><strong>Chưa gửi được điểm</strong><p class="muted">${escapeHtml(lb.error)}</p></div>
            <button type="button" class="btn btn-ghost" data-action="lb-retry">Thử lại</button>
          </div>`;
      default: // skipped
        return `<p class="lb-skipped muted small">Không gửi điểm lần này. <button type="button" class="link-btn" data-action="lb-open">Gửi lên bảng xếp hạng</button></p>`;
    }
  }

  function updateLb() {
    const slot = el.querySelector('[data-slot="lb"]');
    if (slot && result && result.lb) slot.innerHTML = lbCard(result);
  }

  async function sendScore() {
    const r = result;
    r.lb = { status: "sending" };
    updateLb();
    try {
      const res = await submitScore({ track: r.track, rank: r.rank, correct: r.correct, total: r.items.length, duration: r.duration });
      r.lb = { status: "done", res };
    } catch (err) {
      r.lb = err.code === "no_player" ? { status: "nick", error: err.message } : { status: "error", error: err.message };
    }
    if (result === r) updateLb();
  }

  async function saveNickAndSend(draft) {
    const r = result;
    r.lb = { status: "nick", draft, busy: true };
    updateLb();
    try {
      await setNickname(draft);
    } catch (err) {
      r.lb = { status: "nick", draft, error: err.message };
      if (result === r) updateLb();
      return;
    }
    if (result === r) sendScore();
  }

  // ---------- Thách đấu ----------
  const roomTitle = (room) => `${currentTrack().name} ${boardName(room.rank)}`;
  const scoreCls = (e) => {
    const p = percent(e.correct, e.total);
    return p >= 70 ? "s-good" : p >= 50 ? "s-mid" : "s-low";
  };
  const roomHref = (room) => `#/${room.track}/challenge/${room.code}`;

  // Bài Thi thử thường 5–30 câu tạo được phòng (luyện tập không đếm giờ nên không so được thời gian).
  function canCreate(r) {
    return challengeEnabled() && r.kind === "normal" && r.mode === "exam" && r.items.length >= CHALLENGE_MIN && r.items.length <= CHALLENGE_MAX;
  }

  function nameForm({ form, value = "", error = "", busy = false, submitLabel }) {
    return `
      <form class="nick-form" data-form="${form}" novalidate>
        <label class="sr-only" for="${form}-name">Tên của bạn trong phòng thi</label>
        <input id="${form}-name" class="input" name="name" maxlength="${NICK_MAX}" autocomplete="nickname" spellcheck="false"
          placeholder="Tên của bạn" value="${escapeHtml(value)}" ${busy ? "disabled" : ""} />
        <button type="submit" class="btn btn-primary" ${busy ? "disabled" : ""}>${escapeHtml(submitLabel)}</button>
        <p class="form-error" role="alert">${escapeHtml(error)}</p>
      </form>`;
  }

  function linkBox(room) {
    const url = escapeHtml(challengeUrl(room));
    return `<div class="share-link">
      <input class="input" value="${url}" readonly aria-label="Link thách đấu" />
      <button type="button" class="btn btn-ghost" data-action="ch-copy" data-url="${url}">Copy link</button>
    </div>`;
  }

  function dots(answers = "", size = "") {
    const cls = (a) => (a === "1" ? "ok" : a === "0" ? "bad" : "");
    const tip = (a) => (a === "1" ? "Đúng" : a === "0" ? "Sai" : "Bỏ qua");
    return `<span class="ch-dots ${size}">${[...answers].map((a, i) => `<i class="${cls(a)}" title="Câu ${i + 1}: ${tip(a)}"></i>`).join("")}</span>`;
  }

  function updateSlot(name, html) {
    const slot = el.querySelector(`[data-slot="${name}"]`);
    if (slot) slot.innerHTML = html;
  }

  // Thẻ "Thách bạn bè làm đúng N câu này" dưới kết quả bài Thi thử.
  function createCard(r) {
    const c = r.create;
    const n = r.items.length;
    if (c.status === "done") {
      return `
        <div class="card ch-card done">
          <div class="ch-card-text">
            <strong>⚔️ Phòng thách đấu đã sẵn sàng · mã ${escapeHtml(c.room.code)}</strong>
            <p class="muted">Gửi link cho bạn bè, đồng nghiệp. Họ làm đúng ${n} câu này (đáp án được xáo trộn), điểm hiện trên bảng của phòng cạnh ${r.correct}/${n} của bạn.</p>
          </div>
          ${linkBox(c.room)}
          <div class="btn-row">
            <button type="button" class="btn btn-primary" data-action="ch-invite">Gửi lời thách đấu</button>
            <a class="btn btn-ghost" href="${roomHref(c.room)}">Xem phòng thi →</a>
          </div>
        </div>`;
    }
    return `
      <div class="card ch-card">
        <div class="ch-card-text">
          <strong>⚔️ Thách bạn bè làm đúng ${n} câu này</strong>
          <p class="muted">Tạo link phòng thi: bạn bè làm cùng bộ câu hỏi và so điểm trực tiếp với ${r.correct}/${n} của bạn. Tên bên dưới hiện trên bảng điểm của phòng.</p>
        </div>
        ${
          c.status === "creating"
            ? `<p class="muted">Đang tạo phòng thách đấu...</p>`
            : nameForm({ form: "ch-create", value: c.draft || "", error: c.error || "", submitLabel: "Tạo link thách đấu" })
        }
      </div>`;
  }

  async function createRoom(rawName) {
    const r = result;
    let name;
    try {
      name = useName(rawName);
    } catch (err) {
      r.create = { status: "idle", draft: rawName, error: err.message };
      return updateSlot("create", createCard(r));
    }
    r.create = { status: "creating", draft: name };
    updateSlot("create", createCard(r));
    try {
      const room = await createChallenge({
        name,
        track: r.track,
        rank: r.rank,
        ids: r.items.map((x) => x.q.id),
        answers: r.items.map((x) => (x.correct ? "1" : "0")).join(""),
        duration: r.duration,
      });
      r.create = { status: "done", room };
      trackEvent("challenge/create", "Tạo phòng thách đấu");
    } catch (err) {
      r.create = { status: "idle", draft: name, error: err.message };
    }
    if (result === r) updateSlot("create", createCard(r));
  }

  // Mở phòng từ link #/<track>/challenge/<mã>.
  function openChallenge(raw) {
    const code = normalizeCode(raw);
    if (!challengeEnabled()) challenge = { code, status: "error", error: "Tính năng thách đấu chưa được bật trên site này." };
    else if (!code) challenge = { code, status: "error", error: "Link thách đấu không hợp lệ: mã phòng gồm 6 ký tự, ví dụ K7M2QX." };
    else challenge = { code, status: "loading" };
    renderChallenge();
    if (challenge.status === "loading") loadRoom();
  }

  async function loadRoom() {
    const code = challenge.code;
    try {
      const room = await fetchChallenge(code);
      if (!alive || !challenge || challenge.code !== code) return;
      if (room.track !== currentTrack().id) {
        // Link thiếu hoặc sai nền tảng: chuyển sang đúng nền tảng của phòng.
        if (getTrack(room.track)) return location.replace(`#/${room.track}/challenge/${code}`);
        throw new Error("Phòng này thuộc nền tảng mà site không còn hỗ trợ.");
      }
      setRoom(room);
    } catch (err) {
      if (!alive || !challenge || challenge.code !== code) return;
      if (challenge.room) toast(err.message);
      challenge = { ...challenge, status: challenge.room ? "ready" : "error", error: err.message };
    }
    if (!session && !result) renderChallenge();
  }

  function setRoom(room) {
    const byId = new Map(allQuiz().map((q) => [q.id, q]));
    challenge = { ...challenge, status: "ready", error: "", room, questions: room.ids.map((id) => byId.get(id) || null) };
  }

  function boardHtml(room) {
    if (!room.entries.length) return `<div class="empty"><p>Chưa có ai làm bài.</p></div>`;
    return `<ol class="ch-board">${room.entries
      .map(
        (e, i) => `
        <li class="ch-row ${scoreCls(e)}${e.me ? " me" : ""}">
          <span class="ch-pos">${i + 1}</span>
          <span class="ch-who">${avatar(e.name)}<span class="ch-name">${escapeHtml(e.name)}</span>${
            e.creator ? '<span class="ch-tag">người tạo</span>' : ""
          }${e.me ? '<span class="lb-you">bạn</span>' : ""}</span>
          ${dots(e.answers)}
          <span class="ch-score">${e.correct}/${e.total}</span>
          <span class="ch-time">${formatDuration(e.duration)}</span>
        </li>`,
      )
      .join("")}</ol>`;
  }

  function renderChallenge() {
    const c = challenge;
    const head = (title, sub = "") => `
      <header class="view-head">
        <div class="eyebrow">thách đấu · ${escapeHtml(c.room ? roomTitle(c.room) : currentTrack().name)}${c.code ? ` · mã ${escapeHtml(c.code)}` : ""}</div>
        <h1>${title}</h1>
        ${sub ? `<p class="subtitle">${sub}</p>` : ""}
      </header>`;
    if (c.status === "loading") {
      el.innerHTML = head("Đang mở phòng thách đấu...") + `<div class="card ch-intro"><p class="muted">Đang tải bảng điểm...</p></div>`;
      return;
    }
    if (c.status === "error") {
      el.innerHTML =
        head("Không mở được phòng thách đấu") +
        `<div class="empty"><p>${escapeHtml(c.error)}</p>
          <div class="btn-row center">
            ${c.code && challengeEnabled() ? `<button type="button" class="btn btn-primary" data-action="ch-refresh">Thử lại</button>` : ""}
            <a class="btn btn-ghost" href="#/${currentTrack().id}/quiz">Làm quiz</a>
          </div></div>`;
      return;
    }
    const { room, questions } = c;
    const creator = roomCreator(room);
    const me = roomMe(room);
    const count = questions.filter(Boolean).length;
    const missing = room.ids.length - count;
    const title = me
      ? me.creator
        ? "Phòng thách đấu của bạn"
        : `Bạn đã nhận lời thách đấu${creator ? ` của ${escapeHtml(creator.name)}` : ""}`
      : `${escapeHtml(creator ? creator.name : "Một người bạn")} thách bạn ${count} câu ${escapeHtml(roomTitle(room))}`;
    const rules = `Cùng bộ câu hỏi, đáp án xáo trộn, đếm ngược ${SECONDS_PER_QUESTION} giây/câu. Nhiều câu đúng hơn thì thắng, bằng điểm thì ai nhanh hơn thắng. Chỉ tính lần làm đầu tiên.`;
    const target = (e, label, extra) => `
      <div class="ch-target">${avatar(e.name, "lg")}
        <div><span class="muted small">${label}</span><strong class="ch-target-score">${e.correct}/${e.total}</strong><span class="muted">${extra}</span></div>
      </div>`;
    let body;
    if (count < CHALLENGE_MIN) {
      body = `<div class="empty"><p>Bộ câu hỏi của phòng này đã thay đổi trên site nên không làm được nữa. Tạo đề mới để thách đấu nhé.</p>
        <a class="btn btn-primary" href="#/${currentTrack().id}/quiz">Tạo đề mới</a></div>`;
    } else if (!me) {
      body = `
        <div class="card ch-intro">
          ${creator ? target(creator, "Điểm cần vượt", `${escapeHtml(creator.name)} · ${formatDuration(creator.duration)}`) : ""}
          ${missing ? `<p class="muted small">${missing} câu trong phòng không còn trên site nên được bỏ qua.</p>` : ""}
          ${nameForm({ form: "ch-join", value: c.draft ?? savedName(), error: c.nameError || "", submitLabel: "Nhận lời thách đấu →" })}
        </div>`;
    } else {
      const pos = room.entries.indexOf(me) + 1;
      body = `
        <div class="card ch-intro">
          ${target(me, "Kết quả của bạn", `${formatDuration(me.duration)} · hạng ${pos}/${room.entries.length} trong phòng`)}
          ${linkBox(room)}
          <div class="btn-row">
            <button type="button" class="btn btn-primary" data-action="ch-invite">Gửi lời thách đấu</button>
            <button type="button" class="btn btn-ghost" data-action="ch-replay">Làm lại để luyện</button>
            <a class="btn btn-ghost" href="#/${currentTrack().id}/quiz">Tạo đề mới</a>
          </div>
        </div>`;
    }
    el.innerHTML =
      head(title, rules) +
      body +
      `<section>
        <div class="section-head">
          <h2>Bảng điểm phòng thi</h2>
          <span class="section-sub">${room.entries.length} người đã làm · <button type="button" class="link-btn" data-action="ch-refresh">↻ Làm mới</button></span>
        </div>
        ${boardHtml(room)}
      </section>`;
  }

  function joinChallenge(raw, replay = false) {
    let name;
    if (replay) name = (roomMe(challenge.room) || {}).name || savedName();
    else {
      try {
        name = useName(raw);
      } catch (err) {
        challenge = { ...challenge, draft: raw, nameError: err.message };
        return renderChallenge();
      }
    }
    challenge = { ...challenge, draft: undefined, nameError: "" };
    // Giữ nguyên thứ tự câu của phòng để "Câu 3" là cùng một câu với mọi người; chỉ xáo đáp án.
    start(challenge.questions.filter(Boolean), "challenge", { mode: "exam", challenge: { code: challenge.code, name, replay } });
    window.scrollTo(0, 0);
  }

  // Chuỗi kết quả theo thứ tự câu của phòng: '1' đúng, '0' sai, '-' câu không còn trên site.
  function answersOf(r) {
    const map = new Map(r.items.map((x) => [x.q.id, x.correct]));
    return challenge.room.ids.map((id) => (map.has(id) ? (map.get(id) ? "1" : "0") : "-")).join("");
  }

  async function sendChallenge() {
    const r = result;
    r.ch = { status: "sending" };
    updateSlot("ch", chResultCard(r));
    try {
      const room = await submitChallenge({ code: r.challenge.code, name: r.challenge.name, answers: answersOf(r), duration: r.duration });
      if (challenge && challenge.code === room.code) setRoom(room);
      r.ch = { status: "done", room };
      trackEvent("challenge/submit", "Nộp bài thách đấu");
    } catch (err) {
      r.ch = { status: "error", error: err.message };
    }
    if (result === r) updateSlot("ch", chResultCard(r));
  }

  // Đối thủ để so: người tạo phòng; nếu mình là người tạo thì người đứng cao nhất còn lại.
  function versusOf(room) {
    const me = roomMe(room);
    if (!me) return null;
    const opp = me.creator ? room.entries.find((e) => !e.me) || null : roomCreator(room);
    const outcome = !opp ? "solo" : cmp(me, opp) < 0 ? "win" : cmp(me, opp) > 0 ? "lose" : "tie";
    return { me, opp, outcome };
  }

  function sideHtml(e, win, you = false) {
    return `<div class="ch-side${win ? " win" : ""}">
      ${win ? '<span class="ch-crown" aria-label="Thắng">★ Thắng</span>' : ""}
      ${avatar(e.name, "lg")}
      <span class="ch-side-name">${escapeHtml(e.name)}${you ? ' <span class="lb-you">bạn</span>' : ""}</span>
      <strong class="ch-side-score ${scoreCls(e)}">${e.correct}/${e.total}</strong>
      <span class="ch-side-time">${formatDuration(e.duration)}</span>
    </div>`;
  }

  function chResultCard(r) {
    const c = r.ch;
    const back = `<a class="btn btn-ghost" href="#/${r.track}/challenge/${escapeHtml(r.challenge.code)}">Xem bảng điểm phòng</a>`;
    if (c.status === "sending") return `<div class="card ch-card"><p class="muted">Đang gửi kết quả vào phòng thi...</p></div>`;
    if (c.status === "replay") {
      return `<div class="card ch-card"><div class="ch-card-text"><strong>Lần làm lại để luyện tập</strong>
        <p class="muted">Kết quả này không tính vào bảng điểm phòng thi, bảng chỉ giữ lần làm đầu tiên.</p></div>${back}</div>`;
    }
    if (c.status === "error") {
      return `<div class="card ch-card"><div class="ch-card-text"><strong>Chưa gửi được kết quả vào phòng</strong>
        <p class="muted">${escapeHtml(c.error)}</p></div><button type="button" class="btn btn-ghost" data-action="ch-resend">Thử lại</button></div>`;
    }
    const room = c.room;
    const v = versusOf(room);
    if (!v) return `<div class="card ch-card"><p class="muted">Đã gửi kết quả.</p>${back}</div>`;
    const { me, opp, outcome } = v;
    const oppName = opp ? escapeHtml(opp.name) : "";
    const headline = { win: `Bạn thắng ${oppName}! 🎉`, lose: `${oppName} vẫn dẫn trước`, tie: `Hoà với ${oppName}!`, solo: "Bạn là người đầu tiên trong phòng" }[outcome];
    const kept = me.correct !== r.correct || me.duration !== r.duration ? " · bảng giữ kết quả lần đầu của bạn" : "";
    const gap = opp && me.correct === opp.correct ? Math.abs(me.duration - opp.duration) : 0;
    const tieBreak = gap ? ` · bằng điểm, ${outcome === "win" ? "bạn" : oppName} nhanh hơn ${gap} giây` : "";
    return `
      <div class="card ch-result ${outcome}">
        <div class="ch-verdict">
          <span class="eyebrow">thách đấu · mã ${escapeHtml(room.code)}</span>
          <strong>${headline}</strong>
          <span class="muted">Hạng ${room.entries.indexOf(me) + 1}/${room.entries.length} trong phòng${tieBreak}${kept}</span>
        </div>
        <div class="ch-vs">
          ${sideHtml(me, outcome === "win", true)}
          <span class="ch-vs-badge" aria-hidden="true">VS</span>
          ${
            opp
              ? sideHtml(opp, outcome === "lose")
              : `<div class="ch-side waiting"><span class="lb-avatar av-empty lg" aria-hidden="true">?</span><span class="ch-side-name">Chờ đối thủ</span><span class="ch-side-time">gửi link cho bạn bè</span></div>`
          }
        </div>
        ${
          opp
            ? `<div class="ch-compare" role="img" aria-label="Từng câu: bạn đúng ${me.correct}, ${oppName} đúng ${opp.correct}">
                <span class="ch-compare-name">Bạn</span>${dots(me.answers, "lg")}
                <span class="ch-compare-name">${oppName}</span>${dots(opp.answers, "lg")}
                <span></span><span class="ch-dots lg nums" aria-hidden="true">${[...me.answers].map((_, i) => `<b>${i + 1}</b>`).join("")}</span>
              </div>`
            : ""
        }
        <div class="btn-row">
          <button type="button" class="btn btn-primary" data-action="ch-share-result">↗ Chia sẻ kết quả</button>
          <button type="button" class="btn btn-ghost" data-action="ch-invite">Mời thêm bạn</button>
          ${back}
        </div>
      </div>`;
  }

  // ---------- Chia sẻ ----------
  function shareResult() {
    const r = result;
    if (r.ch && r.ch.status === "done") return shareVersus(r.ch.room);
    const track = currentTrack();
    const n = r.items.length;
    const p = percent(r.correct, n);
    const name = `${track.name} ${boardName(r.rank)}`;
    const week = r.lb && r.lb.status === "done" ? r.lb.res.week.pos : null;
    const room = r.create && r.create.status === "done" ? r.create.room : null;
    let text =
      r.mode === "exam"
        ? `Mình vừa đạt ${r.correct}/${n} (${p}%) bài thi thử ${name} trên Mobile Interview, mất ${formatDuration(r.duration)}.${week ? ` Đang đứng hạng #${week} tuần này 🏆` : ""}`
        : `Mình vừa làm ${n} câu quiz ${name} trên Mobile Interview: đúng ${r.correct}/${n} (${p}%).`;
    text += room ? " Mình đã tạo phòng thách đấu cùng đề, vào so điểm với mình nhé 👇" : " Bạn được mấy điểm? Thử ngay 👇";
    openShareSheet({
      title: "Chia sẻ kết quả",
      event: "result",
      filename: `ket-qua-${track.id}-${r.rank}.png`,
      url: room ? challengeUrl(room) : tryUrl(track.id, r.rank),
      text,
      card: { kind: "result", track: track.id, rank: r.rank, mode: r.mode, correct: r.correct, total: n, duration: r.duration, name: savedName(), week },
    });
  }

  function shareInvite(room) {
    const sharer = roomMe(room) || roomCreator(room);
    const n = room.ids.length;
    openShareSheet({
      title: "Gửi lời thách đấu",
      event: "challenge",
      filename: `thach-dau-${room.code}.png`,
      url: challengeUrl(room),
      text: sharer
        ? `⚔️ Thách đấu ${n} câu quiz ${roomTitle(room)}: mình được ${sharer.correct}/${sharer.total} trong ${formatDuration(sharer.duration)}. Bạn vượt được không? Làm cùng đề rồi so điểm nhé 👇`
        : `⚔️ Thách đấu ${n} câu quiz ${roomTitle(room)}. Làm cùng đề rồi so điểm nhé 👇`,
      card: {
        kind: "versus",
        track: room.track,
        rank: room.rank,
        total: n,
        me: sharer,
        opp: null,
        code: room.code,
        title: sharer ? `Ai vượt được ${sharer.name}?` : "Ai dám nhận lời?",
      },
    });
  }

  function shareVersus(room) {
    const v = versusOf(room);
    if (!v || !v.opp) return shareInvite(room);
    const { me, opp, outcome } = v;
    // Bằng số câu đúng thì thắng thua do thời gian: ghi kèm thời gian cho rõ.
    const withTime = me.correct === opp.correct;
    const part = (e) => `${e.correct}/${e.total}${withTime ? ` (${formatDuration(e.duration)})` : ""}`;
    const score = `${part(me)} – ${part(opp)}`;
    const where = `thách đấu quiz ${roomTitle(room)}`;
    const text = {
      win: `⚔️ Vừa thắng ${opp.name} ${score} trong ${where}! Ai muốn thử sức thì vào phòng này 👇`,
      lose: `⚔️ Thua ${opp.name} ${score} trong ${where}. Ai vào gỡ giúp mình với 👇`,
      tie: `⚔️ Hoà ${opp.name} ${score} trong ${where}. Ai vào phân định thắng thua nào 👇`,
    }[outcome];
    openShareSheet({
      title: "Chia sẻ kết quả thách đấu",
      event: "challenge-result",
      filename: `thach-dau-${room.code}.png`,
      url: challengeUrl(room),
      text,
      card: {
        kind: "versus",
        track: room.track,
        rank: room.rank,
        total: me.total,
        me,
        opp,
        code: room.code,
        title: outcome === "win" ? `${me.name} thắng!` : outcome === "lose" ? `${opp.name} thắng!` : "Hoà nhau!",
      },
    });
  }

  async function copyLink(url) {
    try {
      await navigator.clipboard.writeText(url);
      toast("Đã copy link thách đấu");
    } catch (err) {
      window.prompt("Copy link thách đấu:", url);
    }
  }

  // ---------- Kết quả ----------
  function verdict(p) {
    if (p >= 90) return "Xuất sắc — kiến thức rất chắc, sẵn sàng phỏng vấn!";
    if (p >= 70) return "Tốt — ôn thêm vài chủ đề còn sai là ổn.";
    if (p >= 50) return "Tạm ổn — nên đọc lại lý thuyết các câu sai.";
    return "Cần ôn thêm — xem lại phần Ôn luyện trước khi làm tiếp.";
  }

  function renderResult() {
    const r = result;
    const p = percent(r.correct, r.items.length);
    const wrongItems = r.items.filter((x) => !x.correct);
    const byTopic = {};
    for (const x of r.items) {
      const t = (byTopic[x.q.topic] = byTopic[x.q.topic] || { c: 0, n: 0 });
      t.n++;
      if (x.correct) t.c++;
    }
    const rankLabel =
      r.kind === "drill"
        ? "Luyện phần hay sai"
        : r.kind === "jd"
          ? `Theo JD: ${r.jd.name}`
          : r.rank === "all"
            ? "Tổng hợp"
            : r.rank === "mixed"
              ? "Làm lại câu sai"
              : getRank(r.rank).name;
    const studyRank = r.rank === "all" || r.rank === "mixed" ? prefs.get("lastRank", "fresher") : r.rank;
    const shown = reviewFilter === "wrong" ? wrongItems : r.items;
    const canDrill = drillFocus().length > 0;
    // Bài luyện phần hay sai: độ vững của chủ đề trước → sau bài làm.
    const delta = (t) => {
      if (!r.before) return "";
      const a = r.before.get(t) ?? null;
      const b = r.after.get(t) ?? null;
      const diff = Math.round(((b ?? 0) - (a ?? 0)) * 100);
      const cls = a === null || diff > 0 ? "up" : diff < 0 ? "down" : "";
      return `<span class="mastery-delta ${cls}" title="Độ vững của chủ đề trước → sau bài luyện">${masteryPct(a)} → ${masteryPct(b)}</span>`;
    };

    el.innerHTML = `
      <section class="card result-hero">
        <div class="score-ring" style="--p:${p}">
          <span class="score-num">${r.correct}/${r.items.length}</span>
          <span class="score-pct">${p}%</span>
        </div>
        <div class="result-info">
          <div class="eyebrow">kết quả · ${escapeHtml(rankLabel)} · ${r.mode === "exam" ? "thi thử" : "luyện tập"} · ${formatDuration(r.duration)}</div>
          <h1>${verdict(p)}</h1>
          <div class="btn-row">
            ${wrongItems.length ? `<button type="button" class="btn btn-primary" data-action="retry">Làm lại ${wrongItems.length} câu sai</button>` : ""}
            ${
              r.kind === "jd"
                ? `<button type="button" class="btn ${wrongItems.length ? "btn-ghost" : "btn-primary"}" data-action="start-jd">Làm tiếp ${JD_QUIZ_SIZE} câu theo JD</button>
                   <a class="btn btn-ghost" href="#/${r.track}/jd/${encodeURIComponent(r.jd.id)}">Xem danh sách JD</a>`
                : `<button type="button" class="btn ${wrongItems.length ? "btn-ghost" : "btn-primary"}" data-action="again">Quiz mới</button>
                   <a class="btn btn-ghost" href="#/study/${studyRank}">Ôn lý thuyết</a>`
            }
            ${r.kind !== "retry" && r.kind !== "drill" && r.kind !== "jd" ? `<button type="button" class="btn btn-ghost" data-action="share-result">↗ Chia sẻ kết quả</button>` : ""}
          </div>
        </div>
      </section>
      ${r.ch ? `<div data-slot="ch">${chResultCard(r)}</div>` : ""}
      ${r.lb ? `<div data-slot="lb">${lbCard(r)}</div>` : ""}
      ${r.create ? `<div data-slot="create">${createCard(r)}</div>` : ""}
      ${
        !r.create && r.kind === "normal" && r.mode === "practice" && challengeEnabled() && pool().length >= CHALLENGE_MIN
          ? `<p class="ch-hint muted small">⚔️ Muốn thách bạn bè? <button type="button" class="link-btn" data-action="start-challenge">Tạo đề thách đấu ${CHALLENGE_COUNT} câu</button> (Thi thử), làm xong gửi link để so điểm.</p>`
          : ""
      }

      <section>
        <div class="section-head">
          <h2>Theo chủ đề</h2>
          ${
            canDrill
              ? `<span class="section-sub">${r.before ? "Độ vững trước → sau bài luyện · " : ""}<button type="button" class="link-btn" data-action="start-drill">🎯 ${
                  r.kind === "drill" ? "Luyện tiếp" : "Luyện"
                } ${DRILL_SIZE} câu phần hay sai →</button></span>`
              : r.before
                ? `<span class="section-sub">Độ vững trước → sau bài luyện</span>`
                : ""
          }
        </div>
        <div class="card topic-breakdown">
          ${Object.entries(byTopic)
            .sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n)
            .map(
              ([t, v]) => `
              <div class="topic-row">
                <span class="topic-name">${escapeHtml(topics()[t])}</span>
                <div class="progress-track slim"><div class="progress-fill ${v.c / v.n < 0.5 ? "low" : ""}" style="width:${percent(v.c, v.n)}%"></div></div>
                <span class="topic-score">${v.c}/${v.n}</span>
                ${delta(t)}
              </div>`,
            )
            .join("")}
        </div>
      </section>

      <section>
        <div class="section-head">
          <h2>Xem lại bài làm</h2>
          <div class="seg" role="group" aria-label="Lọc câu">
            <button type="button" data-review="all" class="${reviewFilter === "all" ? "active" : ""}">Tất cả <span class="count">${r.items.length}</span></button>
            <button type="button" data-review="wrong" class="${reviewFilter === "wrong" ? "active" : ""}">Câu sai <span class="count">${wrongItems.length}</span></button>
          </div>
        </div>
        ${
          shown.length
            ? shown
                .map(({ q, chosen, correct }) => {
                  const num = r.items.findIndex((x) => x.q.id === q.id) + 1;
                  return `
                  <article class="review-card ${correct ? "ok" : "bad"}">
                    <div class="review-head">
                      <span class="review-num">Câu ${num}</span>
                      ${topicTag(q.topic)}
                      <span class="review-verdict">${correct ? "✓ Đúng" : chosen === null ? "— Bỏ trống" : "✕ Sai"}</span>
                      <button type="button" class="feedback-link share-link" data-share="${escapeHtml(q.id)}">↗ Chia sẻ</button>
                      <a class="feedback-link" href="#/community/new?type=content&ref=${encodeURIComponent(q.id)}" target="_blank" rel="noopener">Báo sai / góp ý ↗</a>
                    </div>
                    <div class="quiz-q small">${fmt(q.q)}</div>
                    ${codeOf(q)}
                    <ul class="review-opts">
                      ${q.opts
                        .map((text, i) => {
                          let cls = "";
                          if (i === q.correctIndex) cls = "correct";
                          else if (i === chosen) cls = "wrong";
                          return `<li class="${cls}"><span class="opt-key">${LETTERS[i]}</span><span>${fmt(text)}</span>${
                            i === chosen ? '<span class="you">bạn chọn</span>' : ""
                          }</li>`;
                        })
                        .join("")}
                    </ul>
                    <div class="explain neutral">${fmt(q.explain)}</div>
                    ${docHtml(q)}
                    ${creditHtml(q)}
                  </article>`;
                })
                .join("")
            : `<div class="empty"><p>Không có câu sai nào. Tuyệt vời!</p></div>`
        }
      </section>
    `;
  }

  // ---------- Sự kiện ----------
  el.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t || !el.contains(t)) return;
    if (t.dataset.opt !== undefined) return choose(Number(t.dataset.opt));
    if (t.dataset.rank) {
      setup.rank = t.dataset.rank;
      prefs.set("quizRank", setup.rank);
      return renderSetup();
    }
    if (t.dataset.topic) {
      if (setup.topics.has(t.dataset.topic)) setup.topics.delete(t.dataset.topic);
      else setup.topics.add(t.dataset.topic);
      return renderSetup();
    }
    if (t.dataset.count !== undefined) {
      setup.count = Number(t.dataset.count);
      prefs.set("quizCount", setup.count);
      return renderSetup();
    }
    if (t.dataset.mode) {
      setup.mode = t.dataset.mode;
      prefs.set("quizMode", setup.mode);
      return renderSetup();
    }
    if (t.dataset.review) {
      reviewFilter = t.dataset.review;
      return renderResult();
    }
    if (t.dataset.share) {
      const item = result && result.items.find((x) => x.q.id === t.dataset.share);
      return item && shareItem(item.q);
    }
    switch (t.dataset.action) {
      case "start":
        return startFromSetup();
      case "start-challenge":
        return startChallengeRun();
      case "share-result":
        return shareResult();
      case "ch-copy":
        return copyLink(t.dataset.url);
      case "ch-invite": {
        const room = (result && result.create && result.create.room) || (result && result.ch && result.ch.room) || (challenge && challenge.room);
        return room && shareInvite(room);
      }
      case "ch-share-result":
        return result && result.ch && result.ch.room && shareVersus(result.ch.room);
      case "ch-refresh":
        if (!challenge || !challenge.code) return;
        if (!challenge.room) {
          challenge = { ...challenge, status: "loading" };
          renderChallenge();
        } else t.disabled = true;
        return loadRoom();
      case "ch-replay":
        return joinChallenge("", true);
      case "ch-resend":
        return sendChallenge();
      case "start-wrong":
        return start(shuffle(wrongPool()), "retry");
      case "start-drill":
        return startDrill();
      case "start-jd": {
        const id = t.dataset.jd || (result && result.jd && result.jd.id);
        return id ? startJd(id) : renderSetup();
      }
      case "check":
        return check();
      case "next":
        return next();
      case "quit":
        if (confirmQuit()) {
          clearInterval(timer);
          session = null;
          if (challenge && challenge.room) renderChallenge();
          else renderSetup();
        }
        return;
      case "retry":
        return start(shuffle(result.items.filter((x) => !x.correct).map((x) => x.q)), "retry");
      case "again":
        result = null;
        if (challenge) {
          location.hash = `#/${currentTrack().id}/quiz`;
          return;
        }
        return renderSetup();
      case "ranked-setup":
        setup.count = RANKED_COUNT;
        prefs.set("quizCount", RANKED_COUNT);
        setup.topics.clear();
        return renderSetup();
      case "lb-skip":
        result.lb = { status: "skipped" };
        return updateLb();
      case "lb-open":
        result.lb = { status: "nick" };
        return updateLb();
      case "lb-retry":
        return sendScore();
    }
  });

  el.addEventListener("submit", (e) => {
    const form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === "nick" && result && result.lb) saveNickAndSend(form.elements.nick.value);
    else if (kind === "ch-create" && result && result.create) createRoom(form.elements.name.value);
    else if (kind === "ch-join" && challenge && challenge.room) joinChallenge(form.elements.name.value);
  });

  function confirmQuit() {
    if (!session) return true;
    const answered = session.answers.filter((a) => a !== null).length;
    return answered === 0 || window.confirm("Thoát bài quiz đang làm? Kết quả sẽ không được lưu.");
  }

  function onKey(e) {
    if (!session || e.metaKey || e.ctrlKey || e.altKey || e.target.closest("input, textarea")) return;
    const k = e.key.toLowerCase();
    const idx = ["1", "2", "3", "4"].indexOf(k) >= 0 ? Number(k) - 1 : ["a", "b", "c", "d"].indexOf(k);
    if (idx >= 0) {
      e.preventDefault();
      choose(idx);
    } else if (k === "enter") {
      if (e.target.closest("button")) return; // để nút đang focus tự xử lý
      e.preventDefault();
      const revealed = session.mode === "practice" && session.locked[session.index];
      if (session.mode === "practice" && !revealed) check();
      else next();
    }
  }
  document.addEventListener("keydown", onKey);

  // Link "start=1" (vd. từ trang chủ) bắt đầu ngay.
  if (query.challenge !== undefined) openChallenge(query.challenge);
  else if (query.wrong === "1" && wrongPool().length) start(shuffle(wrongPool()), "retry");
  else if (query.drill === "1") startDrill(); // từ trang Tiến độ / Trang chủ; chưa có chủ đề yếu thì về màn thiết lập
  else if (query.jd) startJd(query.jd); // từ trang Ôn theo JD; danh sách không còn thì về màn thiết lập
  else if (query.ranked === "1" && leaderboardEnabled() && quizFor(setup.rank).length >= RANKED_COUNT) {
    // Nút "Thi ngay" ở trang Bảng xếp hạng: vào thẳng đề chuẩn (không đổi tuỳ chọn đã lưu).
    setup.mode = "exam";
    setup.count = RANKED_COUNT;
    setup.topics.clear();
    startFromSetup();
  } else if (query.start === "1" && pool().length) {
    setup.count = 10;
    startFromSetup();
  } else renderSetup();

  return {
    canLeave: confirmQuit,
    destroy() {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("keydown", onKey);
    },
  };
}
