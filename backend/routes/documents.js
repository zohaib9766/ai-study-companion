const express = require('express')
const router = express.Router()
const auth = require('../middleware/auth')
const upload = require('../middleware/upload')
const Document = require('../models/Document')
const { parseFile } = require('../services/pdfParser')
const { splitTextIntoChunks, getEmbedding } = require('../services/embeddings')
const { upsertVectors, deleteNamespace } = require('../services/pinecone')

// Upload document
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  let doc = null
  try {
    const { title } = req.body
    const file = req.file

    if (!file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    doc = await Document.create({
      userId: req.user.id,
      title: title || file.originalname,
      fileName: file.originalname,
      fileSize: file.size,
      status: 'processing'
    })

    const text = await parseFile(file.buffer, file.mimetype, file.originalname)

    if (!text || text.trim().length === 0) {
      throw new Error('No text could be extracted from this file')
    }

    const chunks = splitTextIntoChunks(text)

    const vectors = await Promise.all(
      chunks.map(async (chunk, i) => {
        const embedding = await getEmbedding(chunk)
        return {
          id: `${doc._id}-chunk-${i}`,
          values: embedding,
          metadata: { text: chunk, documentId: doc._id.toString() }
        }
      })
    )

    await upsertVectors(vectors, doc._id.toString())

    await Document.findByIdAndUpdate(doc._id, {
      status: 'ready',
      totalChunks: chunks.length
    })

    res.status(201).json({
      message: 'Document uploaded successfully',
      document: doc
    })
  } catch (error) {
    console.error('UPLOAD ERROR:', error.message)
    if (doc) {
      await Document.findByIdAndUpdate(doc._id, { status: 'failed' })
    }
    res.status(500).json({ message: error.message })
  }
})

// Get all documents of user
router.get('/', auth, async (req, res) => {
  try {
    const documents = await Document.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
    res.json(documents)
  } catch (error) {
    console.error('GET DOCUMENTS ERROR:', error.message)
    res.status(500).json({ message: error.message })
  }
})

// Delete document
router.delete('/:id', auth, upload.none(), async (req, res) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.id,
      userId: req.user.id
    })

    if (!doc) {
      return res.status(404).json({ message: 'Document not found' })
    }

    await Document.findByIdAndDelete(doc._id)
    res.json({ message: 'Document deleted successfully' })

    deleteNamespace(doc._id.toString()).catch(e => {
      console.log('Pinecone namespace delete skipped:', e.message)
    })
  } catch (error) {
    console.error('DELETE ERROR:', error.message)
    res.status(500).json({ message: error.message })
  }
})

router.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'File too large. Maximum size is 10MB.' })
  }
  res.status(400).json({ message: err.message })
})

module.exports = router