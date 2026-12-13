const MathLabAndAI = {
  problems: [],
  activeProblem: null,
  selectedMcq: "",

  async loadProblems() {
    const thm = document.getElementById("lab-filter-theorem").value;
    const diff = document.getElementById("lab-filter-difficulty").value;
    const res = await fetch(`/api/problems?theorem=${encodeURIComponent(thm)}&difficulty=${encodeURIComponent(diff)}`).then(r => r.json());
    this.problems = res.problems || [];
    this.renderProblemList();
    if (this.problems.length > 0) {
      this.selectProblem(this.problems[0].id);
    }
  },

  renderProblemList() {
    const listEl = document.getElementById("lab-problem-list");
    const solvedIds = AppState.student?.solvedIds || [];

    listEl.innerHTML = this.problems.map(p => {
      const isSolved = solvedIds.includes(p.id);
      const isActive = this.activeProblem && this.activeProblem.id === p.id;
      return `
        <button class="prob-item-btn ${isActive ? "active" : ""} ${isSolved ? "solved" : ""}"
                onclick="MathLabAndAI.selectProblem('${p.id}')">
          <div style="font-size:0.75rem; color:var(--neon-cyan); text-transform:uppercase;">
            ${p.theorem} • ${p.difficulty} ${isSolved ? "✅" : ""}
          </div>
          <strong>${p.title}</strong>
        </button>`;
    }).join("");
  },

  selectProblem(id) {
    const p = this.problems.find(x => x.id === id);
    if (!p) return;
    this.activeProblem = p;
    this.selectedMcq = "";
    this.renderProblemList();

    document.getElementById("lab-prob-badge").textContent = `${p.theorem.toUpperCase()} • ${p.difficulty}`;
    document.getElementById("lab-prob-xp").textContent = `+${p.xp} XP`;
    document.getElementById("lab-prob-title").textContent = p.title;
    document.getElementById("lab-prob-question").textContent = p.question;

    const fb = document.getElementById("lab-feedback-box");
    fb.classList.add("hidden");
    fb.innerHTML = "";

    const ansArea = document.getElementById("lab-answer-area");
    if (p.type === "mcq" && p.options && p.options.length > 0) {
      ansArea.innerHTML = `
        <div class="mcq-options">
          ${p.options.map(opt => `
            <button type="button" class="mcq-option-btn" onclick="MathLabAndAI.pickMcq(this, '${opt}')">${opt}</button>
          `).join("")}
        </div>`;
    } else {
      ansArea.innerHTML = `<input type="text" id="lab-numeric-input" placeholder="Enter integer answer..." />`;
    }
  },

  pickMcq(btn, val) {
    this.selectedMcq = val;
    document.querySelectorAll(".mcq-option-btn").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
  },

  async submitAnswer() {
    if (!this.activeProblem) return;
    let userAnswer = this.activeProblem.type === "mcq"
      ? this.selectedMcq
      : (document.getElementById("lab-numeric-input")?.value || "");

    if (!userAnswer.trim()) {
      alert("Please enter or select an answer first!");
      return;
    }

    const res = await fetch("/api/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentName: AppState.studentName,
        problemId: this.activeProblem.id,
        userAnswer
      })
    }).then(r => r.json());

    const fb = document.getElementById("lab-feedback-box");
    fb.classList.remove("hidden");
    fb.classList.toggle("wrong", !res.correct);

    fb.innerHTML = `
      <h4>${res.correct ? `🎉 Spot On! (+${res.earnedXp} XP)` : `🤔 Not Quite! Correct Answer: ${res.correctAnswer}`}</h4>
      <p style="margin:0.4rem 0;">${res.explanation}</p>
      <strong>Step-by-Step Verification:</strong>
      <ol class="step-list">${res.steps.map(s => `<li>${s}</li>`).join("")}</ol>
      ${res.newlyUnlocked && res.newlyUnlocked.length ? `<p style="color:#fde047; margin-top:0.5rem;">🏅 Badge Unlocked: ${res.newlyUnlocked.join(", ")}</p>` : ""}
    `;

    await AppState.refreshDashboard();
    this.renderProblemList();
  },

  async openStuckHelp() {
    navigateTo("ai-friend");
    await this.callAiTutor("explain", "I am stuck on this problem, please help me!");
  },

  async callAiTutor(mode, userMessage) {
    const res = await fetch("/api/ai-tutor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        problemId: this.activeProblem ? this.activeProblem.id : "",
        questionText: this.activeProblem ? this.activeProblem.question : "",
        userMessage,
        mode
      })
    }).then(r => r.json());

    const history = document.getElementById("ai-chat-history");
    history.innerHTML += `
      <div class="chat-msg bot">
        <strong>${res.speaker}:</strong> ${res.reply}
      </div>`;
    history.scrollTop = history.scrollHeight;

    const board = document.getElementById("ai-blackboard-steps");
    if (res.blackboardSteps && res.blackboardSteps.length > 0) {
      board.innerHTML = res.blackboardSteps.map(s => `<li class="chalk-line">${s}</li>`).join("");
    }

    MathverseCharacters.speakText(res.reply, 1.15);
  }
};

function triggerAiHelpMode(mode) {
  MathLabAndAI.callAiTutor(mode, mode === "video_script" ? "Show me a chalkboard video explanation" : "Explain it step by step");
}
function focusAiChatInput() {
  document.getElementById("ai-chat-input").focus();
}
function sendQuickAiPrompt(text) {
  const history = document.getElementById("ai-chat-history");
  history.innerHTML += `<div class="chat-msg user">${text}</div>`;
  MathLabAndAI.callAiTutor("chat", text);
}