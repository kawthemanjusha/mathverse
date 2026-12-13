const RealWorldTheater = {
  scenarios: [
    {
      id: "rsa-lock",
      title: "1. Digital Locks & RSA Encryption",
      theorem: "Euler's Theorem",
      situation: "Sending a secret locker code over public Wi-Fi without hackers reading it.",
      concept: "Public key (e, n) locks the message using modular powers; private key d unlocks it because e·d ≡ 1 (mod φ(n)).",
      example: "Let p=3, q=11 → n=33, φ(33)=20. Message m=4 locked with e=3 gives 4³ mod 33 = 31. Unlocked with d=7: 31⁷ mod 33 = 4!",
      frames: [
        "Step 1: Maya picks two secret primes p = 3 and q = 11, publishing n = 33.",
        "Step 2: Secret totient φ(33) = (3−1)(11−1) = 20 stays hidden inside the digital lock.",
        "Step 3: Aarav locks secret number 4: 4³ mod 33 = 31 (scrambled ciphertext!).",
        "Step 4: Maya unlocks 31 using d = 7: 31⁷ mod 33 = 4! Euler's Theorem restores the secret!"
      ]
    },
    {
      id: "prime-keys",
      title: "2. Computer Security & Prime Generation",
      theorem: "Fermat's Little Theorem",
      situation: "Your browser needs fresh 2048-bit prime numbers in milliseconds to start an HTTPS session.",
      concept: "Before trusting a random odd number p as prime, computers test whether a^(p−1) ≡ 1 (mod p).",
      example: "Test p = 11 with a = 2: 2¹⁰ = 1024 = 11×93 + 1 ≡ 1 (mod 11). Passes Fermat's prime check!",
      frames: [
        "Step 1: A security server generates a giant random odd candidate number p.",
        "Step 2: Instead of dividing by millions of factors, it computes 2^(p−1) mod p.",
        "Step 3: If the remainder is NOT 1, Fermat's Little Theorem proves p is composite immediately!",
        "Step 4: Passing candidates become the prime anchors protecting online banking."
      ]
    },
    {
      id: "banking-auth",
      title: "3. Online Banking & Digital Signatures",
      theorem: "Euler's Theorem & Modular Inverses",
      situation: "Proving a bank transfer really came from you and wasn't altered.",
      concept: "Signing hashes with a private exponent and verifying with a public exponent relies on modular cycles.",
      example: "Signature s ≡ hash^d (mod n); bank checks s^e ≡ hash (mod n) via Euler's Theorem.",
      frames: [
        "Step 1: You approve a ₹500 transfer; your phone creates a numeric fingerprint (hash).",
        "Step 2: Your private key raises the hash to power d modulo n to stamp a signature.",
        "Step 3: The bank raises your signature to public power e modulo n.",
        "Step 4: By Euler's Theorem, the original fingerprint reappears—authenticity verified!"
      ]
    },
    {
      id: "password-hashing",
      title: "4. Digital Passwords & One-Way Traps",
      theorem: "Modular Arithmetic",
      situation: "Websites store scrambled modular fingerprints instead of your raw password.",
      concept: "Modular exponentiation g^x mod p is fast forward, yet reversing it (Discrete Logarithm) is vastly harder.",
      example: "3⁴ mod 17 = 13 is instant, but given 13, finding exponent 4 mod 17 requires searching.",
      frames: [
        "Step 1: You type your password, converted into a secret exponent x.",
        "Step 2: The login system computes g^x mod p in a split second.",
        "Step 3: Because remainders wrap around the prime clock p, big numbers look scrambled.",
        "Step 4: Even if thieves steal the remainder, reversing the modular clock is infeasible!"
      ]
    },
    {
      id: "cyclic-clocks",
      title: "5. Repeating Patterns & Hash Rings",
      theorem: "Euler's Totient & Cyclic Groups",
      situation: "Distributing cloud data evenly across servers and scheduling repeating tasks.",
      concept: "Coprime step sizes visit every slot on a modular ring before repeating.",
      example: "On a 10-slot ring, stepping by 3 visits 3, 6, 9, 2, 5, 8, 1, 4, 7, 0—all 10 slots!",
      frames: [
        "Step 1: Cloud servers are arranged in a circular ring of size n.",
        "Step 2: Choosing a jump step 'a' with gcd(a, n) = 1 avoids getting stuck in small loops.",
        "Step 3: Euler's totient φ(n) counts all valid 'full-cycle' jump sizes.",
        "Step 4: Data spreads cleanly without collisions!"
      ]
    },
    {
      id: "prime-atoms",
      title: "6. Pure Primality & Factorial Symmetry",
      theorem: "Wilson's Theorem",
      situation: "Understanding why prime numbers behave fundamentally differently from composite numbers.",
      concept: "Only prime moduli leave (p−1)! ≡ −1 (mod p); composite moduli collapse to 0 (for n > 4).",
      example: "For p = 5: 4! = 24 ≡ 4 ≡ −1 (mod 5). For n = 6: 5! = 120 ≡ 0 (mod 6).",
      frames: [
        "Step 1: Line up all numbers from 1 to p − 1 inside a prime modulus p.",
        "Step 2: Every middle number pairs with its exact inverse to multiply to 1 (mod p).",
        "Step 3: Only 1 and p − 1 remain unpaired, leaving product −1 (mod p).",
        "Step 4: This crystal-clear symmetry sets primes apart as mathematics' building blocks."
      ]
    }
  ],

  activeScenario: null,
  frameIndex: 0,
  timer: null,
  isPaused: false,

  init() {
    const grid = document.getElementById("realworld-cards-grid");
    grid.innerHTML = this.scenarios.map(s => `
      <div class="rw-card">
        <span class="pill-tag">${s.theorem}</span>
        <h4>${s.title}</h4>
        <p style="margin:0.5rem 0; color:var(--lavender-soft);"><strong>Situation:</strong> ${s.situation}</p>
        <p style="font-size:0.9rem; color:var(--text-muted);">${s.concept}</p>
        <div class="formula-preview" style="font-size:0.85rem;">${s.example}</div>
        <button class="btn-primary" onclick="RealWorldTheater.selectScenario('${s.id}')">▶ Watch Animated Video</button>
      </div>
    `).join("");

    document.getElementById("btn-rw-play").onclick = () => this.play();
    document.getElementById("btn-rw-pause").onclick = () => this.pause();
    document.getElementById("btn-rw-replay").onclick = () => this.replay();

    this.selectScenario(this.scenarios[0].id, false);
  },

  selectScenario(id, autoPlay = true) {
    this.activeScenario = this.scenarios.find(s => s.id === id) || this.scenarios[0];
    this.frameIndex = 0;
    this.isPaused = false;
    this.drawFrame();
    if (autoPlay) this.play();
  },

  play() {
    if (!this.activeScenario) return;
    this.isPaused = false;
    clearTimeout(this.timer);
    this.stepLoop();
  },

  pause() {
    this.isPaused = true;
    clearTimeout(this.timer);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  },

  replay() {
    this.frameIndex = 0;
    this.play();
  },

  stepLoop() {
    if (this.isPaused || !this.activeScenario) return;
    if (this.frameIndex >= this.activeScenario.frames.length) {
      this.frameIndex = 0;
      return;
    }

    const line = this.activeScenario.frames[this.frameIndex];
    this.drawFrame();
    document.getElementById("rw-subtitle-bar").textContent = line;

    if (document.getElementById("rw-voice-checkbox").checked) {
      MathverseCharacters.speakText(line, 1.15);
    }

    this.frameIndex++;
    this.timer = setTimeout(() => this.stepLoop(), 4500);
  },

  drawFrame() {
    const canvas = document.getElementById("rw-video-canvas");
    if (!canvas || !this.activeScenario) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#140b2e");
    grad.addColorStop(1, "#0c2442");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.fillStyle = "#22d3ee";
    ctx.font = "bold 18px Segoe UI";
    ctx.fillText(`${this.activeScenario.title}  [${this.activeScenario.theorem}]`, 28, 38);

    // Animated Digital Lock & Modular Gear Graphic
    const step = this.frameIndex;
    const lockColor = step >= 3 ? "#34d399" : "#f472b6";

    // Circle Clock Visualization
    ctx.strokeStyle = "#c4b5fd";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(170, 175, 78, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const nx = 170 + Math.cos(ang) * 60;
      const ny = 175 + Math.sin(ang) * 60;
      ctx.fillStyle = i === (step * 3) % 12 ? "#22d3ee" : "#cbd5e1";
      ctx.font = "bold 13px Courier New";
      ctx.fillText(i.toString(), nx - 6, ny + 4);
    }

    // Digital Lock Box on Right
    ctx.fillStyle = "#1e1b4b";
    ctx.strokeStyle = lockColor;
    ctx.lineWidth = 4;
    ctx.fillRect(340, 105, 370, 145);
    ctx.strokeRect(340, 105, 370, 145);

    ctx.fillStyle = lockColor;
    ctx.font = "bold 20px Courier New";
    ctx.fillText(step >= 3 ? "🔓 VERIFIED & UNLOCKED" : "🔐 MODULAR CIPHER ACTIVE", 365, 142);

    ctx.fillStyle = "#ffffff";
    ctx.font = "15px Segoe UI";
    ctx.fillText(`Scene ${Math.min(step + 1, 4)} of 4`, 365, 175);
    ctx.fillStyle = "#a5f3fc";
    ctx.font = "14px Courier New";
    ctx.fillText(this.activeScenario.example.slice(0, 48), 365, 210);
  }
};