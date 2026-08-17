const express = require('express')
const cors = require('cors')
require('dotenv').config()
const connectDB = require('./services/db')

const app = express()

app.use(cors())
app.use(express.json())

app.get('/health', (req, res) => {
  res.json({ status: 'running' })
})
app.use('/api/auth', require('./routes/auth'))
app.use('/api/documents', require('./routes/documents'))
app.use('/api/chat', require('./routes/chat'))
app.use('/api/flashcards', require('./routes/flashcards'))
app.use('/api/quiz', require('./routes/quiz'))
connectDB()
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})