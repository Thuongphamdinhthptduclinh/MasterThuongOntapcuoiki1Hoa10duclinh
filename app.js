let currentExamIndex = 0;
let submitted = false;
let timerInterval = null;
let secondsLeft = 45 * 60;
let timerRunning = false;

const examSelector = document.getElementById("examSelector");
const examContent = document.getElementById("examContent");
const currentExamTitle = document.getElementById("currentExamTitle");
const lastScoreText = document.getElementById("lastScoreText");
const timerEl = document.getElementById("timer");
const toggleTimerBtn = document.getElementById("toggleTimerBtn");
const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const scoreBanner = document.getElementById("scoreBanner");
const scoreHeadline = document.getElementById("scoreHeadline");
const scoreDetail = document.getElementById("scoreDetail");

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;
  toggleTimerBtn.textContent = "Bắt đầu tính giờ";
}

function resetTimer() {
  stopTimer();
  secondsLeft = 45 * 60;
  timerEl.textContent = formatTime(secondsLeft);
  timerEl.classList.remove("low");
}

toggleTimerBtn.addEventListener("click", () => {
  if (timerRunning) {
    stopTimer();
    return;
  }
  timerRunning = true;
  toggleTimerBtn.textContent = "Tạm dừng";
  timerInterval = setInterval(() => {
    secondsLeft--;
    timerEl.textContent = formatTime(Math.max(0, secondsLeft));
    if (secondsLeft <= 300) timerEl.classList.add("low");
    if (secondsLeft <= 0) {
      stopTimer();
      gradeExam();
    }
  }, 1000);
});

function renderSelector() {
  examSelector.innerHTML = "";
  window.EXAMS.forEach((ex, idx) => {
    const btn = document.createElement("button");
    btn.className = "exam-tab" + (idx === currentExamIndex ? " active" : "");
    btn.innerHTML = `<span class="tab-title">${ex.shortTitle}</span><span class="tab-sub">${ex.subtitle}</span>`;
    btn.addEventListener("click", () => {
      currentExamIndex = idx;
      renderExam();
    });
    examSelector.appendChild(btn);
  });
}

function renderExam() {
  submitted = false;
  resetTimer();
  scoreBanner.classList.remove("show");
  renderSelector();

  const ex = window.EXAMS[currentExamIndex];
  currentExamTitle.textContent = ex.shortTitle + " — " + ex.subtitle;
  const saved = localStorage.getItem("hoa10_score_" + ex.id);
  lastScoreText.textContent = saved ? `(Điểm gần nhất: ${saved})` : "";

  let html = `<div class="section-card"><h2 class="section-title">${ex.title}</h2><p style="font-size:0.9rem;color:#475569;">Làm trực tiếp trên web rồi nhấn <strong>Nộp bài &amp; Chấm điểm</strong> để xem đáp án và hướng dẫn giải chi tiết.</p></div>`;

  if (ex.part1.length) {
    html += `<div class="section-card"><h2 class="section-title">PHẦN I. TRẮC NGHIỆM NHIỀU PHƯƠNG ÁN LỰA CHỌN (${ex.part1.length} câu)</h2>`;
    ex.part1.forEach((q, qi) => {
      html += `<div class="question" id="p1-q-${qi}">
        <div class="q-stem">${q.stem}</div>
        <div class="options">
          ${q.options.map((opt, oi) => `
            <label class="option" id="p1-q-${qi}-opt-${oi}">
              <input type="radio" name="p1-${qi}" value="${oi}" />
              <span>${opt}</span>
            </label>`).join("")}
        </div>
        ${q.explain ? `<div class="feedback" id="p1-fb-${qi}"><strong>Giải thích:</strong> ${q.explain}</div>` : ""}
      </div>`;
    });
    html += `</div>`;
  }

  if (ex.part2.length) {
    html += `<div class="section-card"><h2 class="section-title">PHẦN II. TRẮC NGHIỆM ĐÚNG / SAI (${ex.part2.length} câu)</h2>`;
    ex.part2.forEach((q, qi) => {
      html += `<div class="question" id="p2-q-${qi}">
        <div class="q-stem">${q.stem}</div>
        <div class="tf-list">
          ${q.items.map((it, ii) => `
            <div class="tf-item" id="p2-q-${qi}-it-${ii}">
              <div class="tf-text"><strong>${it.label}</strong> ${it.text}</div>
              <div class="tf-btns">
                <label><input type="radio" name="p2-${qi}-${ii}" value="true" /> Đúng</label>
                <label><input type="radio" name="p2-${qi}-${ii}" value="false" /> Sai</label>
              </div>
            </div>`).join("")}
        </div>
        ${q.explain ? `<div class="feedback" id="p2-fb-${qi}"><strong>Giải thích:</strong> ${q.explain}</div>` : ""}
      </div>`;
    });
    html += `</div>`;
  }

  if (ex.part3.length) {
    html += `<div class="section-card"><h2 class="section-title">PHẦN III. TRẢ LỜI NGẮN (${ex.part3.length} câu)</h2>`;
    ex.part3.forEach((q, qi) => {
      html += `<div class="question" id="p3-q-${qi}">
        <div class="q-stem">${q.stem}</div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <input type="text" class="short-input" id="p3-in-${qi}" placeholder="Nhập đáp án..." />
          <span id="p3-ans-${qi}" style="font-size:0.88rem;color:#0f766e;font-weight:600;display:none;">Đáp án: ${q.answer}</span>
        </div>
        ${q.explain ? `<div class="feedback" id="p3-fb-${qi}"><strong>Giải thích:</strong> ${q.explain}</div>` : ""}
      </div>`;
    });
    html += `</div>`;
  }

  if (ex.part4.length) {
    html += `<div class="section-card"><h2 class="section-title">PHẦN IV. TỰ LUẬN (${ex.part4.length} câu)</h2>`;
    ex.part4.forEach((q, qi) => {
      html += `<div class="question">
        <div class="q-stem">${q.stem}</div>
        <button class="btn btn-outline" onclick="document.getElementById('p4-ans-${qi}').classList.toggle('show')">Xem / Ẩn hướng dẫn giải</button>
        <div class="essay-answer" id="p4-ans-${qi}">${q.answer}</div>
      </div>`;
    });
    html += `</div>`;
  }

  examContent.innerHTML = html;
}

function normalizeNum(s) {
  return (s || "").trim().replace(/\s+/g, "").replace(",", ".").replace("−", "-");
}

function gradeExam() {
  if (submitted) return;
  submitted = true;
  stopTimer();

  const ex = window.EXAMS[currentExamIndex];
  let correctP1 = 0;
  let correctP2Items = 0, totalP2Items = 0;
  let correctP3 = 0;

  ex.part1.forEach((q, qi) => {
    const sel = document.querySelector(`input[name="p1-${qi}"]:checked`);
    const correctEl = document.getElementById(`p1-q-${qi}-opt-${q.answer}`);
    if (correctEl) correctEl.classList.add("correct");
    if (sel) {
      const val = Number(sel.value);
      if (val === q.answer) correctP1++;
      else document.getElementById(`p1-q-${qi}-opt-${val}`).classList.add("wrong");
    }
    const fb = document.getElementById(`p1-fb-${qi}`);
    if (fb) fb.classList.add("show");
  });

  ex.part2.forEach((q, qi) => {
    q.items.forEach((it, ii) => {
      totalP2Items++;
      const sel = document.querySelector(`input[name="p2-${qi}-${ii}"]:checked`);
      const row = document.getElementById(`p2-q-${qi}-it-${ii}`);
      if (sel) {
        const val = sel.value === "true";
        if (val === it.answer) {
          correctP2Items++;
          row.classList.add("correct");
        } else {
          row.classList.add("wrong");
        }
      } else {
        row.classList.add("wrong");
      }
    });
    const fb = document.getElementById(`p2-fb-${qi}`);
    if (fb) fb.classList.add("show");
  });

  ex.part3.forEach((q, qi) => {
    const input = document.getElementById(`p3-in-${qi}`);
    const ansSpan = document.getElementById(`p3-ans-${qi}`);
    ansSpan.style.display = "inline";
    if (normalizeNum(input.value) === normalizeNum(q.answer)) {
      correctP3++;
      input.classList.add("correct");
    } else {
      input.classList.add("wrong");
    }
    const fb = document.getElementById(`p3-fb-${qi}`);
    if (fb) fb.classList.add("show");
  });

  document.querySelectorAll(".essay-answer").forEach(el => el.classList.add("show"));

  const p1Score = ex.part1.length ? (correctP1 / ex.part1.length) * 3 : 0;
  const p2Score = totalP2Items ? (correctP2Items / totalP2Items) * 2 : 0;
  const p3Score = ex.part3.length ? (correctP3 / ex.part3.length) * 2 : 0;
  const maxAuto = (ex.part1.length ? 3 : 0) + (totalP2Items ? 2 : 0) + (ex.part3.length ? 2 : 0);
  const totalAuto = p1Score + p2Score + p3Score;

  const summary = `${totalAuto.toFixed(2)} / ${maxAuto.toFixed(2)} điểm (chưa tính tự luận)`;
  localStorage.setItem("hoa10_score_" + ex.id, summary);
  lastScoreText.textContent = `(Điểm gần nhất: ${summary})`;

  scoreHeadline.textContent = `Kết quả: ${summary}`;
  scoreDetail.innerHTML =
    (ex.part1.length ? `Phần I: <strong>${correctP1}/${ex.part1.length}</strong> • ` : "") +
    (totalP2Items ? `Phần II: <strong>${correctP2Items}/${totalP2Items} ý đúng</strong> • ` : "") +
    (ex.part3.length ? `Phần III: <strong>${correctP3}/${ex.part3.length}</strong>` : "");
  scoreBanner.classList.add("show");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

submitBtn.addEventListener("click", gradeExam);
resetBtn.addEventListener("click", renderExam);

renderExam();
