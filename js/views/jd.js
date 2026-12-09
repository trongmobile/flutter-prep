// Ôn theo JD. #/<track>/jd: dán mô tả công việc (JD) hoặc chọn stack để tạo danh sách ôn riêng gồm câu hỏi phỏng vấn
// và câu quiz sát nhất với JD (cách chấm ở js/jd.js). #/<track>/jd/<id>: một danh sách đã lưu, kèm độ sẵn sàng
// theo từng kỹ năng, ôn từng câu, Quiz theo JD (#/<track>/quiz?jd=<id>) và Phỏng vấn thử theo JD (#/<track>/interview?jd=<id>).
import { RANKS, getRank, getTrack, currentTrack } from "../../data/index.js";
import { jdLists, study, JD_MAX_TEXT } from "../store.js";
import { escapeHtml, fmt, codeOf, topicTag, rankTag, docHtml, creditHtml, shareItem, formatDate, confirmClick } from "../utils.js";
import { curatedSkills, detectSkills, detectRank, suggestTrack, trackIndex, skillCounts, matchList, listReport, JD_QUIZ_SIZE } from "../jd.js";
import { LEVELS, masteryPct } from "../mastery.js";
import { trackEvent } from "../analytics.js";

const PAGE = 20; // số câu hỏi hiện mỗi lần trong danh sách
const ANALYZE_DELAY = 300;
const STATUS_FILTERS = [
  { id: "all", label: "Tất cả" },
  { id: "new", label: "Chưa ôn" },
  { id: "review", label: "Cần ôn lại" },
  { id: "known", label: "Đã thuộc" },
];

// Bản nháp của form tạo danh sách: giữ khi rời trang hoặc đổi nền tảng (đổi nền tảng thì nhận diện lại theo track mới).
let createDraft = null;

// Phỏng vấn thử gọi trước khi chuyển sang đây để mang theo JD người dùng đã dán.
export function prefillDraft(text) {
  createDraft = newDraft({ text: String(text || "") });
}

// d.detected: kỹ năng nhận ra trong JD; d.on / d.off: key người dùng bật thêm / tắt bớt;
// d.extra: kỹ năng đã lưu không còn trong gợi ý lẫn JD (giữ để không mất khi sửa danh sách).
function newDraft({ text = "", ranks = null, name = "" } = {}) {
  return { trackId: null, text, detected: [], on: new Set(), off: new Set(), extra: new Map(), ranks: ranks || [], ranksTouched: ranks !== null, rankNote: "", name, guess: null };
}

function analyze(d, track) {
  const has = d.text.trim().length > 0;
  d.detected = has ? detectSkills(d.text, track) : [];
  const rank = has ? detectRank(d.text) : null;
  d.rankNote = rank ? rank.reason : "";
  if (!d.ranksTouched) d.ranks = rank ? rank.ranks : [];
  d.guess = has ? suggestTrack(d.text, track.id) : null;
}

function draftFor(track) {
  if (!createDraft) createDraft = newDraft();
  if (createDraft.trackId !== track.id) {
    // Kỹ năng gợi ý khác nhau giữa các nền tảng: bỏ lựa chọn tay, nhận diện lại từ JD.
    createDraft.on.clear();
    createDraft.off.clear();
    createDraft.extra.clear();
    createDraft.trackId = track.id;
    analyze(createDraft, track);
  }
  return createDraft;
}

function draftFromList(list, track) {
  const d = newDraft({ text: list.text || "", ranks: list.ranks || [], name: list.name });
  d.trackId = track.id;
  analyze(d, track);
  d.guess = null;
  const saved = new Set(list.skills.map((s) => s.key));
  const detected = new Set(d.detected.map((s) => s.key));
  const curated = new Set(curatedSkills(track).map((s) => s.key));
  for (const s of list.skills) {
    if (detected.has(s.key)) continue;
    if (!curated.has(s.key)) d.extra.set(s.key, s);
    d.on.add(s.key);
  }
  for (const key of detected) if (!saved.has(key)) d.off.add(key);
  return d;
}

// Kỹ năng đang chọn: nhận ra trong JD (trừ cái bị tắt) rồi tới cái bật tay.
function chosenSkills(d, track) {
  const known = new Map([...curatedSkills(track), ...d.extra.values()].map((s) => [s.key, s]));
  const out = d.detected.filter((s) => !d.off.has(s.key));
  for (const key of d.on) if (known.has(key) && !out.some((s) => s.key === key)) out.push({ ...known.get(key), hits: 1 });
  return out;
}

function toggleSkill(d, track, key) {
  const on = chosenSkills(d, track).some((s) => s.key === key);
  const inJd = d.detected.some((s) => s.key === key);
  if (on) {
    d.on.delete(key);
    if (inJd) d.off.add(key);
  } else {
    d.off.delete(key);
    if (!inJd) d.on.add(key);
  }
}

// Tên mặc định: dòng đầu của JD (thường là chức danh), không có JD thì ghép tên vài kỹ năng.
function suggestName(d, track) {
  const line = d.text
    .split("\n")
    .map((l) => l.replace(/^[\s\-–•*#>]+/, "").trim())
    .find(Boolean);
  if (line) return line.length > 60 ? line.slice(0, 57) + "…" : line;
  const labels = chosenSkills(d, track)
    .slice(0, 3)
    .map((s) => s.label);
  return labels.length ? `${track.name}: ${labels.join(", ")}` : `JD ${track.name}`;
}

const stored = (s) => ({ key: s.key, label: s.label, topics: s.topics, terms: s.terms, curated: !!s.curated, hits: s.hits || 1 });
const rankList = (ranks) => (ranks && ranks.length ? ranks.map((id) => getRank(id)?.name || id).join(", ") : "Mọi rank");

export function mount(el, params) {
  const track = currentTrack();
  let form = null; // { d, mode: "create" | "edit" } khi đang hiện form
  let analyzeTimer = null;
  let list = null; // danh sách đang xem (trang chi tiết)
  const ui = { status: "all", skill: null, related: false, limit: PAGE };
  const opened = new Set();
  const slot = (name) => el.querySelector(`[data-slot="${name}"]`);

  // ---------- Form tạo / sửa danh sách ----------
  function formHtml(d, mode) {
    return `
      <div class="card setup jd-form">
        <div class="setup-row">
          <label class="setup-label" for="jd-text">Mô tả công việc (JD) <span class="muted">— dán phần yêu cầu kỹ thuật; bỏ trống nếu chỉ muốn chọn stack</span></label>
          <textarea class="input jd-input" id="jd-text" rows="7" maxlength="${JD_MAX_TEXT}" data-control="text" placeholder="Ví dụ: 3+ năm kinh nghiệm Flutter, thành thạo Bloc/Riverpod, Clean Architecture, MethodChannel, viết unit test, quen CI/CD…">${escapeHtml(d.text)}</textarea>
          <div data-slot="note"></div>
        </div>
        <div class="setup-row">
          <div class="setup-label">Kỹ năng / stack cần ôn <span class="muted">— bấm để chọn hoặc bỏ; số trên chip là câu hỏi + quiz khớp</span></div>
          <div data-slot="skills"></div>
        </div>
        <div class="setup-row">
          <div class="setup-label">Rank <span class="muted">— không chọn là mọi rank</span></div>
          <div data-slot="ranks"></div>
        </div>
        <div class="setup-row">
          <label class="setup-label" for="jd-name">Tên danh sách</label>
          <input class="input jd-name" id="jd-name" data-control="name" maxlength="80" autocomplete="off" value="${escapeHtml(d.name)}" placeholder="${escapeHtml(suggestName(d, track))}" />
        </div>
        <div class="setup-foot" data-slot="foot"></div>
      </div>`;
  }

  function noteHtml(d, mode) {
    if (!d.text.trim()) return `<p class="muted small">JD chỉ lưu trên trình duyệt của bạn, không gửi đi đâu.</p>`;
    const n = d.detected.length;
    const text = n
      ? `Nhận ra ${n} kỹ năng / từ khoá trong JD (chip có dấu •).${d.rankNote ? ` JD tuyển: ${d.rankNote}.` : ""}`
      : "Chưa nhận ra kỹ năng nào trong JD. Hãy dán phần yêu cầu kỹ thuật, hoặc chọn stack bên dưới.";
    const g = mode === "create" && d.guess;
    return `<p class="muted small" role="status">${escapeHtml(text)}</p>${
      g
        ? `<div class="notice jd-track-hint">JD này có vẻ tuyển <strong>${escapeHtml(g.track.name)}</strong>${
            g.terms.length ? ` (${escapeHtml(g.terms.slice(0, 4).join(", "))})` : ""
          }, trong khi bạn đang ở ${escapeHtml(track.name)}. Mỗi nền tảng có ngân hàng câu hỏi riêng.
          <a href="#/${g.track.id}/jd">Chuyển sang ${escapeHtml(g.track.name)} →</a></div>`
        : ""
    }`;
  }

  function skillsHtml(d) {
    const chosen = new Set(chosenSkills(d, track).map((s) => s.key));
    const inJd = new Set(d.detected.map((s) => s.key));
    const curated = curatedSkills(track);
    const others = [...d.detected.filter((s) => !s.curated), ...[...d.extra.values()].filter((s) => !inJd.has(s.key))];
    const counts = skillCounts(trackIndex(), [...curated, ...others], d.ranks);
    const chip = (s) => {
      const on = chosen.has(s.key);
      const n = counts.get(s.key) || 0;
      const tip = `${inJd.has(s.key) ? "Có trong JD · " : ""}${n ? `${n} câu hỏi + quiz khớp` : "Chưa có câu nào khớp trong rank đã chọn"}`;
      return `<button type="button" class="chip jd-chip${on ? " active" : ""}${inJd.has(s.key) ? " in-jd" : ""}${n ? "" : " none"}" data-skill="${escapeHtml(s.key)}" aria-pressed="${on}" title="${escapeHtml(tip)}">${escapeHtml(s.label)} <span class="count">${n}</span></button>`;
    };
    return `
      <div class="chips" role="group" aria-label="Kỹ năng gợi ý">${curated.map(chip).join("")}</div>
      ${
        others.length
          ? `<div class="jd-others"><span class="muted small">Từ khoá khác trong JD:</span><div class="chips" role="group" aria-label="Từ khoá khác trong JD">${others.map(chip).join("")}</div></div>`
          : ""
      }`;
  }

  function ranksHtml(d) {
    return `
      <div class="chips" role="group" aria-label="Rank">
        ${RANKS.map((r) => {
          const on = d.ranks.includes(r.id);
          return `<button type="button" class="chip rank-${r.color}${on ? " active" : ""}" data-rank="${r.id}" aria-pressed="${on}">${escapeHtml(r.name)} <span class="count">${escapeHtml(r.years)}</span></button>`;
        }).join("")}
      </div>
      ${d.rankNote && !d.ranksTouched ? `<p class="muted small">Theo JD (${escapeHtml(d.rankNote)}): đã chọn rank đó và rank ngay dưới, vì phỏng vấn thường hỏi cả kiến thức nền.</p>` : ""}`;
  }

  function footHtml(d, mode) {
    const skills = chosenSkills(d, track);
    let summary = "Dán JD hoặc chọn ít nhất một kỹ năng.";
    if (skills.length) {
      const m = matchList(trackIndex(), { skills, ranks: d.ranks });
      const dq = m.questions.filter((x) => x.direct).length;
      const dz = m.quiz.filter((x) => x.direct).length;
      const related = m.questions.length - dq;
      summary = `${skills.length} kỹ năng · khớp <strong>${dq}</strong> câu hỏi phỏng vấn và <strong>${dz}</strong> câu quiz${related ? ` · thêm ${related} câu hỏi cùng chủ đề` : ""}`;
    }
    const can = skills.length ? "" : " disabled";
    return `<span class="muted">${summary}</span>${
      mode === "create"
        ? `<button type="button" class="btn btn-primary" data-action="create"${can}>Tạo danh sách ôn →</button>`
        : `<span class="btn-row"><button type="button" class="btn btn-ghost" data-action="cancel-edit">Huỷ</button><button type="button" class="btn btn-primary" data-action="save-edit"${can}>Lưu thay đổi</button></span>`
    }`;
  }

  function renderFormParts() {
    const { d, mode } = form;
    slot("note").innerHTML = noteHtml(d, mode);
    slot("skills").innerHTML = skillsHtml(d);
    slot("ranks").innerHTML = ranksHtml(d);
    slot("foot").innerHTML = footHtml(d, mode);
    const name = el.querySelector("[data-control=name]");
    if (name) name.placeholder = suggestName(d, track);
  }

  function flushAnalyze() {
    if (!analyzeTimer) return;
    clearTimeout(analyzeTimer);
    analyzeTimer = null;
    analyze(form.d, track);
  }

  function formValues() {
    flushAnalyze();
    const { d } = form;
    return { name: d.name.trim() || suggestName(d, track), text: d.text, skills: chosenSkills(d, track).map(stored), ranks: [...d.ranks] };
  }

  function create() {
    const values = formValues();
    if (!values.skills.length) return;
    const saved = jdLists.save({ id: jdLists.newId(), track: track.id, ...values });
    trackEvent("jd/create", "Tạo danh sách ôn theo JD");
    createDraft = null;
    location.hash = `#/${track.id}/jd/${saved.id}`;
  }

  // ---------- Trang danh sách ----------
  function listCard(l) {
    const r = listReport(l);
    const dq = r.direct.questions.length;
    const labels = l.skills.map((s) => s.label);
    return `
      <a class="card jd-list-card lv-${r.overall.level}" href="#/${l.track}/jd/${encodeURIComponent(l.id)}">
        <span class="jd-list-top">
          <strong class="jd-list-name">${escapeHtml(l.name)}</strong>
          <span class="jd-ready" title="Độ sẵn sàng · ${escapeHtml(LEVELS[r.overall.level].label)}">${masteryPct(r.overall.score)}</span>
        </span>
        <span class="jd-tags">${labels
          .slice(0, 6)
          .map((x) => `<span class="jd-tag">${escapeHtml(x)}</span>`)
          .join("")}${labels.length > 6 ? `<span class="muted small">+${labels.length - 6}</span>` : ""}</span>
        <span class="muted small">${escapeHtml(rankList(l.ranks))} · ${dq} câu hỏi · ${r.direct.quiz.length} quiz · ${r.known}/${dq} đã thuộc · cập nhật ${formatDate(l.updated)}</span>
      </a>`;
  }

  function renderIndex() {
    const d = draftFor(track);
    form = { d, mode: "create" };
    const lists = jdLists.all(track.id);
    const elsewhere = jdLists.all().filter((l) => l.track !== track.id && getTrack(l.track));
    el.innerHTML = `
      <header class="view-head">
        <div class="eyebrow">ôn theo JD · ${escapeHtml(track.name)}</div>
        <h1>Ôn theo mô tả công việc (JD)</h1>
        <p class="subtitle">Dán JD của vị trí bạn ứng tuyển hoặc chọn stack. Site gom câu hỏi phỏng vấn và câu quiz ${escapeHtml(track.name)} sát nhất với JD thành một danh sách ôn riêng, kèm độ sẵn sàng theo từng kỹ năng.</p>
      </header>
      ${
        lists.length
          ? `<section>
              <div class="section-head"><h2>Danh sách của bạn</h2><span class="section-sub">${lists.length} danh sách ${escapeHtml(track.name)}</span></div>
              <div class="jd-lists">${lists.map(listCard).join("")}</div>
            </section>`
          : ""
      }
      <section>
        <div class="section-head"><h2>${lists.length ? "Tạo danh sách mới" : "Tạo danh sách ôn"}</h2></div>
        ${formHtml(d, "create")}
      </section>
      ${
        elsewhere.length
          ? `<p class="muted small jd-elsewhere">Danh sách ở nền tảng khác: ${elsewhere
              .map((l) => `<a href="#/${l.track}/jd/${encodeURIComponent(l.id)}">${escapeHtml(l.name)}</a> (${escapeHtml(getTrack(l.track).name)})`)
              .join(" · ")}</p>`
          : ""
      }
      ${
        lists.length
          ? ""
          : `<section class="how">
              <div class="section-head"><h2>Cách hoạt động</h2></div>
              <ol class="how-list">
                <li><strong>Nhận diện:</strong> site tìm kỹ năng trong JD (Bloc, Riverpod, MethodChannel, CI/CD, unit test…) và rank qua chức danh hoặc số năm kinh nghiệm. Bạn bật / tắt lại tuỳ ý.</li>
                <li><strong>Gom câu:</strong> câu hỏi và quiz nhắc tới kỹ năng của JD đứng đầu; kỹ năng càng đặc thù (Riverpod so với API) càng được ưu tiên. Sau đó là câu cùng chủ đề.</li>
                <li><strong>Luyện:</strong> ôn từng câu, làm quiz ${JD_QUIZ_SIZE} câu hoặc phỏng vấn thử rải đều các kỹ năng. Độ sẵn sàng của từng kỹ năng cập nhật theo kết quả.</li>
              </ol>
            </section>`
      }`;
    renderFormParts();
  }

  // ---------- Trang một danh sách ----------
  function questionCard(m, marks, labelOf) {
    const q = m.item;
    const status = marks[q.id] || "";
    const open = opened.has(q.id);
    const hits = m.direct
      ? m.skills.map((k) => `<span class="jd-tag">${escapeHtml(labelOf(k))}</span>`).join("")
      : `<span class="jd-tag related">cùng chủ đề</span>`;
    return `
      <article class="q-card${open ? " open" : ""}${status ? " is-" + status : ""}" data-id="${escapeHtml(q.id)}">
        <button type="button" class="q-head" data-action="toggle" aria-expanded="${open}">
          <span class="q-text">${fmt(q.q)}<span class="jd-tags jd-hits">${rankTag(q.rank)}${hits}</span></span>
          <span class="q-side">
            ${topicTag(q.topic)}
            <span class="q-status" aria-label="${status === "known" ? "Đã thuộc" : status === "review" ? "Cần ôn lại" : "Chưa ôn"}"></span>
          </span>
        </button>
        <div class="q-answer"><div class="q-answer-clip"><div class="q-answer-inner">
          <div class="answer-text">${fmt(q.a)}</div>
          ${codeOf(q)}
          ${docHtml(q)}
          ${creditHtml(q)}
          <div class="mark-row">
            <button type="button" class="mark-btn mark-known${status === "known" ? " active" : ""}" data-action="mark" data-value="known">✓ Đã thuộc</button>
            <button type="button" class="mark-btn mark-review${status === "review" ? " active" : ""}" data-action="mark" data-value="review">↻ Cần ôn lại</button>
            <button type="button" class="feedback-link share-link" data-action="share">↗ Chia sẻ</button>
            <a class="feedback-link" href="#/community/new?type=content&ref=${encodeURIComponent(q.id)}">Góp ý câu này</a>
          </div>
        </div></div></div>
      </article>`;
  }

  function summaryHtml(r) {
    const dq = r.direct.questions.length;
    const dz = r.direct.quiz.length;
    const cells = r.skills
      .map((s) => {
        if (!s.questions && !s.quiz) {
          return `<div class="gap-cell lv-none jd-skill">
              <span class="gap-name">${escapeHtml(s.label)}</span>
              <span class="gap-meta">Chưa có câu hỏi${list.ranks.length ? " ở rank đã chọn" : ""}</span>
              <a class="gap-meta jd-contribute" href="#/community/new?type=question">Góp câu hỏi →</a>
            </div>`;
        }
        const m = s.mastery;
        const pct = m.score === null ? 0 : Math.round(m.score * 100);
        const on = ui.skill === s.key;
        return `<button type="button" class="gap-cell jd-skill lv-${m.level}${m.few ? " few" : ""}${on ? " selected" : ""}" data-filter-skill="${escapeHtml(s.key)}" aria-pressed="${on}" title="Bấm để ${on ? "bỏ lọc" : "chỉ xem câu hỏi về kỹ năng này"}">
            <span class="gap-name">${escapeHtml(s.label)}</span>
            <span class="gap-score">${masteryPct(m.score)}<small>${LEVELS[m.level].label}</small></span>
            <span class="gap-meta">${s.questions} câu hỏi · ${s.quiz} quiz</span>
            <span class="gap-bar" aria-hidden="true"><span style="width:${pct}%"></span></span>
          </button>`;
      })
      .join("");
    return `
      <div class="tile-grid">
        <div class="tile lv-${r.overall.level}"><span class="tile-value jd-ready">${masteryPct(r.overall.score)}</span><span class="tile-label">độ sẵn sàng · ${escapeHtml(LEVELS[r.overall.level].label)}</span></div>
        <div class="tile"><span class="tile-value">${r.known}<small>/${dq}</small></span><span class="tile-label">câu hỏi đã thuộc</span></div>
        <div class="tile"><span class="tile-value">${r.quizDone}<small>/${dz}</small></span><span class="tile-label">câu quiz đã làm${r.quizDone ? ` · ${r.quizRight} đúng lần gần nhất` : ""}</span></div>
      </div>
      <section>
        <div class="section-head"><h2>Độ sẵn sàng theo kỹ năng</h2><span class="section-sub">Gộp kết quả quiz và phần tự chấm, như bản đồ lỗ hổng · bấm để lọc câu hỏi</span></div>
        <div class="gap-map">${cells}</div>
      </section>`;
  }

  function questionsHtml(r) {
    const marks = study.all();
    const labelOf = (key) => r.skills.find((s) => s.key === key)?.label || key;
    const scope = r.questions.filter((m) => (ui.related || m.direct) && (!ui.skill || m.skills.includes(ui.skill)));
    const statusOf = (m) => marks[m.item.id] || "new";
    const count = (id) => (id === "all" ? scope.length : scope.filter((m) => statusOf(m) === id).length);
    const shown = ui.status === "all" ? scope : scope.filter((m) => statusOf(m) === ui.status);
    const related = r.questions.length - r.direct.questions.length;
    const skill = ui.skill && r.skills.find((s) => s.key === ui.skill);
    return `
      <div class="section-head">
        <h2>Câu hỏi phỏng vấn</h2>
        <div class="seg seg-wrap" role="group" aria-label="Lọc theo trạng thái">
          ${STATUS_FILTERS.map(
            (s) => `<button type="button" data-status="${s.id}" class="${ui.status === s.id ? "active" : ""}" aria-pressed="${ui.status === s.id}">${s.label} <span class="count">${count(s.id)}</span></button>`,
          ).join("")}
        </div>
      </div>
      ${skill ? `<p class="jd-filter">Đang xem kỹ năng <strong>${escapeHtml(skill.label)}</strong> <button type="button" class="link-btn" data-filter-skill="${escapeHtml(skill.key)}">✕ Bỏ lọc</button></p>` : ""}
      ${
        shown.length
          ? `<div class="q-list jd-q-list">${shown
              .slice(0, ui.limit)
              .map((m) => questionCard(m, marks, labelOf))
              .join("")}</div>`
          : `<div class="empty"><p>${scope.length ? "Không có câu nào ở trạng thái này." : "Chưa có câu hỏi nào khớp. Thử chọn thêm rank hoặc kỹ năng."}</p></div>`
      }
      <div class="btn-row center jd-more">
        ${shown.length > ui.limit ? `<button type="button" class="btn btn-ghost" data-action="more">Xem thêm ${Math.min(PAGE, shown.length - ui.limit)} câu</button>` : ""}
        ${
          related && !ui.skill
            ? `<button type="button" class="link-btn" data-action="related">${ui.related ? "Ẩn câu cùng chủ đề" : `+ Thêm ${related} câu cùng chủ đề (không nhắc trực tiếp kỹ năng trong JD)`}</button>`
            : ""
        }
      </div>`;
  }

  function renderDetailParts() {
    const r = listReport(list);
    slot("summary").innerHTML = summaryHtml(r);
    slot("questions").innerHTML = questionsHtml(r);
  }

  function renderDetail() {
    form = null;
    const r = listReport(list);
    const dz = r.direct.quiz.length;
    el.innerHTML = `
      <a class="link-btn jd-back" href="#/${track.id}/jd">← Tất cả danh sách ôn theo JD</a>
      <header class="view-head">
        <div class="eyebrow">ôn theo JD · ${escapeHtml(track.name)} · ${escapeHtml(rankList(list.ranks))}</div>
        <h1>${escapeHtml(list.name)}</h1>
        <p class="subtitle">${r.skills.length} kỹ năng · ${r.direct.questions.length} câu hỏi phỏng vấn và ${dz} câu quiz nhắc trực tiếp kỹ năng trong JD. Tạo ${formatDate(list.created)}.</p>
      </header>
      <section class="card drill-cta jd-cta lead">
        <div><strong>Luyện theo JD này</strong>
          <p class="muted">Quiz và phỏng vấn thử lấy câu rải đều các kỹ năng trong JD, ưu tiên câu bạn đang sai hoặc chưa làm. Kết quả cập nhật độ sẵn sàng bên dưới.</p></div>
        <div class="btn-row">
          ${
            dz
              ? `<a class="btn btn-primary" href="#/${track.id}/quiz?jd=${encodeURIComponent(list.id)}">🎯 Quiz ${Math.min(JD_QUIZ_SIZE, r.quiz.length)} câu</a>`
              : `<button type="button" class="btn btn-primary" disabled title="Chưa có câu quiz khớp">🎯 Quiz</button>`
          }
          <a class="btn btn-ghost" href="#/${track.id}/interview?jd=${encodeURIComponent(list.id)}">🎙 Phỏng vấn thử</a>
        </div>
      </section>
      <div data-slot="summary"></div>
      <section data-slot="questions"></section>
      ${list.text ? `<details class="card jd-text"><summary>JD đã dán</summary><div class="jd-text-body">${fmt(list.text)}</div></details>` : ""}
      <div class="btn-row jd-manage">
        <button type="button" class="btn btn-ghost" data-action="edit">Sửa danh sách</button>
        <button type="button" class="btn btn-danger" data-action="delete">Xoá danh sách</button>
      </div>`;
    renderDetailParts();
  }

  function renderEdit() {
    const d = draftFromList(list, track);
    form = { d, mode: "edit" };
    el.innerHTML = `
      <a class="link-btn jd-back" href="#/${track.id}/jd/${encodeURIComponent(list.id)}">← Quay lại danh sách</a>
      <header class="view-head">
        <div class="eyebrow">sửa danh sách · ${escapeHtml(track.name)}</div>
        <h1>${escapeHtml(list.name)}</h1>
        <p class="subtitle">Sửa JD, bật / tắt kỹ năng hoặc đổi rank. Tiến độ ôn của từng câu vẫn giữ nguyên.</p>
      </header>
      ${formHtml(d, "edit")}`;
    renderFormParts();
    el.querySelector("[data-control=text]").focus();
  }

  function updateCard(id) {
    const card = el.querySelector(`.q-card[data-id="${CSS.escape(id)}"]`);
    if (card) card.classList.toggle("open", opened.has(id));
  }

  // ---------- Sự kiện ----------
  el.addEventListener("click", (e) => {
    const t = e.target.closest("button, [data-action]");
    if (!t || !el.contains(t) || t.disabled) return;

    if (form && t.dataset.skill) {
      toggleSkill(form.d, track, t.dataset.skill);
      renderFormParts();
      el.querySelector(`[data-skill="${CSS.escape(t.dataset.skill)}"]`)?.focus();
      return;
    }
    if (form && t.dataset.rank) {
      const d = form.d;
      d.ranksTouched = true;
      d.ranks = RANKS.map((r) => r.id).filter((id) => (id === t.dataset.rank ? !d.ranks.includes(id) : d.ranks.includes(id)));
      renderFormParts();
      el.querySelector(`[data-rank="${t.dataset.rank}"]`)?.focus();
      return;
    }
    if (list && t.dataset.filterSkill) {
      ui.skill = ui.skill === t.dataset.filterSkill ? null : t.dataset.filterSkill;
      ui.limit = PAGE;
      renderDetailParts();
      if (ui.skill) slot("questions").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (list && t.dataset.status) {
      ui.status = t.dataset.status;
      ui.limit = PAGE;
      slot("questions").innerHTML = questionsHtml(listReport(list));
      return;
    }

    const card = t.closest(".q-card");
    switch (t.dataset.action) {
      case "create":
        return create();
      case "save-edit": {
        const values = formValues();
        if (!values.skills.length) return;
        list = jdLists.save({ ...list, ...values });
        trackEvent("jd/edit", "Sửa danh sách ôn theo JD");
        return renderDetail();
      }
      case "cancel-edit":
        return renderDetail();
      case "edit":
        return renderEdit();
      case "delete":
        return confirmClick(t, "Xoá danh sách", () => {
          jdLists.remove(list.id);
          location.hash = `#/${track.id}/jd`;
        });
      case "toggle": {
        const id = card.dataset.id;
        if (!opened.delete(id)) opened.add(id);
        updateCard(id);
        t.setAttribute("aria-expanded", String(opened.has(id)));
        return;
      }
      case "mark": {
        const id = card.dataset.id;
        study.set(id, study.get(id) === t.dataset.value ? null : t.dataset.value);
        renderDetailParts();
        el.querySelector(`.q-card[data-id="${CSS.escape(id)}"] [data-value="${t.dataset.value}"]`)?.focus();
        return;
      }
      case "share": {
        const m = listReport(list).questions.find((x) => x.item.id === card.dataset.id);
        return m && shareItem(m.item);
      }
      case "more":
        ui.limit += PAGE;
        slot("questions").innerHTML = questionsHtml(listReport(list));
        return;
      case "related":
        ui.related = !ui.related;
        ui.limit = PAGE;
        slot("questions").innerHTML = questionsHtml(listReport(list));
        return;
    }
  });

  el.addEventListener("input", (e) => {
    if (!form) return;
    const control = e.target.dataset.control;
    if (control === "name") form.d.name = e.target.value;
    if (control === "text") {
      form.d.text = e.target.value;
      clearTimeout(analyzeTimer);
      analyzeTimer = setTimeout(() => {
        analyzeTimer = null;
        if (!form || !el.isConnected) return;
        analyze(form.d, track);
        renderFormParts();
      }, ANALYZE_DELAY);
    }
  });

  // ---------- Mở trang ----------
  const id = params[0];
  if (id) {
    list = jdLists.get(id);
    if (list && list.track !== track.id && getTrack(list.track)) {
      location.replace(`#/${list.track}/jd/${encodeURIComponent(list.id)}`);
      return;
    }
    if (!list) {
      el.innerHTML = `<div class="empty"><p>Không tìm thấy danh sách ôn này. Danh sách chỉ lưu trên trình duyệt đã tạo ra nó.</p>
        <a class="btn btn-primary" href="#/${track.id}/jd">Tạo danh sách ôn theo JD</a></div>`;
      return;
    }
    renderDetail();
  } else renderIndex();

  return { destroy: () => clearTimeout(analyzeTimer) };
}
