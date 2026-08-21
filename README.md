# JobMatch

An AI-powered resume analyzer that scores your resume against job descriptions, identifies skill gaps, and generates actionable tips to improve your application.

## Features
- Upload your resume as a PDF
- Paste any job description
- Get an instant keyword match score
- See exactly which skills match and which are missing
- Receive 3 AI-generated resume improvement tips

## Tech Stack
- **Backend:** Python, FastAPI
- **Frontend:** React, Vite
- **AI:** Groq LLM API
- **PDF Parsing:** pdfplumber

## Running Locally

### Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
