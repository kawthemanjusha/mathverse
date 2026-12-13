const TheoremStudio = {
  current: "euler",

  data: {
    euler: {
      title: "Euler's Theorem",
      badge: "MODULAR CYCLES & COPRIME COUNTING",
      formula: "a^φ(n) ≡ 1 (mod n)   [whenever gcd(a, n) = 1]",
      simpleExplanation:
        "Imagine a clock with n hours. If you pick a step size 'a' that shares no common factors with 'n' (coprime), and multiply 'a' by itself φ(n) times—where φ(n) is the count of numbers less than n that are coprime to n—you ALWAYS land right back on 1!",
      realWorldAccuracy:
        "Accurate Connection: Euler's Theorem is the mathematical engine behind RSA public-key encryption. Because φ(p·q) = (p−1)(q−1) is easy to compute when you know the secret prime factors p and q, yet extraordinarily hard to find from n alone, raising a message m to e·d ≡ 1 (mod φ(n)) recovers the original message!",
      steps: [
        "Step 1: Choose a modulus n and a base a such that gcd(a, n) = 1.",
        "Step 2: Count φ(n), the integers in {1, ..., n−1} coprime to n.",
        "Step 3: Compute a^φ(n) and divide by n.",
        "Step 4: The remainder is guaranteed to be 1!"
      ]
    },
    wilson: {
      title: "Wilson's Theorem",
      badge: "PRIMALITY & FACTORIAL SYMMETRY",
      formula: "(p − 1)! ≡ −1 ≡ p − 1 (mod p)   [if and only if p is prime]",
      simpleExplanation:
        "Take any prime number p, multiply all whole numbers from 1 up to p − 1 together, and divide by p. Every number pairs up with its modular inverse except 1 and p − 1, leaving a remainder of p − 1 (which equals −1 mod p). For composite numbers > 4, the remainder is 0!",
      realWorldAccuracy:
        "Accurate Connection: While computing (p−1)! directly is too slow for huge cryptographic primes, Wilson's Theorem provides an exact 'if and only if' characterization of prime numbers in pure number theory—forming foundational insight into prime structure that modern probabilistic primality tests build upon.",
      steps: [
        "Step 1: Pick a candidate integer p ≥ 2.",
        "Step 2: Multiply 1 × 2 × 3 × ... × (p − 1) to get (p − 1)!.",
        "Step 3: Find the remainder when (p − 1)! is divided by p.",
        "Step 4: Remainder equals p − 1 if and only if p is prime!"
      ]
    },
    fermat: {
      title: "Fermat's Little Theorem",
      badge: "FAST MODULAR EXPONENTIATION & PRIMALITY TESTING",
      formula: "a^(p − 1) ≡ 1 (mod p)   [when p is prime and p ∤ a]",
      simpleExplanation:
        "Fermat's Little Theorem is the prime-modulus special case of Euler's Theorem! When your clock has a prime number p of hours, φ(p) = p − 1, so raising any non-multiple base a to the (p − 1) power always lands on 1.",
      realWorldAccuracy:
        "Accurate Connection: Computers use Fermat's Little Theorem (and its stronger cousin, the Miller–Rabin test) to rapidly test whether 2048-bit numbers are prime when generating TLS/HTTPS encryption keys, and to compute modular inverses via a^(p−2) mod p.",
      steps: [
        "Step 1: Verify p is a prime number and a is not divisible by p.",
        "Step 2: Subtract 1 from p to get the exponent p − 1.",
        "Step 3: Compute a^(p − 1) mod p using fast binary exponentiation.",
        "Step 4: Observe the remainder equals 1!"
      ]
    }
  },

  render(thmKey) {
    this.current = thmKey;
    document.querySelectorAll(".thm-tab").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.thm === thmKey);
    });

    const info = this.data[thmKey];
    const container = document.getElementById("theorem-workbench");

    let simHtml = "";
    if (thmKey === "euler") {
      simHtml = `
        <h4>🧭 Interactive Euler Totient &amp; Power Lab</h4>
        <div class="sim-inputs">
          <label>Base (a)<input type="number" id="sim-eul-a" value="3" min="1" max="99"></label>
          <label>Modulus (n)<input type="number" id="sim-eul-n" value="10" min="2" max="100"></label>
          <button class="btn-primary" onclick="TheoremStudio.runEulerSim()">Calculate Live</button>
        </div>
        <div id="sim-eul-out" class="sim-output">Click "Calculate Live" to inspect coprimes &amp; remainder!</div>`;
    } else if (thmKey === "wilson") {
      simHtml = `
        <h4>🛡️ Interactive Wilson Factorial Prime Tester</h4>
        <div class="sim-inputs">
          <label>Candidate (p)<input type="number" id="sim-wil-p" value="7" min="2" max="20"></label>
          <button class="btn-primary" onclick="TheoremStudio.runWilsonSim()">Test Primality</button>
        </div>
        <div id="sim-wil-out" class="sim-output">Enter p (2 to 20) and click "Test Primality"!</div>`;
    } else {
      simHtml = `
        <h4>⚡ Interactive Fermat Power Collapser</h4>
        <div class="sim-inputs">
          <label>Base (a)<input type="number" id="sim-fer-a" value="2" min="1" max="99"></label>
          <label>Prime (p)<input type="number" id="sim-fer-p" value="7" min="2" max="97"></label>
          <button class="btn-primary" onclick="TheoremStudio.runFermatSim()">Run Fermat Check</button>
        </div>
        <div id="sim-fer-out" class="sim-output">Click "Run Fermat Check" to verify a^(p−1) mod p!</div>`;
    }

    container.innerHTML = `
      <span class="pill-tag">${info.badge}</span>
      <h3>${info.title}</h3>
      <div class="big-math">${info.formula}</div>
      <p style="line-height:1.6; color:var(--lavender-soft);">${info.simpleExplanation}</p>

      <div class="thm-grid">
        <div>
          <h4 style="margin-bottom:0.5rem;">📝 Animated Step-by-Step Logic</h4>
          <ol class="step-list">
            ${info.steps.map(s => `<li>${s}</li>`).join("")}
          </ol>
          <div style="margin-top:1rem; padding:0.9rem; background:rgba(37,99,235,0.18); border-radius:12px; font-size:0.92rem;">
            <strong>🔐 Real-World Cryptographic Connection:</strong><br/>${info.realWorldAccuracy}
          </div>
        </div>
        <div class="interactive-sim-box">
          ${simHtml}
        </div>
      </div>`;
  },

  async runEulerSim() {
    const a = document.getElementById("sim-eul-a").value;
    const n = document.getElementById("sim-eul-n").value;
    const res = await fetch(`/api/compute/euler?a=${a}&n=${n}`).then(r => r.json());
    document.getElementById("sim-eul-out").innerHTML = `
      gcd(${res.a}, ${res.n}) = ${res.gcd} (${res.isCoprime ? "Coprime ✓" : "Not Coprime ✗"})<br/>
      Coprime set: {${res.coprimes.join(", ")}}<br/>
      φ(${res.n}) = ${res.phi}<br/>
      <strong>${res.a}^${res.phi} mod ${res.n} = ${res.result}</strong>
      ${res.theoremHolds ? " → Euler's Theorem Verified! 🎉" : " → Requires gcd(a, n) = 1"}`;
  },

  async runWilsonSim() {
    const p = document.getElementById("sim-wil-p").value;
    const res = await fetch(`/api/compute/wilson?p=${p}`).then(r => r.json());
    document.getElementById("sim-wil-out").innerHTML = `
      (${res.p} − 1)! = ${res.factorial}<br/>
      ${res.factorial} mod ${res.p} = <strong>${res.modResult}</strong><br/>
      Verdict: ${res.isPrime ? `${res.p} is PRIME (remainder = p − 1)! 🛡️` : `${res.p} is COMPOSITE (remainder ≠ p − 1).`}`;
  },

  async runFermatSim() {
    const a = document.getElementById("sim-fer-a").value;
    const p = document.getElementById("sim-fer-p").value;
    const res = await fetch(`/api/compute/fermat?a=${a}&p=${p}`).then(r => r.json());
    document.getElementById("sim-fer-out").innerHTML = `
      Is p = ${res.p} prime? ${res.isPrime ? "Yes ✓" : "No ✗"} | gcd(${res.a}, ${res.p}) = ${res.gcd}<br/>
      <strong>${res.a}^(${res.p} − 1) mod ${res.p} = ${res.result}</strong><br/>
      ${res.theoremHolds ? "Fermat's Little Theorem Verified! ⚡" : "Condition p prime & p ∤ a not met."}`;
  }
};