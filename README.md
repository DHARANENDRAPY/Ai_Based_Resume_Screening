# 🤖 HireAI — AI-Powered Resume Screening Platform

A modern, full-stack HR SaaS platform that automates resume screening using NLP + ML. Upload a folder of resumes, and HireAI will extract candidate details, score them against your job descriptions, and help you shortlist the best candidates — all with a premium glassmorphism UI.

---

## ✨ Features

- 📄 **Batch Resume Upload** — Drag & drop individual files *or* an entire folder
- ⚡ **Concurrent Screening** — Processes 5 resumes simultaneously for maximum speed  
- 🤖 **AI Extraction** — Automatically extracts Name, Email, Phone, and Skills from PDFs/DOCX
- 📊 **Smart Scoring** — TF-IDF + ML model blended score matched against job descriptions
- 📦 **Batch Grouping** — Each upload session gets a unique batch ID so results stay clean
- 📧 **Email Generation** — AI-generated selection/rejection emails via Ollama (local LLM)
- 🟢🔴🟡 **Status Badges** — Color-coded candidate pipeline (Selected / Rejected / Pending)
- 📈 **AI Analytics** — Charts and insights on your recruitment pipeline

---

## 🗂️ Project Structure

```
Ai_resume_screening/
├── backend/                 # Flask API
│   ├── models/              # SQLAlchemy models
│   ├── routes/              # API endpoints
│   ├── services/            # Resume parser, scorer, feedback generator
│   ├── utils/               # Text cleaner, skill extractor, metadata extractor
│   ├── training/            # ML model training scripts
│   ├── app.py               # Flask entry point
│   ├── config.py            # Config + env loading
│   └── requirements.txt     # Python dependencies
│
├── src/                     # React frontend
│   ├── components/
│   │   ├── dashboard/       # All dashboard panels & pages
│   │   └── layout/          # Navbar, Sidebar
│   ├── services/api.js      # Frontend API client
│   └── App.jsx              # Main app + routing
│
├── .env.example             # Template for environment variables
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/Ai_resume_screening.git
cd Ai_resume_screening
```

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Copy env template and fill in your credentials
copy .env.example .env

# Run the backend
python app.py
```

### 3. Frontend Setup

```bash
# From project root
npm install
npm run dev
```

### 4. (Optional) Train the ML Model

```bash
cd backend
venv\Scripts\python.exe training/train_model.py
```

---

## ⚙️ Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Description |
|---|---|
| `SECRET_KEY` | Flask secret key (any random string) |
| `SMTP_SERVER` | SMTP host (e.g. `smtp.gmail.com`) |
| `SMTP_PORT` | SMTP port (e.g. `587`) |
| `SMTP_USER` | Your Gmail address |
| `SMTP_PASSWORD` | Gmail App Password (NOT your real password) |
| `SENDER_NAME` | Name shown in sent emails |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Backend | Python, Flask, SQLAlchemy |
| Database | SQLite (dev) |
| ML/NLP | scikit-learn, TF-IDF, Logistic Regression |
| PDF Parse | pdfplumber, Tesseract OCR |
| Email | Gmail SMTP via Python `smtplib` |
| LLM | Ollama (local, optional) |

---

## 📝 License

MIT — Free to use and modify.
