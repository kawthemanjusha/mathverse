const MathverseCharacters = {
  getBoySVG(expression = "happy") {
    const mouth = expression === "thinking"
      ? `<circle cx="62" cy="74" r="4" fill="#1e1b4b"/>`
      : `<path d="M52 72 Q60 80 68 72" stroke="#1e1b4b" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return `
      <svg viewBox="0 0 120 140" width="120" height="140" aria-label="Aarav">
        <circle cx="60" cy="60" r="32" fill="#fbd38d"/>
        <path d="M28 54 Q32 22 60 22 Q88 22 92 54 Q76 38 60 40 Q44 38 28 54 Z" fill="#1e1b4b"/>
        <circle cx="48" cy="56" r="4" fill="#1e1b4b"/>
        <circle cx="72" cy="56" r="4" fill="#1e1b4b"/>
        <circle cx="49" cy="55" r="1.5" fill="#fff"/>
        <circle cx="73" cy="55" r="1.5" fill="#fff"/>
        ${mouth}
        <path d="M32 135 Q36 96 60 96 Q84 96 88 135 Z" fill="#2563eb"/>
        <text x="60" y="122" text-anchor="middle" fill="#22d3ee" font-size="13" font-weight="bold">π</text>
      </svg>`;
  },

  getGirlSVG(expression = "excited") {
    const mouth = expression === "thinking"
      ? `<path d="M54 74 L66 74" stroke="#1e1b4b" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M51 71 Q60 82 69 71" stroke="#1e1b4b" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return `
      <svg viewBox="0 0 120 140" width="120" height="140" aria-label="Maya">
        <path d="M24 65 Q22 20 60 20 Q98 20 96 65 L102 98 L18 98 Z" fill="#4c1d95"/>
        <circle cx="60" cy="60" r="30" fill="#fed7aa"/>
        <path d="M32 50 Q60 32 88 50" stroke="#4c1d95" stroke-width="10" fill="none"/>
        <circle cx="49" cy="56" r="4" fill="#1e1b4b"/>
        <circle cx="71" cy="56" r="4" fill="#1e1b4b"/>
        <circle cx="50" cy="55" r="1.5" fill="#fff"/>
        <circle cx="72" cy="55" r="1.5" fill="#fff"/>
        ${mouth}
        <path d="M32 135 Q36 95 60 95 Q84 95 88 135 Z" fill="#ec4899"/>
        <text x="60" y="122" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="bold">φ</text>
      </svg>`;
  },

  speakText(text, pitch = 1.1) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      utter.pitch = pitch;
      window.speechSynthesis.speak(utter);
    } catch (e) {}
  },

  introTimer: null,
  introStep: 0,

  introScript: [
    {
      speaker: "Aarav",
      pitch: 1.05,
      boyExpr: "thinking",
      girlExpr: "happy",
      board: ["Problem on Board: Find 7^202 mod 10 ..."],
      text: "Whoa, Maya! Look at 7 raised to the 202nd power! Multiplying 7 two hundred times will fill the entire chalkboard!"
    },
    {
      speaker: "Maya",
      pitch: 1.25,
      boyExpr: "thinking",
      girlExpr: "excited",
      board: [
        "Problem on Board: Find 7^202 mod 10 ...",
        "Hey, my friend! Having trouble understanding this problem?",
        "Don't worry! Let's solve it together!"
      ],
      text: "Hey, my friend! Having trouble understanding this problem? Don't worry! Let's solve it together!"
    },
    {
      speaker: "Maya",
      pitch: 1.25,
      boyExpr: "happy",
      girlExpr: "excited",
      board: [
        "Euler's Magic: gcd(7, 10) = 1 and φ(10) = 4",
        "7^4 = 2401 ≡ 1 (mod 10)!",
        "7^202 = (7^4)^50 × 7^2 ≡ 1 × 49 ≡ 9 (mod 10) ✨"
      ],
      text: "With Euler's Theorem, 7 to the power 4 wraps around to 1 on a mod-10 clock! So 7^202 collapses into 7 squared, ending in 9!"
    },
    {
      speaker: "Aarav & Maya",
      pitch: 1.15,
      boyExpr: "happy",
      girlExpr: "excited",
      board: [
        "WELCOME TO MATHVERSE – BEYOND THE NUMBERS",
        "1. Euler's Theorem   2. Wilson's Theorem   3. Fermat's Little Theorem"
      ],
      text: "Welcome to MATHVERSE – Beyond The Numbers! Explore animations, real-world cryptography, and solve puzzles with us!"
    }
  ],

  startIntro() {
    const overlay = document.getElementById("intro-overlay");
    if (!overlay) return;
    overlay.classList.remove("hidden");
    this.introStep = 0;
    this.renderIntroStep();
  },

  renderIntroStep() {
    clearTimeout(this.introTimer);
    if (this.introStep >= this.introScript.length) {
      this.finishIntro();
      return;
    }

    const scene = this.introScript[this.introStep];
    const boySlot = document.getElementById("intro-boy-slot");
    const girlSlot = document.getElementById("intro-girl-slot");
    const boardLines = document.getElementById("intro-board-lines");
    const speakerTag = document.getElementById("intro-speaker-tag");
    const dialogueText = document.getElementById("intro-dialogue-text");
    const progressFill = document.getElementById("intro-progress-fill");

    boySlot.innerHTML = this.getBoySVG(scene.boyExpr);
    girlSlot.innerHTML = this.getGirlSVG(scene.girlExpr);

    boySlot.classList.toggle("speaking", scene.speaker.includes("Aarav"));
    girlSlot.classList.toggle("speaking", scene.speaker.includes("Maya"));

    boardLines.innerHTML = scene.board
      .map(line => `<div class="chalk-line">▸ ${line}</div>`)
      .join("");

    speakerTag.textContent = scene.speaker;
    dialogueText.textContent = scene.text;
    progressFill.style.width = `${((this.introStep + 1) / this.introScript.length) * 100}%`;

    this.speakText(scene.text, scene.pitch);

    this.introStep++;
    this.introTimer = setTimeout(() => this.renderIntroStep(), 4800);
  },

  finishIntro() {
    clearTimeout(this.introTimer);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const overlay = document.getElementById("intro-overlay");
    if (overlay) overlay.classList.add("hidden");
  }
};