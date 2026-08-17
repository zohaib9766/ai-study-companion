const Groq = require('groq-sdk')

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

const generateAnswer = async (question, context) => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are a helpful study assistant. Answer questions based ONLY on the provided context. If the answer is not in the context, say "I cannot find this in the document."`
      },
      {
        role: 'user',
        content: `Context:\n${context}\n\nQuestion: ${question}`
      }
    ],
    temperature: 0.3
  })

  return response.choices[0].message.content
}

const generateFlashcards = async (text) => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'You are a study assistant. Generate flashcards from the given text. Return ONLY a JSON array like: [{"question": "...", "answer": "..."}]. No extra text.'
      },
      {
        role: 'user',
        content: `Generate 10 flashcards from this text:\n${text}`
      }
    ],
    temperature: 0.5
  })

  const content = response.choices[0].message.content
  return JSON.parse(content)
}

const generateQuiz = async (text) => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'You are a study assistant. Generate MCQ quiz from the given text. Return ONLY a JSON array like: [{"question": "...", "options": ["A", "B", "C", "D"], "correct": "A", "topic": "..."}]. No extra text.'
      },
      {
        role: 'user',
        content: `Generate 10 MCQ questions from this text:\n${text}`
      }
    ],
    temperature: 0.5
  })

  const content = response.choices[0].message.content
  return JSON.parse(content)
}

const generateStudyPlan = async (weakTopics, examDate) => {
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'You are a study assistant. Generate a day by day study plan based on weak topics and exam date.'
      },
      {
        role: 'user',
        content: `Weak topics: ${weakTopics.join(', ')}\nExam date: ${examDate}\nGenerate a study plan.`
      }
    ],
    temperature: 0.5
  })

  return response.choices[0].message.content
}

module.exports = { generateAnswer, generateFlashcards, generateQuiz, generateStudyPlan }