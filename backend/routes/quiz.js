const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const Document = require('../models/Document')
const QuizResult = require('../models/QuizResult')
const { searchVectors } = require('../services/pinecone')
const { getEmbedding } = require('../services/embeddings')
const { generateQuiz } = require('../services/llm')

// Generate quiz
router.get('/generate/:documentId', auth, async (req, res) => {
  try {
    const { documentId } = req.params

    const doc = await Document.findOne({
      _id: documentId,
      userId: req.user.id
    })

    if (!doc) return res.status(404).json({ message: 'Document not found' })

    const embedding = await getEmbedding('important concepts and topics')
    const chunks = await searchVectors(embedding, documentId, 10)

    const text = chunks.map(chunk => chunk.metadata.text).join('\n\n')
    const questions = await generateQuiz(text)

    console.log('Quiz sample:', JSON.stringify(questions[0]))

    res.json({ questions })
  } catch (error) {
    console.error('QUIZ GENERATE ERROR:', error.message)
    res.status(500).json({ message: error.message })
  }
})

// Submit quiz result
router.post('/result/:documentId', auth, async (req, res) => {
  try {
    const { documentId } = req.params
    const { answers, questions } = req.body

    let score = 0
    const weakTopics = []

    const processedAnswers = questions.map((q, index) => {
      const letterIndex = ['A', 'B', 'C', 'D'].indexOf(q.correct)
      const correctOptionText = letterIndex >= 0 ? q.options[letterIndex] : q.correct
      const isCorrect = answers[index] === correctOptionText

      if (isCorrect) score++
      else weakTopics.push(q.topic)

      return {
        question: q.question,
        userAnswer: answers[index],
        correctAnswer: correctOptionText,
        isCorrect
      }
    })

    const result = await QuizResult.create({
      userId: req.user.id,
      documentId,
      score,
      totalQuestions: questions.length,
      weakTopics,
      answers: processedAnswers
    })

    res.status(201).json({ result })
  } catch (error) {
    console.error('QUIZ RESULT ERROR:', error.message)
    res.status(500).json({ message: error.message })
  }
})

// Get quiz history
router.get('/history/:documentId', auth, async (req, res) => {
  try {
    const results = await QuizResult.find({
      userId: req.user.id,
      documentId: req.params.documentId
    }).sort({ createdAt: -1 })

    res.json({ results })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router