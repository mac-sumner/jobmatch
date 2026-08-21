from dotenv import load_dotenv
load_dotenv(dotenv_path="../.env")

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
import pdfplumber
import os
import io
import re

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_methods=["*"],
    allow_headers=["*"],
)

TECH_KEYWORDS = [
    "python", "java", "javascript", "typescript", "sql", "react", "node", "fastapi",
    "django", "flask", "spring", "aws", "azure", "gcp", "docker", "kubernetes",
    "git", "postgresql", "mysql", "mongodb", "redis", "rest", "api", "graphql",
    "machine learning", "deep learning", "nlp", "pandas", "numpy", "scikit-learn",
    "tensorflow", "pytorch", "c++", "c#", "ruby", "golang", "rust", "swift",
    "html", "css", "linux", "bash", "agile", "scrum", "ci/cd", "devops",
    "excel", "tableau", "power bi", "r", "matlab", "spark", "hadoop",
    "selenium", "junit", "pytest", "jenkins", "terraform", "ansible", "fastapi", "scikit-learn", "jupyter", "github", "data structures", 
"algorithms", "object oriented", "software development",
]

def extract_text_from_pdf(file_bytes):
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
    return text

def extract_keywords(text):
    import re
    text_lower = text.lower()
    found = []
    for kw in TECH_KEYWORDS:
        pattern = r'\b' + re.escape(kw) + r'\b'
        if re.search(pattern, text_lower):
            found.append(kw)
    return list(set(found))

def calculate_score(resume_keywords, job_keywords):
    if not job_keywords:
        return 0, [], []
    matched = [kw for kw in job_keywords if kw in resume_keywords]
    missing = [kw for kw in job_keywords if kw not in resume_keywords]
    score = round((len(matched) / len(job_keywords)) * 100)
    return score, matched, missing

@app.get("/")
def root():
    return {"message": "JobMatch API is running"}

@app.post("/analyze")
async def analyze(
    resume: UploadFile = File(...),
    job_description: str = Form(...)
):
    resume_bytes = await resume.read()
    resume_text = extract_text_from_pdf(resume_bytes)
    resume_keywords = extract_keywords(resume_text)
    job_keywords = extract_keywords(job_description)
    score, matched, missing = calculate_score(resume_keywords, job_keywords)

    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    prompt = f"""You are a resume coach. A candidate is applying for a job.

Resume keywords found: {', '.join(resume_keywords)}
Job requires: {', '.join(job_keywords)}
Matched: {', '.join(matched)}
Missing: {', '.join(missing)}
Match score: {score}%

Give 3 specific, actionable tips to improve their resume for this job. Be direct and concrete. No bullet points, just numbered tips."""

    message = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        max_tokens=400,
        messages=[{"role": "user", "content": prompt}]
    )
    tips = message.choices[0].message.content

    return {
        "score": score,
        "matched_keywords": matched,
        "missing_keywords": missing,
        "resume_keywords": resume_keywords,
        "tips": tips
    }