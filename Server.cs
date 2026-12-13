using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Text;
using System.Web.Script.Serialization;

namespace MathverseBackend
{
    public class MathverseServer
    {
        private readonly HttpListener _listener = new HttpListener();
        private readonly string _frontendRoot;
        private readonly string _dbFile;
        private readonly JavaScriptSerializer _json = new JavaScriptSerializer();
        private DatabaseState _db;
        private readonly List<ProblemItem> _problems;
        private readonly List<BadgeInfo> _badges;

        public MathverseServer(string prefix, string frontendRoot, string dbFile)
        {
            _listener.Prefixes.Add(prefix);
            _frontendRoot = frontendRoot;
            _dbFile = dbFile;
            _problems = ProblemBank.GetAllProblems();
            _badges = ProblemBank.GetAllBadges();
            LoadDatabase();
        }

        private void LoadDatabase()
        {
            try
            {
                if (File.Exists(_dbFile))
                {
                    string raw = File.ReadAllText(_dbFile, Encoding.UTF8);
                    _db = _json.Deserialize<DatabaseState>(raw);
                }
            }
            catch { }

            if (_db == null) _db = new DatabaseState();
            if (_db.students == null) _db.students = new Dictionary<string, StudentProfile>();
            if (_db.activityLog == null) _db.activityLog = new List<string>();

            if (!_db.students.ContainsKey("Explorer"))
            {
                _db.students["Explorer"] = new StudentProfile
                {
                    name = "Explorer",
                    xp = 50,
                    streak = 1,
                    solvedCount = 0,
                    solvedIds = new List<string>(),
                    badges = new List<string>()
                };
            }
            if (!_db.students.ContainsKey("Aarav"))
            {
                _db.students["Aarav"] = new StudentProfile
                {
                    name = "Aarav",
                    xp = 240,
                    streak = 5,
                    solvedCount = 6,
                    solvedIds = new List<string> { "eul-1", "wil-1", "fer-1" },
                    badges = new List<string> { "first_spark", "euler_explorer", "crypto_architect" }
                };
            }
            if (!_db.students.ContainsKey("Maya"))
            {
                _db.students["Maya"] = new StudentProfile
                {
                    name = "Maya",
                    xp = 295,
                    streak = 7,
                    solvedCount = 8,
                    solvedIds = new List<string> { "eul-1", "eul-2", "wil-1", "fer-1" },
                    badges = new List<string> { "first_spark", "wilson_warden", "fermat_flash", "crypto_architect" }
                };
            }
            SaveDatabase();
        }

        private void SaveDatabase()
        {
            try
            {
                string dir = Path.GetDirectoryName(_dbFile);
                if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir)) Directory.CreateDirectory(dir);
                File.WriteAllText(_dbFile, _json.Serialize(_db), Encoding.UTF8);
            }
            catch { }
        }

        public void Start()
        {
            _listener.Start();
            Console.WriteLine("MATHVERSE Server listening on " + string.Join(", ", _listener.Prefixes));
            while (_listener.IsListening)
            {
                try
                {
                    var ctx = _listener.GetContext();
                    HandleRequest(ctx);
                }
                catch (Exception ex)
                {
                    Console.WriteLine("Request Error: " + ex.Message);
                }
            }
        }

        private void HandleRequest(HttpListenerContext ctx)
        {
            var req = ctx.Request;
            var res = ctx.Response;
            res.AddHeader("Access-Control-Allow-Origin", "*");
            res.AddHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            res.AddHeader("Access-Control-Allow-Headers", "Content-Type");

            if (req.HttpMethod == "OPTIONS")
            {
                res.StatusCode = 200;
                res.Close();
                return;
            }

            string path = req.Url.AbsolutePath.ToLowerInvariant();

            if (path.StartsWith("/api/"))
            {
                HandleApi(path, req, res);
            }
            else
            {
                ServeStaticFile(req.Url.AbsolutePath, res);
            }
        }

        private void HandleApi(string path, HttpListenerRequest req, HttpListenerResponse res)
        {
            try
            {
                if (path == "/api/health")
                {
                    WriteJson(res, new { status = "ok", platform = "MATHVERSE Backend", timestamp = DateTime.UtcNow.ToString("o") });
                    return;
                }

                if (path == "/api/problems")
                {
                    string theorem = req.QueryString["theorem"];
                    string diff = req.QueryString["difficulty"];
                    var list = _problems.AsEnumerable();
                    if (!string.IsNullOrEmpty(theorem) && theorem != "all")
                        list = list.Where(p => p.theorem.Equals(theorem, StringComparison.OrdinalIgnoreCase));
                    if (!string.IsNullOrEmpty(diff) && diff != "all")
                        list = list.Where(p => p.difficulty.Equals(diff, StringComparison.OrdinalIgnoreCase));

                    var safeList = list.Select(p => new
                    {
                        p.id,
                        p.theorem,
                        p.difficulty,
                        p.type,
                        p.title,
                        p.question,
                        p.options,
                        p.xp,
                        p.hint,
                        p.paramA,
                        p.paramB,
                        p.paramN
                    }).ToList();

                    WriteJson(res, new { problems = safeList, total = safeList.Count });
                    return;
                }

                if (path == "/api/daily-challenge")
                {
                    int dayIndex = DateTime.UtcNow.DayOfYear % _problems.Count;
                    var p = _problems[dayIndex];
                    WriteJson(res, new
                    {
                        date = DateTime.UtcNow.ToString("yyyy-MM-dd"),
                        problem = new
                        {
                            p.id,
                            p.theorem,
                            p.difficulty,
                            p.type,
                            p.title,
                            p.question,
                            p.options,
                            xp = p.xp + 25,
                            p.hint
                        }
                    });
                    return;
                }

                if (path == "/api/compute/euler")
                {
                    long a = ParseLong(req.QueryString["a"], 3);
                    long n = ParseLong(req.QueryString["n"], 10);
                    if (n < 2) n = 2;
                    if (n > 200) n = 200;
                    WriteJson(res, MathEngine.ComputeEuler(a, n));
                    return;
                }

                if (path == "/api/compute/wilson")
                {
                    long p = ParseLong(req.QueryString["p"], 7);
                    WriteJson(res, MathEngine.ComputeWilson(p));
                    return;
                }

                if (path == "/api/compute/fermat")
                {
                    long a = ParseLong(req.QueryString["a"], 2);
                    long p = ParseLong(req.QueryString["p"], 7);
                    if (p < 2) p = 7;
                    WriteJson(res, MathEngine.ComputeFermat(a, p));
                    return;
                }

                if (path == "/api/submit" && req.HttpMethod == "POST")
                {
                    string body = ReadBody(req);
                    var payload = _json.Deserialize<SubmitAnswerRequest>(body);
                    var prob = _problems.FirstOrDefault(x => x.id == payload.problemId);
                    if (prob == null)
                    {
                        res.StatusCode = 404;
                        WriteJson(res, new { error = "Problem not found" });
                        return;
                    }

                    string cleanUser = (payload.userAnswer ?? "").Trim();
                    bool correct = string.Equals(cleanUser, prob.answer, StringComparison.OrdinalIgnoreCase);

                    string studentKey = string.IsNullOrWhiteSpace(payload.studentName) ? "Explorer" : payload.studentName.Trim();
                    if (!_db.students.ContainsKey(studentKey))
                    {
                        _db.students[studentKey] = new StudentProfile
                        {
                            name = studentKey,
                            xp = 0,
                            streak = 1,
                            solvedCount = 0,
                            solvedIds = new List<string>(),
                            badges = new List<string>()
                        };
                    }

                    var student = _db.students[studentKey];
                    int earnedXp = 0;
                    List<string> newlyUnlocked = new List<string>();

                    if (correct)
                    {
                        if (!student.solvedIds.Contains(prob.id))
                        {
                            student.solvedIds.Add(prob.id);
                            student.solvedCount = student.solvedIds.Count;
                            student.xp += prob.xp;
                            earnedXp = prob.xp;
                        }
                        else
                        {
                            earnedXp = 5;
                            student.xp += 5;
                        }

                        if (!student.badges.Contains("first_spark")) { student.badges.Add("first_spark"); newlyUnlocked.Add("First Spark"); }
                        if (prob.theorem == "euler" && !student.badges.Contains("euler_explorer")) { student.badges.Add("euler_explorer"); newlyUnlocked.Add("Totient Tactician"); }
                        if (prob.theorem == "wilson" && !student.badges.Contains("wilson_warden")) { student.badges.Add("wilson_warden"); newlyUnlocked.Add("Prime Sentinel"); }
                        if (prob.theorem == "fermat" && !student.badges.Contains("fermat_flash")) { student.badges.Add("fermat_flash"); newlyUnlocked.Add("Modular Sprinter"); }
                        if (student.xp >= 150 && !student.badges.Contains("crypto_architect")) { student.badges.Add("crypto_architect"); newlyUnlocked.Add("Crypto Architect"); }

                        _db.activityLog.Insert(0, $"{studentKey} solved '{prob.title}' (+{earnedXp} XP)");
                        if (_db.activityLog.Count > 20) _db.activityLog.RemoveAt(_db.activityLog.Count - 1);
                        SaveDatabase();
                    }

                    WriteJson(res, new
                    {
                        correct,
                        correctAnswer = prob.answer,
                        explanation = prob.explanation,
                        steps = prob.steps,
                        earnedXp,
                        newlyUnlocked,
                        student
                    });
                    return;
                }

                if (path == "/api/ai-tutor" && req.HttpMethod == "POST")
                {
                    string body = ReadBody(req);
                    var payload = _json.Deserialize<AiChatRequest>(body);
                    var prob = _problems.FirstOrDefault(x => x.id == payload.problemId);
                    var aiRes = MathEngine.GenerateAiResponse(payload, prob);
                    WriteJson(res, aiRes);
                    return;
                }

                if (path == "/api/dashboard")
                {
                    string studentKey = req.QueryString["student"] ?? "Explorer";
                    if (!_db.students.ContainsKey(studentKey))
                    {
                        _db.students[studentKey] = new StudentProfile
                        {
                            name = studentKey,
                            xp = 0,
                            streak = 1,
                            solvedCount = 0,
                            solvedIds = new List<string>(),
                            badges = new List<string>()
                        };
                    }
                    var leaderboard = _db.students.Values.OrderByDescending(s => s.xp).ToList();
                    WriteJson(res, new
                    {
                        student = _db.students[studentKey],
                        leaderboard,
                        allBadges = _badges,
                        totalProblems = _problems.Count,
                        recentActivity = _db.activityLog
                    });
                    return;
                }

                res.StatusCode = 404;
                WriteJson(res, new { error = "Unknown API endpoint" });
            }
            catch (Exception ex)
            {
                res.StatusCode = 500;
                WriteJson(res, new { error = ex.Message });
            }
        }

        private void ServeStaticFile(string rawPath, HttpListenerResponse res)
        {
            if (string.IsNullOrEmpty(rawPath) || rawPath == "/") rawPath = "/index.html";
            string relPath = rawPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
            string fullPath = Path.GetFullPath(Path.Combine(_frontendRoot, relPath));

            if (!fullPath.StartsWith(Path.GetFullPath(_frontendRoot), StringComparison.OrdinalIgnoreCase) || !File.Exists(fullPath))
            {
                res.StatusCode = 404;
                byte[] nf = Encoding.UTF8.GetBytes("404 - File Not Found");
                res.OutputStream.Write(nf, 0, nf.Length);
                res.Close();
                return;
            }

            string ext = Path.GetExtension(fullPath).ToLowerInvariant();
            string mime = "application/octet-stream";
            if (ext == ".html") mime = "text/html; charset=utf-8";
            else if (ext == ".css") mime = "text/css; charset=utf-8";
            else if (ext == ".js") mime = "application/javascript; charset=utf-8";
            else if (ext == ".json") mime = "application/json; charset=utf-8";
            else if (ext == ".svg") mime = "image/svg+xml";
            else if (ext == ".png") mime = "image/png";

            byte[] bytes = File.ReadAllBytes(fullPath);
            res.ContentType = mime;
            res.ContentLength64 = bytes.Length;
            res.OutputStream.Write(bytes, 0, bytes.Length);
            res.Close();
        }

        private void WriteJson(HttpListenerResponse res, object obj)
        {
            string json = _json.Serialize(obj);
            byte[] data = Encoding.UTF8.GetBytes(json);
            res.ContentType = "application/json; charset=utf-8";
            res.ContentLength64 = data.Length;
            res.OutputStream.Write(data, 0, data.Length);
            res.Close();
        }

        private string ReadBody(HttpListenerRequest req)
        {
            using (var reader = new StreamReader(req.InputStream, req.ContentEncoding ?? Encoding.UTF8))
            {
                return reader.ReadToEnd();
            }
        }

        private long ParseLong(string raw, long fallback)
        {
            long val;
            return long.TryParse(raw, out val) ? val : fallback;
        }
    }
}