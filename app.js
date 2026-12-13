const AppState = {
  studentName: "Explorer",
  student: null,
  dailyProblemId: null,

  async init() {
    this.spawnFloatingMath();

    // Render SVG mascots
    document.getElementById("hero-friends-stage").innerHTML =
      MathverseCharacters.getBoySVG("happy") + MathverseCharacters.getGirlSVG("excited");
    document.getElementById("ai-chars-stage").innerHTML =
      MathverseCharacters.getBoySVG("happy") + MathverseCharacters.getGirlSVG("thinking");

    // Intro controls
    document.getElementById("btn-skip-intro").onclick = () => MathverseCharacters.finishIntro();
    document.getElementById("btn-replay-intro").onclick = () => MathverseCharacters.startIntro();
    document.getElementById("btn-watch-intro-again").onclick = () => MathverseCharacters.startIntro();

    // Navigation buttons
    document.querySelectorAll(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.section));
    });

    // Theorem tabs
    document.querySelectorAll(".thm-tab").forEach(btn => {
      btn.addEventListener("click", () => TheoremStudio.render(btn.dataset.thm));
    });
    TheoremStudio.render("euler");

    // Lab filters & actions
    document.getElementById("lab-filter-theorem").onchange = () => MathLabAndAI.loadProblems();
    document.getElementById("lab-filter-difficulty").onchange = () => MathLabAndAI.loadProblems();
    document.getElementById("btn-submit-answer").onclick = () => MathLabAndAI.submitAnswer();
    document.getElementById("btn-stuck-help").onclick = () => MathLabAndAI.openStuckHelp();

    // AI Chat Form
    document.getElementById("ai-chat-form").onsubmit = e => {
      e.preventDefault();
      const input = document.getElementById("ai-chat-input");
      const text = input.value.trim();
      if (!text) return;
      document.getElementById("ai-chat-history").innerHTML += `<div class="chat-msg user">${text}</div>`;
      input.value = "";
      MathLabAndAI.callAiTutor("chat", text);
    };

    document.getElementById("btn-ai-narrate-board").onclick = () => {
      const stepsText = Array.from(document.querySelectorAll("#ai-blackboard-steps li"))
        .map(li => li.textContent)
        .join(". ");
      MathverseCharacters.speakText(stepsText, 1.15);
    };

    // Student Name Change
    document.getElementById("student-name-input").onchange = e => {
      this.studentName = e.target.value.trim() || "Explorer";
      this.refreshDashboard();
    };

    // Quiz Sprint Button
    document.getElementById("btn-start-quiz").onclick = () => this.startQuizSprint();

    RealWorldTheater.init();
    await this.loadDailyChallenge();
    await MathLabAndAI.loadProblems();
    await this.refreshDashboard();

    // Launch Animated Classroom Intro
    MathverseCharacters.startIntro();
  },

  spawnFloatingMath() {
    const symbols = ["∑", "π", "φ(n)", "≡", "mod", "p−1", "(p−1)!", "∞", "gcd", "λ"];
    const container = document.getElementById("floating-universe");
    for (let i = 0; i < 22; i++) {
      const el = document.createElement("span");
      el.className = "float-symbol";
      el.textContent = symbols[i % symbols.length];
      el.style.left = `${(i * 4.7) % 98}%`;
      el.style.fontSize = `${14 + (i % 4) * 6}px`;
      el.style.animationDuration = `${14 + (i % 10)}s`;
      el.style.animationDelay = `-${i * 1.3}s`;
      container.appendChild(el);
    }
  },

  async loadDailyChallenge() {
    const res = await fetch("/api/daily-challenge").then(r => r.json());
    if (res.problem) {
      this.dailyProblemId = res.problem.id;
      document.getElementById("daily-title").textContent = `${res.problem.title} (${res.problem.theorem.toUpperCase()})`;
      document.getElementById("daily-question").textContent = res.problem.question;
    }
  },

  async refreshDashboard() {
    const res = await fetch(`/api/dashboard?student=${encodeURIComponent(this.studentName)}`).then(r => r.json());
    this.student = res.student;

    document.getElementById("header-xp-badge").textContent = `${res.student.xp} XP`;
    document.getElementById("lab-solved-stat").textContent = `${res.student.solvedCount}/${res.totalProblems}`;
    document.getElementById("lab-xp-stat").textContent = res.student.xp;

    document.getElementById("dash-xp").textContent = res.student.xp;
    document.getElementById("dash-solved").textContent = `${res.student.solvedCount}/${res.totalProblems}`;
    document.getElementById("dash-streak").textContent = `${res.student.streak}d`;

    const pct = Math.min(100, Math.round((res.student.solvedCount / Math.max(1, res.totalProblems)) * 100));
    document.getElementById("dash-mastery-fill").style.width = `${pct}%`;

    const badgesEl = document.getElementById("dash-badges-grid");
    badgesEl.innerHTML = (res.allBadges || []).map(b => {
      const unlocked = (res.student.badges || []).includes(b.id);
      return `<div class="badge-chip ${unlocked ? "" : "locked"}" title="${b.description}">${b.icon} ${b.title}</div>`;
    }).join("");

    const sbBody = document.getElementById("scoreboard-body");
    sbBody.innerHTML = (res.leaderboard || []).map((s, idx) => `
      <tr>
        <td>#${idx + 1}</td>
        <td><strong>${s.name}</strong></td>
        <td>${s.solvedCount}</td>
        <td style="color:var(--neon-cyan); font-weight:700;">${s.xp} XP</td>
      </tr>`).join("");
  },

  startQuizSprint() {
    const pool = [...MathLabAndAI.problems].sort(() => Math.random() - 0.5).slice(0, 3);
    const box = document.getElementById("quiz-zone-container");
    if (pool.length === 0) return;

    box.innerHTML = pool.map((p, idx) => `
      <div style="margin-bottom:0.85rem; padding:0.75rem; background:var(--bg-card-soft); border-radius:10px;">
        <strong>Q${idx + 1}: ${p.question}</strong>
        <div style="margin-top:0.4rem;">
          <input type="text" id="quiz-ans-${idx}" data-pid="${p.id}" placeholder="Your answer..."
                 style="padding:0.4rem; border-radius:6px; border:1px solid var(--lavender); background:var(--bg-deep); color:#fff;">
        </div>
      </div>
    `).join("") + `<button class="btn-neon" onclick="AppState.gradeQuizSprint()">Submit Quiz Sprint</button><div id="quiz-sprint-result" style="margin-top:0.75rem;"></div>`;
  },

  async gradeQuizSprint() {
    const inputs = document.querySelectorAll("[id^='quiz-ans-']");
    let score = 0;
    for (const inp of inputs) {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentName: this.studentName,
          problemId: inp.dataset.pid,
          userAnswer: inp.value
        })
      }).then(r => r.json());
      if (res.correct) score++;
    }
    document.getElementById("quiz-sprint-result").innerHTML =
      `<strong>Quiz Complete! You scored ${score} / ${inputs.length}!</strong>`;
    await this.refreshDashboard();
  }
};

function navigateTo(sectionId) {
  document.querySelectorAll(".page-view").forEach(v => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

  const target = document.getElementById(`view-${sectionId}`);
  if (target) target.classList.add("active");

  const navBtn = document.querySelector(`.nav-btn[data-section="${sectionId}"]`);
  if (navBtn) navBtn.classList.add("active");
}

function openTheoremTab(thm) {
  navigateTo("theorems");
  TheoremStudio.render(thm);
}

function jumpToDailyInLab() {
  navigateTo("mathlab");
  if (AppState.dailyProblemId) {
    MathLabAndAI.selectProblem(AppState.dailyProblemId);
  }
}

window.addEventListener("DOMContentLoaded", () => AppState.init());