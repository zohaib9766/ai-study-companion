const Groq = require('groq-sdk')

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

const splitTextIntoChunks = (text, chunkSize = 500, overlap = 50) => {
  const words = text.split(' ')
  const chunks = []
  
  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(' ')
    if (chunk.trim()) {
      chunks.push(chunk)
    }
  }
  
  return chunks
}

const getEmbedding = async (text) => {
  const response = await fetch(
    'https://router.huggingface.co/hf-inference/models/sentence-transformers/all-MiniLM-L6-v2/pipeline/feature-extraction',
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.HF_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ inputs: text, options: { wait_for_model: true } })
    }
  )

  const data = await response.json()

  if (data.error) {
    throw new Error('Embedding failed: ' + JSON.stringify(data.error))
  }

  return data
}

module.exports = { splitTextIntoChunks, getEmbedding }