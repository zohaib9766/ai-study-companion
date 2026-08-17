const { Pinecone } = require('@pinecone-database/pinecone')

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY
})

const getIndex = () => {
  return pinecone.index(process.env.PINECONE_INDEX)
}

const upsertVectors = async (vectors, namespace) => {
  if (!vectors || vectors.length === 0) {
    throw new Error('No vectors to upsert')
  }
  const index = getIndex()
  await index.namespace(namespace).upsert({ records: vectors })
}

const searchVectors = async (queryVector, namespace, topK = 5) => {
  const index = getIndex()
  const results = await index.namespace(namespace).query({
    vector: queryVector,
    topK,
    includeMetadata: true
  })
  return results.matches
}

const deleteNamespace = async (namespace) => {
  try {
    const index = getIndex()
    await index.namespace(namespace).deleteAll()
  } catch (error) {
    console.log('Pinecone delete skipped:', error.message)
  }
}

module.exports = { upsertVectors, searchVectors, deleteNamespace }