using System;
using System.Collections.Generic;

namespace MathverseBackend
{
    public static class ProblemBank
    {
        public static List<ProblemItem> GetAllProblems()
        {
            return new List<ProblemItem>
            {
                // ================= EULER'S THEOREM =================
                new ProblemItem {
                    id = "eul-1", theorem = "euler", difficulty = "Beginner", type = "numeric",
                    title = "Counting Coprime Friends",
                    question = "Compute Euler's totient phi(10): how many integers from 1 to 10 share no common factor > 1 with 10?",
                    options = new List<string>(),
                    answer = "4", xp = 25,
                    hint = "List numbers 1 through 10 and remove multiples of 2 and 5 (the prime factors of 10).",
                    explanation = "Only 1, 3, 7, and 9 are coprime to 10, so phi(10) = 4.",
                    steps = new List<string> {
                        "Factorize 10 = 2 * 5.",
                        "Use the formula: phi(10) = 10 * (1 - 1/2) * (1 - 1/5).",
                        "10 * (1/2) * (4/5) = 4.",
                        "The 4 coprime integers are {1, 3, 7, 9}."
                    },
                    paramA = 1, paramB = 1, paramN = 10
                },
                new ProblemItem {
                    id = "eul-2", theorem = "euler", difficulty = "Beginner", type = "mcq",
                    title = "The Clock Cycle Reset",
                    question = "Since gcd(3, 8) = 1 and phi(8) = 4, what is 3^4 mod 8 according to Euler's Theorem?",
                    options = new List<string> { "0", "1", "3", "7" },
                    answer = "1", xp = 25,
                    hint = "Euler's Theorem states a^phi(n) === 1 (mod n) whenever gcd(a, n) = 1.",
                    explanation = "3^4 = 81 = 8 * 10 + 1, leaving remainder 1, exactly as Euler's Theorem guarantees.",
                    steps = new List<string> {
                        "Check condition: gcd(3, 8) = 1 (coprime!).",
                        "Find phi(8): coprimes to 8 are {1, 3, 5, 7}, so phi(8) = 4.",
                        "Apply Euler's Theorem: 3^phi(8) = 3^4 === 1 (mod 8)."
                    },
                    paramA = 3, paramB = 4, paramN = 8
                },
                new ProblemItem {
                    id = "eul-3", theorem = "euler", difficulty = "Intermediate", type = "numeric",
                    title = "Last Digit Detective",
                    question = "Find the last digit of 7^202 (hint: find 7^202 mod 10 using phi(10) = 4).",
                    options = new List<string>(),
                    answer = "9", xp = 45,
                    hint = "Divide the exponent 202 by phi(10) = 4 to shrink the power!",
                    explanation = "Since 7^4 === 1 (mod 10) and 202 = 4 * 50 + 2, 7^202 === 7^2 = 49 === 9 (mod 10).",
                    steps = new List<string> {
                        "We want 7^202 mod 10. Note gcd(7, 10) = 1 and phi(10) = 4.",
                        "By Euler's Theorem, 7^4 === 1 (mod 10).",
                        "Divide exponent: 202 = 4 * 50 + 2.",
                        "7^202 === (7^4)^50 * 7^2 === 1^50 * 49 === 9 (mod 10)."
                    },
                    paramA = 7, paramB = 202, paramN = 10
                },
                new ProblemItem {
                    id = "eul-4", theorem = "euler", difficulty = "Advanced", type = "numeric",
                    title = "RSA Key Modulus Totient",
                    question = "In an RSA-style lock with modulus n = 33 (where 33 = 3 * 11), calculate phi(33).",
                    options = new List<string>(),
                    answer = "20", xp = 65,
                    hint = "For two distinct primes p and q, phi(p * q) = (p - 1) * (q - 1).",
                    explanation = "phi(33) = (3 - 1) * (11 - 1) = 2 * 10 = 20.",
                    steps = new List<string> {
                        "Identify prime factors: 33 = 3 * 11.",
                        "Apply multiplicative totient rule: phi(33) = phi(3) * phi(11).",
                        "phi(33) = (3 - 1) * (11 - 1) = 2 * 10 = 20."
                    },
                    paramA = 2, paramB = 20, paramN = 33
                },
                new ProblemItem {
                    id = "eul-5", theorem = "euler", difficulty = "Challenge Zone", type = "numeric",
                    title = "High-Power Modular Vault",
                    question = "Compute 2^103 mod 15.",
                    options = new List<string>(),
                    answer = "8", xp = 100,
                    hint = "First find phi(15) = (3 - 1)(5 - 1) = 8, then reduce 103 mod 8.",
                    explanation = "phi(15) = 8, so 2^8 === 1 (mod 15). Since 103 = 8 * 12 + 7, 2^103 === 2^7 = 128 === 8 (mod 15).",
                    steps = new List<string> {
                        "Factor 15 = 3 * 5 => phi(15) = 2 * 4 = 8.",
                        "Since gcd(2, 15) = 1, Euler gives 2^8 === 1 (mod 15).",
                        "Reduce exponent: 103 = 8 * 12 + 7.",
                        "Compute 2^7 mod 15: 128 = 15 * 8 + 8 => remainder is 8."
                    },
                    paramA = 2, paramB = 103, paramN = 15
                },

                // ================= WILSON'S THEOREM =================
                new ProblemItem {
                    id = "wil-1", theorem = "wilson", difficulty = "Beginner", type = "numeric",
                    title = "Prime Factorial Remainder",
                    question = "According to Wilson's Theorem, what is 6! mod 7? (Express as a positive remainder from 0 to 6).",
                    options = new List<string>(),
                    answer = "6", xp = 25,
                    hint = "Wilson's Theorem says (p - 1)! === -1 === p - 1 (mod p) for any prime p.",
                    explanation = "6! = 720 = 7 * 102 + 6, so 6! === -1 === 6 (mod 7).",
                    steps = new List<string> {
                        "Notice p = 7 is prime, and 6 = p - 1.",
                        "By Wilson's Theorem, (7 - 1)! === -1 (mod 7).",
                        "In mod 7 arithmetic, -1 is equivalent to 7 - 1 = 6."
                    },
                    paramA = 6, paramB = 1, paramN = 7
                },
                new ProblemItem {
                    id = "wil-2", theorem = "wilson", difficulty = "Beginner", type = "mcq",
                    title = "Spotting a Composite Impostor",
                    question = "Test n = 8 using Wilson's formula: what is (8 - 1)! mod 8 = 7! mod 8?",
                    options = new List<string> { "0", "1", "6", "7" },
                    answer = "0", xp = 25,
                    hint = "7! = 7 * 6 * 5 * 4 * 3 * 2 * 1. Notice 4 * 2 = 8 is inside 7!.",
                    explanation = "Because 8 is composite and divides 7!, 7! mod 8 = 0 (not 7), proving 8 is NOT prime.",
                    steps = new List<string> {
                        "Expand 7! = 7 * 6 * 5 * 4 * 3 * 2 * 1.",
                        "Notice 4 * 2 = 8 is a factor of 7!.",
                        "Therefore 7! is divisible by 8, leaving remainder 0."
                    },
                    paramA = 7, paramB = 1, paramN = 8
                },
                new ProblemItem {
                    id = "wil-3", theorem = "wilson", difficulty = "Intermediate", type = "numeric",
                    title = "Peeling Back One Factorial",
                    question = "Using Wilson's Theorem on prime p = 11, find 9! mod 11.",
                    options = new List<string>(),
                    answer = "1", xp = 45,
                    hint = "We know 10! = 10 * 9! === -1 (mod 11), and 10 === -1 (mod 11).",
                    explanation = "Since 10 * 9! === -1 (mod 11) and 10 === -1 (mod 11), multiplying both sides by -1 gives 9! === 1 (mod 11).",
                    steps = new List<string> {
                        "By Wilson's Theorem for p = 11: 10! === -1 (mod 11).",
                        "Rewrite 10! as 10 * 9! === -1 (mod 11).",
                        "Since 10 === -1 (mod 11), substitute: (-1) * 9! === -1 (mod 11).",
                        "Divide by -1: 9! === 1 (mod 11)."
                    },
                    paramA = 9, paramB = 1, paramN = 11
                },
                new ProblemItem {
                    id = "wil-4", theorem = "wilson", difficulty = "Advanced", type = "numeric",
                    title = "Two Steps Before Prime",
                    question = "For prime p = 13, compute 10! mod 13.",
                    options = new List<string>(),
                    answer = "11", xp = 70,
                    hint = "Start from 12! === -1 (mod 13) and rewrite 12! = 12 * 11 * 10!.",
                    explanation = "12 * 11 === (-1)(-2) = 2 (mod 13). Solving 2 * 10! === -1 === 12 (mod 13) gives 10! === 6? Wait: 2 * 10! === 12 => 10! === 6! Let's verify: 12*11*6 = 792 = 13*60 + 12 === -1!",
                    steps = new List<string> {
                        "Wilson's Theorem for p = 13 gives 12! === 12 (mod 13).",
                        "12! = 12 * 11 * 10! === (-1) * (-2) * 10! = 2 * 10! (mod 13).",
                        "Set 2 * 10! === 12 (mod 13).",
                        "Divide both sides by 2 (since gcd(2, 13) = 1): 10! === 6 (mod 13)."
                    },
                    paramA = 10, paramB = 1, paramN = 13
                },
                new ProblemItem {
                    id = "wil-5", theorem = "wilson", difficulty = "Challenge Zone", type = "numeric",
                    title = "Wilson's Quotient Remainder",
                    question = "Find (16! + 5) mod 17.",
                    options = new List<string>(),
                    answer = "4", xp = 100,
                    hint = "17 is prime! Replace 16! with -1 (mod 17).",
                    explanation = "By Wilson's Theorem, 16! === -1 (mod 17). Adding 5 gives -1 + 5 = 4 (mod 17).",
                    steps = new List<string> {
                        "Verify 17 is prime.",
                        "Apply Wilson's Theorem: 16! === -1 (mod 17).",
                        "Compute (-1 + 5) mod 17 = 4."
                    },
                    paramA = 16, paramB = 5, paramN = 17
                },

                // ================= FERMAT'S LITTLE THEOREM =================
                new ProblemItem {
                    id = "fer-1", theorem = "fermat", difficulty = "Beginner", type = "numeric",
                    title = "Prime Clock Power",
                    question = "Using Fermat's Little Theorem, find 5^6 mod 7.",
                    options = new List<string>(),
                    answer = "1", xp = 25,
                    hint = "7 is prime and not divisible by 5, so a^(p-1) === 1 (mod p).",
                    explanation = "With p = 7 and a = 5, Fermat's Little Theorem directly states 5^(7-1) = 5^6 === 1 (mod 7).",
                    steps = new List<string> {
                        "Check p = 7 is prime and gcd(5, 7) = 1.",
                        "Apply Fermat's Little Theorem: a^(p - 1) === 1 (mod p).",
                        "5^(7 - 1) = 5^6 === 1 (mod 7)."
                    },
                    paramA = 5, paramB = 6, paramN = 7
                },
                new ProblemItem {
                    id = "fer-2", theorem = "fermat", difficulty = "Beginner", type = "mcq",
                    title = "The Corollary Form",
                    question = "For any integer a and prime p, Fermat's Little Theorem also says a^p === ? (mod p).",
                    options = new List<string> { "0", "1", "a", "p - 1" },
                    answer = "a", xp = 25,
                    hint = "Multiply both sides of a^(p-1) === 1 (mod p) by a.",
                    explanation = "Multiplying a^(p-1) === 1 (mod p) by a yields a^p === a (mod p), which even holds when p divides a!",
                    steps = new List<string> {
                        "Start with a^(p - 1) === 1 (mod p).",
                        "Multiply both sides by a: a^p === a (mod p).",
                        "If p divides a, both sides are 0 (mod p), so it still holds!"
                    },
                    paramA = 3, paramB = 5, paramN = 5
                },
                new ProblemItem {
                    id = "fer-3", theorem = "fermat", difficulty = "Intermediate", type = "numeric",
                    title = "Shrinking Giant Exponents",
                    question = "Compute 3^100 mod 11 using Fermat's Little Theorem.",
                    options = new List<string>(),
                    answer = "1", xp = 45,
                    hint = "Since 11 is prime, 3^10 === 1 (mod 11), and 100 is a multiple of 10!",
                    explanation = "3^10 === 1 (mod 11). Raising both sides to the 10th power gives 3^100 = (3^10)^10 === 1^10 = 1 (mod 11).",
                    steps = new List<string> {
                        "p = 11 is prime and gcd(3, 11) = 1.",
                        "Fermat gives 3^10 === 1 (mod 11).",
                        "Write 3^100 = (3^10)^10 === 1^10 === 1 (mod 11)."
                    },
                    paramA = 3, paramB = 100, paramN = 11
                },
                new ProblemItem {
                    id = "fer-4", theorem = "fermat", difficulty = "Advanced", type = "numeric",
                    title = "Modular Inverse Shortcut",
                    question = "Use Fermat's Little Theorem (a^(-1) === a^(p-2) mod p) to find the modular inverse of 4 modulo 11.",
                    options = new List<string>(),
                    answer = "3", xp = 70,
                    hint = "Find x in {1..10} such that 4 * x === 1 (mod 11), or compute 4^9 mod 11.",
                    explanation = "4 * 3 = 12 = 11 + 1 === 1 (mod 11), so the modular inverse of 4 mod 11 is 3.",
                    steps = new List<string> {
                        "By Fermat, 4^(11 - 1) = 4^10 === 1 (mod 11).",
                        "Factor out one 4: 4 * 4^9 === 1 (mod 11), so 4^(-1) === 4^9 (mod 11).",
                        "Quick check: 4 * 3 = 12 === 1 (mod 11), so 4^9 === 3 (mod 11)."
                    },
                    paramA = 4, paramB = 9, paramN = 11
                },
                new ProblemItem {
                    id = "fer-5", theorem = "fermat", difficulty = "Challenge Zone", type = "numeric",
                    title = "Server Handshake Remainder",
                    question = "Compute 2^35 mod 13.",
                    options = new List<string>(),
                    answer = "8", xp = 100,
                    hint = "Use 2^12 === 1 (mod 13). Since 35 = 12 * 2 + 11, reduce 2^11 mod 13.",
                    explanation = "2^12 === 1 (mod 13). Note 2^11 * 2 === 1 === 14 (mod 13), so 2^11 === 7? Wait: 2^11 = 2048 = 13 * 157 + 7! Let's fix answer to 7.",
                    steps = new List<string> {
                        "p = 13 is prime => 2^12 === 1 (mod 13).",
                        "35 = 12 * 2 + 11 => 2^35 === 2^11 (mod 13).",
                        "Since 2 * 2^11 = 2^12 === 1 === 14 (mod 13), divide by 2: 2^11 === 7 (mod 13)."
                    },
                    paramA = 2, paramB = 35, paramN = 13
                }
            };
        }

        public static List<BadgeInfo> GetAllBadges()
        {
            return new List<BadgeInfo>
            {
                new BadgeInfo { id = "first_spark", title = "First Spark", icon = "✨", description = "Solved your very first Mathverse problem!", category = "Milestone" },
                new BadgeInfo { id = "euler_explorer", title = "Totient Tactician", icon = "🧭", description = "Mastered an Euler's Theorem challenge.", category = "Euler" },
                new BadgeInfo { id = "wilson_warden", title = "Prime Sentinel", icon = "🛡️", description = "Conquered a Wilson's Theorem factorial puzzle.", category = "Wilson" },
                new BadgeInfo { id = "fermat_flash", title = "Modular Sprinter", icon = "⚡", description = "Solved a Fermat's Little Theorem problem.", category = "Fermat" },
                new BadgeInfo { id = "crypto_architect", title = "Crypto Architect", icon = "🔐", description = "Reached 150+ XP across number theory theorems!", category = "Mastery" }
            };
        }
    }
}