# StudyAI — AI-Powered Study Companion

An intelligent study assistant that transforms your documents into interactive learning experiences using RAG (Retrieval-Augmented Generation) architecture.

## 🚀 Live Demo
> Coming soon (deployment in progress)

## ✨ Features

- **📄 Document Upload** — PDF, Word, Excel, PowerPoint, HTML support with OCR for scanned documents
- **💬 RAG-based Chat** — Ask questions about your document, AI answers only from the content
- **🃏 AI Flashcards** — Auto-generated flashcards from key concepts with unlimited generation
- **📝 Smart Quiz** — MCQ quizzes with scoring, answer review, and weak topic analysis
- **📊 Progress Tracking** — Quiz history saved per document
- **💾 Chat History** — Multiple conversations per document, all saved to database
- **🔐 Authentication** — JWT-based secure login and registration

## 🛠️ Tech Stack

### Frontend
- React (Vite)
- React Router DOM
- TanStack React Query
- Axios

### Backend
- Node.js + Express
- MongoDB + Mongoose
- JWT Authentication
- Multer (file upload)

### AI / ML
- Groq LLM (Llama 3.3 70B) — chat, flashcards, quiz generation
- Hugging Face Embeddings (all-MiniLM-L6-v2)
- Pinecone Vector Database
- Tesseract.js — OCR for scanned PDFs

## 📁 Project Structure

ai-study-companion/
├── backend/
│ ├── models/ # MongoDB schemas (User, Document, QuizResult, ChatHistory)
│ ├── routes/ # API endpoints (auth, documents, chat, flashcards, quiz)
│ ├── services/ # AI, embeddings, vector DB, PDF parser
│ ├── middleware/ # Auth (JWT), file upload (Multer)
│ └── index.js # Entry point
└── frontend/
└── src/
├── components/ # Chat, Flashcard, Quiz, Upload, Navbar
├── pages/ # Home, Login, Register, Dashboard, Study
└── api/ # Axios API calls



## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB Atlas account
- Groq API key (free at groq.com)
- Hugging Face API key (free at huggingface.co)
- Pinecone account (free tier at pinecone.io)

### Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` file:
PORT=5000
MONGODB_URI=your_mongodb_uri
GROQ_API_KEY=your_groq_key
HF_API_KEY=your_huggingface_key
PINECONE_API_KEY=your_pinecone_key
PINECONE_INDEX=study-companion
JWT_SECRET=your_random_secret_string


```bash
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`

## 🔑 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| POST | /api/documents/upload | Upload & process document |
| GET | /api/documents | Get all user documents |
| DELETE | /api/documents/:id | Delete document |
| POST | /api/chat/:documentId | Chat with document |
| GET | /api/chat/history/:documentId | Get conversation list |
| GET | /api/chat/conversation/:id | Get single conversation |
| DELETE | /api/chat/conversation/:id | Delete conversation |
| GET | /api/flashcards/:documentId | Generate flashcards |
| GET | /api/quiz/generate/:documentId | Generate MCQ quiz |
| POST | /api/quiz/result/:documentId | Submit quiz answers |
| GET | /api/quiz/history/:documentId | Get quiz history |

## 👨‍💻 Author

**Zohaib Khan**
Bioinformatics Graduate | Full-Stack Developer | AI/ML Enthusiast

## 📄 License

MIT License