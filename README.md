<div align="center">

# 📚 StudyAI — AI-Powered Study Companion

### Transform your documents into an interactive learning experience

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactjs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Groq](https://img.shields.io/badge/Groq-LLM-F55036?style=flat-square)](https://groq.com)
[![Pinecone](https://img.shields.io/badge/Pinecone-Vector_DB-000000?style=flat-square)](https://pinecone.io)

</div>

---

## 🎯 What is StudyAI?

StudyAI is a full-stack AI application that lets you **upload any document** and instantly:

- 💬 **Chat with it** using RAG (Retrieval-Augmented Generation)
- 🃏 **Generate flashcards** from key concepts
- 📝 **Take AI-generated quizzes** with instant feedback
- 📊 **Track your progress** over time

> Built with MERN Stack + Groq LLM + Pinecone Vector Database


## 📸 Screenshots

<table>
  <tr>
    <td><strong>🏠 Home Page</strong></td>
    <td><strong>📊 Dashboard</strong></td>
  </tr>
  <tr>
    <td><img src="screenshots/1.png" width="100%"></td>
    <td><img src="screenshots/2.png" width="100%"></td>
  </tr>
  <tr>
    <td><strong>💬 AI Document Chat</strong></td>
    <td><strong>📝 AI-Generated Quiz</strong></td>
  </tr>
  <tr>
    <td><img src="screenshots/3.png" width="100%"></td>
    <td><img src="screenshots/4.png" width="100%"></td>
  </tr>
  <tr>
    <td colspan="2"><strong>📈 Quiz Results & Answer Review</strong></td>
  </tr>
  <tr>
    <td colspan="2"><img src="screenshots/5.png" width="100%"></td>
  </tr>
</table>

---
---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 📄 **Multi-format Upload** | PDF, Word, Excel, PowerPoint, HTML — with OCR for scanned docs |
| 💬 **RAG Chat** | AI answers questions strictly from your document content |
| 🃏 **Auto Flashcards** | Unlimited AI-generated flashcards with flip animation |
| 📝 **Smart Quiz** | MCQ quizzes with answer review & weak topic analysis |
| 💾 **Chat History** | Multiple saved conversations per document |
| 📊 **Quiz History** | Track your scores over time |
| 🔐 **Secure Auth** | JWT-based authentication |

---

## 🛠️ Tech Stack

```
Frontend          Backend           AI / ML
─────────         ────────          ───────
React (Vite)      Node.js           Groq LLM (Llama 3.3 70B)
React Router      Express.js        Hugging Face Embeddings
TanStack Query    MongoDB Atlas     Pinecone Vector DB
Axios             Mongoose          Tesseract.js (OCR)
                  JWT Auth
                  Multer
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- Accounts: [MongoDB Atlas](https://mongodb.com/cloud/atlas) · [Groq](https://groq.com) · [Hugging Face](https://huggingface.co) · [Pinecone](https://pinecone.io)

### 1. Clone the repo
```bash
git clone https://github.com/zohaib9766/ai-study-companion.git
cd ai-study-companion
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
HF_API_KEY=your_huggingface_api_key
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_INDEX=study-companion
JWT_SECRET=your_random_secret
```

```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** 🎉

---

## 📡 API Reference

<details>
<summary>Click to expand</summary>

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Login user |
| `POST` | `/api/documents/upload` | Upload & process document |
| `GET` | `/api/documents` | Get all user documents |
| `DELETE` | `/api/documents/:id` | Delete document |
| `POST` | `/api/chat/:documentId` | Chat with document |
| `GET` | `/api/chat/history/:documentId` | Get conversation list |
| `GET` | `/api/chat/conversation/:id` | Get single conversation |
| `DELETE` | `/api/chat/conversation/:id` | Delete conversation |
| `GET` | `/api/flashcards/:documentId` | Generate flashcards |
| `GET` | `/api/quiz/generate/:documentId` | Generate MCQ quiz |
| `POST` | `/api/quiz/result/:documentId` | Submit quiz answers |
| `GET` | `/api/quiz/history/:documentId` | Get quiz history |

</details>

---

## 📁 Project Structure

```
ai-study-companion/
├── backend/
│   ├── middleware/      # Auth (JWT), File upload (Multer)
│   ├── models/          # User, Document, QuizResult, ChatHistory
│   ├── routes/          # auth, documents, chat, flashcards, quiz
│   ├── services/        # embeddings, llm, pinecone, pdfParser, db
│   └── index.js
└── frontend/
    └── src/
        ├── api/          # Axios API calls
        ├── components/   # Chat, Flashcard, Quiz, Upload, Navbar
        └── pages/        # Home, Login, Register, Dashboard, Study
```

---

## 👨‍💻 Author

**Zohaib Khan**  
Bioinformatics Graduate | Full-Stack Developer | AI/ML Enthusiast

---

## 📄 License

MIT License — feel free to use and modify
