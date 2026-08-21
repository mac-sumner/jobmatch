import { useState } from "react";

function App() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!resume || !jobDescription.trim()) {
      setError("Please upload a resume PDF and paste a job description.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("job_description", jobDescription);
    try {
      const res = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError("Could not reach the backend. Make sure it's running.");
    }
    setLoading(false);
  };

  const scoreColor = (s) => s >= 75 ? "#10b981" : s >= 50 ? "#f59e0b" : "#ef4444";
  const scoreLabel = (s) => s >= 75 ? "Strong Match" : s >= 50 ? "Partial Match" : "Weak Match";

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      
      {/* Header */}
      <div style={{ borderBottom: "1px solid #1e293b", padding: "1.25rem 2rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div style={{ width: "32px", height: "32px", background: "#6366f1", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>🎯</div>
        <span style={{ fontSize: "1.1rem", fontWeight: "600", color: "#f1f5f9" }}>JobMatch</span>
        <span style={{ marginLeft: "auto", fontSize: "12px", color: "#64748b" }}>Resume · Job Description · Match Score</span>
      </div>

      <div style={{ maxWidth: "900px", margin: "0 auto", padding: "3rem 2rem" }}>

        {/* Hero */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 style={{ fontSize: "2.5rem", fontWeight: "700", color: "#f1f5f9", margin: "0 0 0.75rem" }}>
            Know your match <span style={{ color: "#6366f1" }}>before you apply.</span>
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "1.1rem", margin: 0 }}>
            Upload your resume and paste a job description. Get a keyword match score and AI tips in seconds.
          </p>
        </div>

        {/* Input Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", marginBottom: "1.5rem" }}>
          
          {/* Resume Upload */}
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "1.5rem" }}>
            <p style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 1rem" }}>Your Resume</p>
            <label style={{
              display: "block", border: "2px dashed #334155", borderRadius: "8px",
              padding: "2rem 1rem", textAlign: "center", cursor: "pointer",
              transition: "border-color 0.2s", color: "#64748b"
            }}>
              <input type="file" accept=".pdf" onChange={(e) => setResume(e.target.files[0])} style={{ display: "none" }} />
              {resume ? (
                <div>
                  <div style={{ fontSize: "24px", marginBottom: "0.5rem" }}>✓</div>
                  <div style={{ color: "#10b981", fontWeight: "500", fontSize: "14px" }}>{resume.name}</div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: "24px", marginBottom: "0.5rem" }}>📄</div>
                  <div style={{ fontSize: "14px" }}>Click to upload PDF</div>
                </div>
              )}
            </label>
          </div>

          {/* Job Description */}
          <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "1.5rem" }}>
            <p style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 1rem" }}>Job Description</p>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the full job description here..."
              style={{
                width: "100%", height: "160px", background: "#0f172a",
                border: "1px solid #334155", borderRadius: "8px",
                color: "#e2e8f0", padding: "0.75rem", fontSize: "13px",
                resize: "none", outline: "none", boxSizing: "border-box"
              }}
            />
          </div>
        </div>

        {error && <p style={{ color: "#ef4444", marginBottom: "1rem", fontSize: "14px" }}>{error}</p>}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            width: "100%", background: loading ? "#4338ca" : "#6366f1",
            color: "white", border: "none", padding: "0.9rem",
            borderRadius: "10px", fontSize: "1rem", fontWeight: "600",
            cursor: loading ? "not-allowed" : "pointer", marginBottom: "2.5rem",
            transition: "background 0.2s"
          }}
        >
          {loading ? "Analyzing your resume..." : "Analyze Match →"}
        </button>

        {/* Results */}
        {result && (
          <div>
            {/* Score */}
            <div style={{
              background: "#1e293b", border: "1px solid #334155",
              borderRadius: "12px", padding: "2rem", marginBottom: "1.5rem",
              display: "flex", alignItems: "center", gap: "2rem"
            }}>
              <div style={{
                width: "100px", height: "100px", borderRadius: "50%",
                border: `4px solid ${scoreColor(result.score)}`,
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center", flexShrink: 0
              }}>
                <span style={{ fontSize: "1.75rem", fontWeight: "700", color: scoreColor(result.score) }}>{result.score}%</span>
              </div>
              <div>
                <p style={{ color: scoreColor(result.score), fontWeight: "600", fontSize: "1.1rem", margin: "0 0 0.25rem" }}>{scoreLabel(result.score)}</p>
                <p style={{ color: "#94a3b8", margin: "0 0 0.5rem", fontSize: "14px" }}>
                  {result.matched_keywords.length} of {result.matched_keywords.length + result.missing_keywords.length} required skills found in your resume
                </p>
                <p style={{ color: "#64748b", margin: 0, fontSize: "13px" }}>
                  Your resume contains {result.resume_keywords.length} recognized technical keywords
                </p>
              </div>
            </div>

            {/* Keywords */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1.5rem" }}>
              <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "1.5rem" }}>
                <p style={{ color: "#10b981", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 1rem" }}>✓ Matched Skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {result.matched_keywords.length === 0
                    ? <span style={{ color: "#64748b", fontSize: "14px" }}>No matches found</span>
                    : result.matched_keywords.map(kw => (
                      <span key={kw} style={{ background: "#064e3b", color: "#10b981", padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500" }}>{kw}</span>
                    ))}
                </div>
              </div>
              <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "1.5rem" }}>
                <p style={{ color: "#ef4444", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 1rem" }}>✗ Missing Skills</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {result.missing_keywords.length === 0
                    ? <span style={{ color: "#64748b", fontSize: "14px" }}>No gaps found!</span>
                    : result.missing_keywords.map(kw => (
                      <span key={kw} style={{ background: "#450a0a", color: "#ef4444", padding: "4px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "500" }}>{kw}</span>
                    ))}
                </div>
              </div>
            </div>

            {/* AI Tips */}
            <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: "12px", padding: "1.5rem" }}>
              <p style={{ color: "#94a3b8", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 1rem" }}>💡 AI Resume Tips</p>
              <p style={{ color: "#cbd5e1", lineHeight: "1.8", whiteSpace: "pre-line", margin: 0, fontSize: "14px" }}>{result.tips}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;