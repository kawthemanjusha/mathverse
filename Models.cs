using System;
using System.Collections.Generic;

namespace MathverseBackend
{
    public class ProblemItem
    {
        public string id { get; set; }
        public string theorem { get; set; }
        public string difficulty { get; set; }
        public string type { get; set; }
        public string title { get; set; }
        public string question { get; set; }
        public List<string> options { get; set; }
        public string answer { get; set; }
        public int xp { get; set; }
        public string hint { get; set; }
        public string explanation { get; set; }
        public List<string> steps { get; set; }
        public long paramA { get; set; }
        public long paramB { get; set; }
        public long paramN { get; set; }
    }

    public class SubmitAnswerRequest
    {
        public string studentName { get; set; }
        public string problemId { get; set; }
        public string userAnswer { get; set; }
    }

    public class AiChatRequest
    {
        public string problemId { get; set; }
        public string questionText { get; set; }
        public string userMessage { get; set; }
        public string mode { get; set; } // "explain", "video_script", "chat"
    }

    public class StudentProfile
    {
        public string name { get; set; }
        public int xp { get; set; }
        public int streak { get; set; }
        public int solvedCount { get; set; }
        public List<string> solvedIds { get; set; }
        public List<string> badges { get; set; }
    }

    public class BadgeInfo
    {
        public string id { get; set; }
        public string title { get; set; }
        public string icon { get; set; }
        public string description { get; set; }
        public string category { get; set; }
    }

    public class DatabaseState
    {
        public Dictionary<string, StudentProfile> students { get; set; }
        public List<string> activityLog { get; set; }
    }
}