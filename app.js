const DOCS = {
  oop: {
    title: "Lập trình hướng đối tượng",
    files: [
      {
        name: "Tóm tắt Lập trình hướng đối tượng (C#)",
        meta: "PDF - 14 trang - 333 KB",
        url: "docs/oop-tom-tat-csharp.pdf"
      },
      {
        name: "Bộ câu hỏi vấn đáp OOP (C# WinForms)",
        meta: "PDF - 239 KB",
        url: "docs/oop-bo-cau-hoi-van-dap.pdf"
      },
      {
        name: "Web ôn tập OOP",
        meta: "oop-check-quiz.vercel.app",
        url: "https://oop-check-quiz.vercel.app/",
        isWeb: true
      }
    ]
  },
  pttkht: {
    title: "Phân tích và thiết kế hệ thống thông tin",
    files: [
      {
        name: "Bộ câu hỏi ôn tập vấn đáp tổng quát (LIF2003)",
        meta: "DOCX - 5 trang - 39 KB",
        url: "docs/pttkht-bo-cau-hoi-van-dap.docx"
      }
    ]
  }
};

const SUBJECTS = [
  { name: "Cấu trúc dữ liệu và giải thuật", credits: 3 },
  { name: "Lịch sử Đảng Cộng sản Việt Nam", credits: 2 },
  { name: "Xác suất và thống kê", credits: 3 },
  { name: "Lập trình hướng đối tượng", credits: 3 },
  { name: "Chủ nghĩa xã hội khoa học", credits: 3 },
  { name: "Phân tích và thiết kế hệ thống thông tin", credits: 3 },
  { name: "Cấu trúc máy tính và hệ điều hành", credits: 3 }
];

// Auto-remove exams whose scheduled time has passed
function prunePastExams() {
  const now = Date.now();
  const list = document.querySelector("#tab-schedule .exam-list");
  if (!list) return;

  list.querySelectorAll(".exam-item[data-exam-time]").forEach((item) => {
    const examTs = Date.parse(item.dataset.examTime);
    if (!Number.isNaN(examTs) && now > examTs) {
      item.remove();
    }
  });

  if (list.querySelectorAll(".exam-item").length === 0) {
    list.innerHTML = `<div class="card"><p class="hero-sub" style="margin-top:0;text-align:center;">Đã hoàn thành tất cả các môn thi học kỳ này.</p></div>`;
  }
}

prunePastExams();

// Tab switching with persistence
const tabBtns = document.querySelectorAll(".tab-btn");
const panels = {
  schedule: document.getElementById("tab-schedule"),
  grades: document.getElementById("tab-grades"),
  plan: document.getElementById("tab-plan")
};

function activateTab(target) {
  if (!panels[target]) return;
  tabBtns.forEach((b) => {
    const active = b.dataset.tab === target;
    b.classList.toggle("active", active);
    b.setAttribute("aria-selected", String(active));
  });
  Object.entries(panels).forEach(([key, panel]) => {
    const active = key === target;
    panel.classList.toggle("active", active);
    panel.hidden = !active;
  });
  try {
    localStorage.setItem("activeTab", target);
  } catch (_) {}
}

tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => activateTab(btn.dataset.tab));
});

try {
  const savedTab = localStorage.getItem("activeTab");
  if (savedTab && panels[savedTab]) activateTab(savedTab);
} catch (_) {}

// Document Modal
const docModal = document.getElementById("docModal");
const docModalTitle = document.getElementById("docModalTitle");
const docModalList = document.getElementById("docModalList");
const docModalClose = document.getElementById("docModalClose");

function openDocModal(key) {
  const data = DOCS[key];
  if (!data) return;
  docModalTitle.textContent = data.title;
  docModalList.innerHTML = data.files.map((f) => `
    <div class="doc-item">
      <div class="doc-info">
        <div class="doc-name">${f.name}</div>
        <div class="doc-meta">${f.meta}</div>
      </div>
      <div class="doc-actions">
        ${f.isWeb
          ? `<a class="doc-btn doc-btn-primary" href="${f.url}" target="_blank" rel="noopener">Mở web</a>`
          : `<a class="doc-btn doc-btn-ghost" href="${f.url}" download>Tải về</a>
             <a class="doc-btn doc-btn-primary" href="${f.url}" target="_blank" rel="noopener">Mở xem</a>`
        }
      </div>
    </div>
  `).join("");
  docModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeDocModal() {
  docModal.hidden = true;
  document.body.style.overflow = "";
}

document.querySelectorAll(".doc-link").forEach((btn) => {
  btn.addEventListener("click", () => openDocModal(btn.dataset.doc));
});
docModalClose.addEventListener("click", closeDocModal);
docModal.addEventListener("click", (e) => {
  if (e.target === docModal) closeDocModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !docModal.hidden) closeDocModal();
});

// TAB 2: 1-3-6 Score Calculator
const scores = SUBJECTS.map(() => ({ cc: "", gk: "", ck: "" }));
const subjectListEl = document.getElementById("subjectList");

function clampScore(val) {
  return Math.min(10, Math.max(0, Number(val) || 0));
}

function roundHalfUp1(num) {
  return Math.round((num + 1e-9) * 10) / 10;
}

function classify10(score10) {
  if (score10 >= 8.95) return { letter: "A+", gpa: 4.0, cls: "grade-a" };
  if (score10 >= 8.45) return { letter: "A", gpa: 3.7, cls: "grade-a" };
  if (score10 >= 7.95) return { letter: "B+", gpa: 3.5, cls: "grade-b" };
  if (score10 >= 6.95) return { letter: "B", gpa: 3.0, cls: "grade-b" };
  if (score10 >= 6.45) return { letter: "C+", gpa: 2.5, cls: "grade-c" };
  if (score10 >= 5.45) return { letter: "C", gpa: 2.0, cls: "grade-c" };
  if (score10 >= 4.95) return { letter: "D+", gpa: 1.5, cls: "grade-d" };
  if (score10 >= 3.95) return { letter: "D", gpa: 1.0, cls: "grade-d" };
  return { letter: "F", gpa: 0.0, cls: "grade-f" };
}

function evaluateSubject(idx) {
  const { cc, gk, ck } = scores[idx];
  if (cc !== "" && gk !== "" && ck === "") {
    const ccV = clampScore(cc);
    const gkV = clampScore(gk);
    const needBPlus = Math.ceil(((7.95 - 0.1 * ccV - 0.3 * gkV) / 0.6) * 10 - 1e-9) / 10;
    const needA = Math.ceil(((8.45 - 0.1 * ccV - 0.3 * gkV) / 0.6) * 10 - 1e-9) / 10;
    const txtB = needBPlus > 10 ? "B+ (>10)" : `B+ cần ${Math.max(0, needBPlus).toFixed(1)}`;
    const txtA = needA > 10 ? "A (>10)" : `A cần ${Math.max(0, needA).toFixed(1)}`;
    return { ready: false, hint: `Gợi ý CK: ${txtB} - ${txtA}` };
  }

  if (cc === "" || gk === "" || ck === "") {
    return { ready: false, hint: "Nhập điểm để tiếp tục" };
  }

  const raw = 0.1 * clampScore(cc) + 0.3 * clampScore(gk) + 0.6 * clampScore(ck);
  return { ready: true, score10: roundHalfUp1(raw), ...classify10(raw) };
}

function updateTermSummary() {
  let totalPts = 0;
  let totalCr = 0;
  SUBJECTS.forEach((sub, i) => {
    const info = evaluateSubject(i);
    if (info.ready) {
      totalPts += sub.credits * info.gpa;
      totalCr += sub.credits;
    }
  });
  const el = document.getElementById("termGpaDisplay");
  el.textContent = totalCr === 0 ? "-" : `${(totalPts / totalCr).toFixed(2)} / 4.0 (${totalCr} TC)`;
}

function updateSubjectResult(idx) {
  const box = document.getElementById(`sub-res-${idx}`);
  const info = evaluateSubject(idx);
  box.innerHTML = info.ready
    ? `<span class="sub-score10">TB: <strong>${info.score10.toFixed(1)}</strong> / 10</span>
       <span class="grade-badge ${info.cls}">Loại ${info.letter} (${info.gpa.toFixed(1)})</span>`
    : `<span class="sub-hint">${info.hint}</span>`;
  updateTermSummary();
}

function renderSubjects() {
  subjectListEl.innerHTML = SUBJECTS.map((sub, idx) => `
    <div class="card subject-card">
      <div class="subject-head">
        <div class="exam-title">${sub.name} - ${sub.credits} TC</div>
      </div>
      <div class="score-inputs">
        <label class="mini-field">
          <span>CC (10%)</span>
          <input type="number" class="mini-input" data-type="cc" data-index="${idx}" min="0" max="10" step="0.1" placeholder="0 - 10" value="${scores[idx].cc}" />
        </label>
        <label class="mini-field">
          <span>GK (30%)</span>
          <input type="number" class="mini-input" data-type="gk" data-index="${idx}" min="0" max="10" step="0.1" placeholder="0 - 10" value="${scores[idx].gk}" />
        </label>
        <label class="mini-field">
          <span>CK (60%)</span>
          <input type="number" class="mini-input" data-type="ck" data-index="${idx}" min="0" max="10" step="0.1" placeholder="0 - 10" value="${scores[idx].ck}" />
        </label>
      </div>
      <div class="sub-result" id="sub-res-${idx}"></div>
    </div>
  `).join("");

  subjectListEl.querySelectorAll(".mini-input").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const idx = Number(e.target.dataset.index);
      scores[idx][e.target.dataset.type] = e.target.value;
      updateSubjectResult(idx);
    });
  });

  SUBJECTS.forEach((_, idx) => updateSubjectResult(idx));
}

document.getElementById("resetScores").addEventListener("click", () => {
  scores.forEach((s) => { s.cc = ""; s.gk = ""; s.ck = ""; });
  renderSubjects();
});

renderSubjects();

// TAB 3: GPA Planner
const planGpaEl = document.getElementById("planGpa");
const planDoneEl = document.getElementById("planDoneCredits");
const planTargetEl = document.getElementById("planTargetGpa");
const planTotalEl = document.getElementById("planTotalCredits");
const targetPills = document.querySelectorAll(".target-pill");

targetPills.forEach((pill) => {
  pill.addEventListener("click", () => {
    targetPills.forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    planTargetEl.value = pill.dataset.target;
    updatePlan();
  });
});

planTargetEl.addEventListener("input", () => {
  const val = Number(planTargetEl.value);
  targetPills.forEach((p) => p.classList.toggle("active", Number(p.dataset.target) === val));
  updatePlan();
});

[planGpaEl, planDoneEl, planTotalEl].forEach((el) => el.addEventListener("input", updatePlan));

function getTargetLabel(t) {
  if (t >= 3.6) return `Xuất sắc (${t.toFixed(2)})`;
  if (t >= 3.2) return `Giỏi (${t.toFixed(2)})`;
  if (t >= 2.5) return `Khá (${t.toFixed(2)})`;
  return `Mục tiêu (${t.toFixed(2)})`;
}

function buildCombinations(coursesCount, neededAvg) {
  if (coursesCount <= 0) return [];
  const targetPoints = neededAvg * coursesCount;
  const maxPoints = targetPoints + 0.35 * coursesCount;
  const maxAPlus = neededAvg <= 3.7 ? 0 : coursesCount;
  const combos = [];

  for (let aPlus = 0; aPlus <= maxAPlus; aPlus++) {
    for (let a = 0; a <= coursesCount - aPlus; a++) {
      for (let bPlus = 0; bPlus <= coursesCount - aPlus - a; bPlus++) {
        for (let b = 0; b <= coursesCount - aPlus - a - bPlus; b++) {
          const c = coursesCount - aPlus - a - bPlus - b;
          const pts = aPlus * 4.0 + a * 3.7 + bPlus * 3.5 + b * 3.0 + c * 2.0;
          if (pts + 1e-6 >= targetPoints && pts <= maxPoints) {
            combos.push({ aPlus, a, bPlus, b, c, diff: pts - targetPoints });
          }
        }
      }
    }
  }

  combos.sort((x, y) => x.diff - y.diff || (y.bPlus + y.b) - (x.bPlus + x.b));
  return combos.slice(0, 4);
}

function updatePlan() {
  const gpaRaw = planGpaEl.value;
  const doneRaw = planDoneEl.value;
  const totalCredits = Math.max(1, Number(planTotalEl.value) || 130);
  const targetGpa = Math.min(4, Math.max(0, Number(planTargetEl.value) || 0));

  const doneCredits = doneRaw === "" ? 0 : Math.min(totalCredits, Math.max(0, Number(doneRaw) || 0));
  const pct = Math.min(100, Math.round((doneCredits / totalCredits) * 100));
  document.getElementById("planProgressFill").style.width = `${pct}%`;
  document.getElementById("planProgressText").textContent = `Đã tích lũy ${doneCredits}/${totalCredits} tín chỉ`;

  const waysSection = document.getElementById("planWaysSection");
  if (gpaRaw === "" || doneRaw === "") {
    document.getElementById("planCurrentDisplay").textContent = "-";
    document.getElementById("planCreditsDisplay").textContent = "/ 4.0";
    document.getElementById("planResultTitle").textContent = "Nhập GPA & tín chỉ hiện tại";
    document.getElementById("planRemainingCourses").textContent = "";
    document.getElementById("planNeededAvg").textContent = "Điền số liệu ở trên để xem kế hoạch điểm cho các tín chỉ còn lại.";
    waysSection.hidden = true;
    return;
  }

  const currentGpa = Math.min(4, Math.max(0, Number(gpaRaw) || 0));
  const remainCredits = Math.max(0, totalCredits - doneCredits);
  const estCourses = Math.max(1, Math.round(remainCredits / 3));

  document.getElementById("planCurrentDisplay").textContent = currentGpa.toFixed(2);
  document.getElementById("planCreditsDisplay").textContent = `/ 4.0 - ${doneCredits} tín chỉ`;
  document.getElementById("planResultTitle").textContent = `Để đạt ${getTargetLabel(targetGpa)}`;

  if (remainCredits === 0) {
    document.getElementById("planRemainingCourses").textContent = "Đã đủ tín chỉ";
    document.getElementById("planNeededAvg").textContent = currentGpa >= targetGpa
      ? "Bạn đã hoàn thành chương trình và đạt mục tiêu."
      : "Đã hết tín chỉ mới — cần đăng ký học cải thiện các môn điểm thấp.";
    waysSection.hidden = true;
    return;
  }

  const neededAvg = (targetGpa * totalCredits - currentGpa * doneCredits) / remainCredits;
  document.getElementById("planRemainingCourses").textContent = `còn ~${estCourses} môn`;

  if (neededAvg <= 0) {
    document.getElementById("planNeededAvg").textContent = `Bạn đã vượt mục tiêu! Chỉ cần qua môn cho ${remainCredits} tín chỉ còn lại.`;
    waysSection.hidden = true;
    return;
  }

  if (neededAvg > 4.0) {
    document.getElementById("planNeededAvg").textContent =
      `Cần trung bình ${neededAvg.toFixed(2)} cho ${remainCredits} tín chỉ còn lại (> 4.0). Hãy học cải thiện thêm các môn điểm D/C cũ.`;
    waysSection.hidden = true;
    return;
  }

  document.getElementById("planNeededAvg").textContent =
    `Trung bình cần ${neededAvg.toFixed(2)} / 4.0 cho ${remainCredits} tín chỉ còn lại`;

  const combos = buildCombinations(estCourses, neededAvg);
  if (combos.length === 0) {
    waysSection.hidden = true;
    return;
  }

  document.getElementById("planWaysBody").innerHTML = combos.map((c, i) => `
    <tr>
      <td>${i + 1}</td>
      <td>${c.aPlus || "-"}</td>
      <td><strong>${c.a || "-"}</strong></td>
      <td>${c.bPlus || "-"}</td>
      <td>${c.b || "-"}</td>
      <td>${c.c || "-"}</td>
    </tr>
  `).join("");
  waysSection.hidden = false;
}

updatePlan();
