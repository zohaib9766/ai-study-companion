const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const Document = require('../models/Document')
const { searchVectors } = require('../services/pinecone')
const { getEmbedding } = require('../services/embeddings')
const { generateFlashcards } = require('../services/llm')

router.get('/:documentId', auth, async (req, res) => {
  try {
    const { documentId } = req.params

    const doc = await Document.findOne({
      _id: documentId,
      userId: req.user.id
    })

    if (!doc) {
      return res.status(404).json({ message: 'Document not found' })
    }

    if (doc.status !== 'ready') {
      return res.status(400).json({ message: 'Document is still processing' })
    }

    const embedding = await getEmbedding('key concepts and important topics')
    const chunks = await searchVectors(embedding, documentId, 10)

    const text = chunks
      .map(chunk => chunk.metadata.text)
      .join('\n\n')

    const flashcards = await generateFlashcards(text)

    res.json({ flashcards })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
})

module.exports = router