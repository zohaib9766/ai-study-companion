import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:5000/api'
})

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const register = (data) => API.post('/auth/register', data)
export const login = (data) => API.post('/auth/login', data)

export const uploadDocument = (data) => API.post('/documents/upload', data)
export const getDocuments = () => API.get('/documents')
export const deleteDocument = (id) => API.delete(`/documents/${id}`)

export const chatWithDocument = (documentId, question, conversationId) =>
  API.post(`/chat/${documentId}`, { question, conversationId })
export const getDocumentHistories = (documentId) =>
  API.get(`/chat/history/${documentId}`)
export const getAllChatHistories = () =>
  API.get('/chat/all-histories')
export const getConversation = (conversationId) =>
  API.get(`/chat/conversation/${conversationId}`)
export const createNewConversation = (documentId) =>
  API.post(`/chat/new/${documentId}`)
export const deleteConversation = (conversationId) =>
  API.delete(`/chat/conversation/${conversationId}`)

export const getFlashcards = (documentId) =>
  API.get(`/flashcards/${documentId}`)

export const generateQuiz = (documentId) =>
  API.get(`/quiz/generate/${documentId}`)
export const submitQuizResult = (documentId, data) =>
  API.post(`/quiz/result/${documentId}`, data)
export const getQuizHistory = (documentId) =>
  API.get(`/quiz/history/${documentId}`)