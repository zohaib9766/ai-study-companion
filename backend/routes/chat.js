const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const Document = require('../models/Document')
const ChatHistory = require('../models/ChatHistory')
const { getEmbedding } = require('../services/embeddings')
const { searchVectors } = require('../services/pinecone')
const { generateAnswer } = require('../services/llm')

// Get all conversations for a document
router.get('/history/:documentId', auth, async (req, res) => {
  try {
    const histories = await ChatHistory.find({
      documentId: req.params.documentId,
      userId: req.user.id
    }).sort({ updatedAt: -1 })
    res.json({ histories })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Get all chat histories for sidebar
router.get('/all-histories', auth, async (req, res) => {
  try {
    const histories = await ChatHistory.find({ userId: req.user.id })
      .populate('documentId', 'title fileName')
      .sort({ updatedAt: -1 })
    res.json({ histories })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Get single conversation messages
router.get('/conversation/:conversationId', auth, async (req, res) => {
  try {
    const conversation = await ChatHistory.findOne({
      _id: req.params.conversationId,
      userId: req.user.id
    })
    if (!conversation) return res.status(404).json({ message: 'Not found' })
    res.json({ messages: conversation.messages, title: conversation.title })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Create new conversation
router.post('/new/:documentId', auth, async (req, res) => {
  try {
    const conversation = await ChatHistory.create({
      userId: req.user.id,
      documentId: req.params.documentId,
      title: 'New Conversation',
      messages: []
    })
    res.json({ conversationId: conversation._id })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Delete single conversation
router.delete('/conversation/:conversationId', auth, async (req, res) => {
  try {
    await ChatHistory.findOneAndDelete({
      _id: req.params.conversationId,
      userId: req.user.id
    })
    res.json({ message: 'Conversation deleted' })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

// Send message in a conversation
router.post('/:documentId', auth, async (req, res) => {
  try {
    const { question, conversationId } = req.body
    const { documentId } = req.params

    const doc = await Document.findOne({ _id: documentId, userId: req.user.id })
    if (!doc) return res.status(404).json({ message: 'Document not found' })
    if (doc.status !== 'ready') return res.status(400).json({ message: 'Document is still processing' })

    const questionEmbedding = await getEmbedding(question)
    const similarChunks = await searchVectors(questionEmbedding, documentId)
    const context = similarChunks.map(match => match.metadata.text).join('\n\n')
    const answer = await generateAnswer(question, context)

    const time = new Date().toLocaleTimeString()

    let conversation
    if (conversationId) {
      conversation = await ChatHistory.findByIdAndUpdate(
        conversationId,
        {
          $push: {
            messages: {
              $each: [
                { role: 'user', content: question, time },
                { role: 'ai', content: answer, time }
              ]
            }
          },
          $set: conversationId && {
            title: question.slice(0, 40) + (question.length > 40 ? '...' : '')
          }
        },
        { new: true }
      )
    } else {
      conversation = await ChatHistory.create({
        userId: req.user.id,
        documentId,
        title: question.slice(0, 40) + (question.length > 40 ? '...' : ''),
        messages: [
          { role: 'user', content: question, time },
          { role: 'ai', content: answer, time }
        ]
      })
    }

    res.json({ answer, question, conversationId: conversation._id })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router