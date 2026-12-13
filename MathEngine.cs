using System;
using System.Collections.Generic;
using System.Numerics;
using System.Text;

namespace MathverseBackend
{
    public static class MathEngine
    {
        public static long Gcd(long a, long b)
        {
            a = Math.Abs(a);
            b = Math.Abs(b);
            while (b != 0)
            {
                long temp = b;
                b = a % b;
                a = temp;
            }
            return a;
        }

        public static long ModPow(long baseVal, long exp, long mod)
        {
            if (mod == 1) return 0;
            BigInteger res = BigInteger.ModPow(new BigInteger(baseVal), new BigInteger(exp), new BigInteger(mod));
            return (long)res;
        }

        public static bool IsPrime(long n)
        {
            if (n < 2) return false;
            if (n == 2 || n == 3) return true;
            if (n % 2 == 0 || n % 3 == 0) return false;
            for (long i = 5; i * i <= n; i += 6)
            {
                if (n % i == 0 || n % (i + 2) == 0) return false;
            }
            return true;
        }

        public static Dictionary<string, object> ComputeEuler(long a, long n)
        {
            long g = Gcd(a, n);
            List<long> coprimes = new List<long>();
            for (long i = 1; i <= n; i++)
            {
                if (Gcd(i, n) == 1) coprimes.Add(i);
            }
            long phi = coprimes.Count;
            long powerMod = ModPow(a, phi, n);

            return new Dictionary<string, object>
            {
                { "a", a },
                { "n", n },
                { "gcd", g },
                { "isCoprime", g == 1 },
                { "phi", phi },
                { "coprimes", coprimes },
                { "result", powerMod },
                { "theoremHolds", g == 1 && powerMod == 1 }
            };
        }

        public static Dictionary<string, object> ComputeWilson(long p)
        {
            if (p < 2 || p > 25) p = 7;
            BigInteger fact = 1;
            for (long i = 2; i <= p - 1; i++)
            {
                fact *= i;
            }
            long modVal = (long)(fact % p);
            bool prime = IsPrime(p);

            return new Dictionary<string, object>
            {
                { "p", p },
                { "factorial", fact.ToString() },
                { "modResult", modVal },
                { "isPrime", prime },
                { "congruentMinusOne", modVal == p - 1 }
            };
        }

        public static Dictionary<string, object> ComputeFermat(long a, long p)
        {
            bool prime = IsPrime(p);
            long g = Gcd(a, p);
            long res = ModPow(a, p - 1, p);

            return new Dictionary<string, object>
            {
                { "a", a },
                { "p", p },
                { "isPrime", prime },
                { "gcd", g },
                { "result", res },
                { "theoremHolds", prime && g == 1 && res == 1 }
            };
        }

        public static Dictionary<string, object> GenerateAiResponse(AiChatRequest req, ProblemItem problem)
        {
            string speaker = "Aarav & Maya";
            string reply = "";
            List<string> blackboardSteps = new List<string>();

            string msg = (req.userMessage ?? "").ToLowerInvariant();
            string mode = (req.mode ?? "chat").ToLowerInvariant();

            if (mode == "explain" && problem != null)
            {
                speaker = "Maya";
                reply = $"Don't worry! Let's break down \"{problem.title}\" together step by step. First, remember the core hint: {problem.hint}";
                blackboardSteps = problem.steps;
            }
            else if (mode == "video_script" && problem != null)
            {
                speaker = "Aarav & Maya (Animated Chalkboard Lesson)";
                reply = $"Welcome to our mini chalkboard lesson for {problem.title}! Watch the steps appear on the board as we verify why the answer is {problem.answer}.";
                blackboardSteps = new List<string>
                {
                    $"Goal: {problem.question}",
                    $"Key Clue: {problem.hint}"
                };
                blackboardSteps.AddRange(problem.steps);
                blackboardSteps.Add($"Verified Final Answer: {problem.answer}");
            }
            else
            {
                if (msg.Contains("why") || msg.Contains("formula"))
                {
                    speaker = "Aarav";
                    reply = "Great question! In modular arithmetic, numbers wrap around like a clock. Instead of multiplying huge numbers directly, Euler's, Wilson's, and Fermat's theorems let us jump straight to the remainder!";
                    blackboardSteps = new List<string>
                    {
                        "Euler: a^phi(n) === 1 (mod n) when gcd(a, n) = 1",
                        "Wilson: (p - 1)! === -1 (mod p) iff p is prime",
                        "Fermat: a^(p - 1) === 1 (mod p) when p is prime & p does not divide a"
                    };
                }
                else if (msg.Contains("example"))
                {
                    speaker = "Maya";
                    reply = "Here is a quick concrete example: Take p = 5 (prime) and a = 2. By Fermat's Little Theorem, 2^(5-1) = 2^4 = 16. Divide 16 by 5, and the remainder is 1!";
                    blackboardSteps = new List<string>
                    {
                        "Pick prime p = 5 and base a = 2",
                        "Compute a^(p - 1) = 2^4 = 16",
                        "16 = 3 * 5 + 1 => Remainder is 1!"
                    };
                }
                else if (problem != null)
                {
                    speaker = "Maya";
                    reply = $"Let's look closely at '{problem.title}'. Instead of giving away the final number right away, try starting with Step 1: {problem.steps[0]} What do you get for that part?";
                    blackboardSteps = new List<string> { problem.hint, problem.steps[0] };
                }
                else
                {
                    speaker = "Aarav";
                    reply = "Ask me anything about Euler's totient, Wilson's factorial test, Fermat's Little Theorem, or how modular clocks protect digital data!";
                    blackboardSteps = new List<string>
                    {
                        "Tip: Try asking 'Why does this formula work?'",
                        "Tip: Or click 'I'm Stuck! Help Me' on any Math Lab problem!"
                    };
                }
            }

            return new Dictionary<string, object>
            {
                { "speaker", speaker },
                { "reply", reply },
                { "blackboardSteps", blackboardSteps },
                { "isPrototypeNote", "Powered by MATHVERSE Deterministic Symbolic Tutor Engine" }
            };
        }
    }
}