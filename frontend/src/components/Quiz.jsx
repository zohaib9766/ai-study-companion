import { useState, useEffect } from 'react'
import { generateQuiz, submitQuizResult } from '../api/index'

const Quiz = ({ documentId }) => {
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`quiz_history_${documentId}`) || '[]') }
    catch { return [] }
  })
  const [showHistory, setShowHistory] = useState(false)
  const [showBreakdown, setShowBreakdown] = useState(true)

  useEffect(() => { loadQuiz() }, [documentId])

  const loadQuiz = async () => {
    setLoading(true)
    setResult(null)
    setAnswers({})
    setShowBreakdown(true)
    try {
      const res = await generateQuiz(documentId)
      setQuestions(res.data.questions)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const handleSubmit = async () => {
    const answersArray = questions.map((_, i) => answers[i] || '')
    try {
      const res = await submitQuizResult(documentId, { answers: answersArray, questions })
      const newResult = res.data.result
      setResult({ ...newResult, questions, userAnswers: answersArray })
      const newHistory = [{ score: newResult.score, totalQuestions: newResult.totalQuestions, date: new Date().toLocaleDateString() }, ...history].slice(0, 10)
      setHistory(newHistory)
      localStorage.setItem(`quiz_history_${documentId}`, JSON.stringify(newHistory))
    } catch (e) { console.error(e) }
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#64748b' }}>
      <div style={{ fontSize: '36px', marginBottom: '12px' }}>📝</div>
      <p>Generating quiz questions...</p>
    </div>
  )

  if (result) {
    const percentage = Math.round((result.score / result.totalQuestions) * 100)
    const passed = percentage >= 70

    return (
      <div>
        {/* Score Card */}
        <div style={{
          background: passed ? 'rgba(34,197,94,0.06)' : 'rgba(239,68,68,0.06)',
          border: `1px solid ${passed ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}`,
          borderRadius: '20px', padding: '40px', textAlign: 'center', marginBottom: '16px',
          backdropFilter: 'blur(10px)'
        }}>
          <div style={{ fontSize: '56px', color: passed ? '#4ade80' : '#f87171', fontWeight: '800', marginBottom: '8px', letterSpacing: '-2px' }}>
            {result.score}/{result.totalQuestions}
          </div>
          <p style={{ color: passed ? '#4ade80' : '#f87171', marginBottom: '4px', fontWeight: '600', fontSize: '15px' }}>
            {passed ? '🎉 Great job!' : '📚 Keep studying!'}
          </p>
          <p style={{ color: '#475569', fontSize: '13px', marginBottom: '28px' }}>{percentage}% correct</p>

          {result.weakTopics?.length > 0 && (
            <div style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: '12px', padding: '14px', textAlign: 'left', marginBottom: '24px' }}>
              <p style={{ color: '#f87171', marginBottom: '8px', fontSize: '13px', fontWeight: '600' }}>📌 Topics to review:</p>
              {[...new Set(result.weakTopics)].map((t, i) => (
                <p key={i} style={{ color: '#94a3b8', fontSize: '13px', padding: '3px 0' }}>• {t}</p>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => setShowBreakdown(!showBreakdown)} style={{
              background: 'rgba(245,166,35,0.1)', color: '#f5a623',
              border: '1px solid rgba(245,166,35,0.25)',
              padding: '10px 22px', borderRadius: '24px', cursor: 'pointer', fontSize: '13px', fontWeight: '600'
            }}>{showBreakdown ? '🙈 Hide' : '📋 Show'} Answer Review</button>
            <button onClick={loadQuiz} style={{
              background: 'linear-gradient(135deg, #f5a623, #f7c948)',
              color: '#0a0f1e', border: 'none',
              padding: '10px 22px', borderRadius: '24px', cursor: 'pointer',
              fontSize: '13px', fontWeight: '700',
              boxShadow: '0 4px 12px rgba(245,166,35,0.3)'
            }}>🔄 New Quiz</button>
            <button onClick={() => setShowHistory(!showHistory)} style={{
              background: 'transparent', color: '#64748b',
              border: '1px solid rgba(255,255,255,0.1)',
              padding: '10px 22px', borderRadius: '24px', cursor: 'pointer', fontSize: '13px'
            }}>📊 History</button>
          </div>
        </div>

        {/* Answer Breakdown */}
        {showBreakdown && (
          <div style={{ marginBottom: '16px' }}>
            <p style={{ color: '#fff', fontWeight: '600', marginBottom: '12px', fontSize: '15px' }}>Answer Review</p>
            {result.questions?.map((q, i) => {
              const letterIndex = ['A', 'B', 'C', 'D'].indexOf(q.correct)
              const correctText = letterIndex >= 0 ? q.options[letterIndex] : q.correct
              const userAns = result.userAnswers?.[i]
              const isCorrect = userAns === correctText

              return (
                <div key={i} style={{
                  background: isCorrect ? 'rgba(34,197,94,0.05)' : 'rgba(239,68,68,0.05)',
                  border: `1px solid ${isCorrect ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)'}`,
                  borderRadius: '14px', padding: '18px', marginBottom: '10px'
                }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '16px', flexShrink: 0 }}>{isCorrect ? '✅' : '❌'}</span>
                    <p style={{ fontSize: '14px', color: '#e2e8f0', lineHeight: '1.6' }}>{i + 1}. {q.question}</p>
                  </div>
                  <div style={{ display: 'grid', gap: '6px', paddingLeft: '24px' }}>
                    {q.options?.map((opt, j) => {
                      const isCorrectOpt = opt === correctText
                      const isUserOpt = opt === userAns
                      const isWrongUser = isUserOpt && !isCorrect

                      let bg = 'rgba(255,255,255,0.03)'
                      let border = 'rgba(255,255,255,0.06)'
                      let color = '#475569'
                      let label = null

                      if (isCorrectOpt) { bg = 'rgba(34,197,94,0.1)'; border = 'rgba(34,197,94,0.3)'; color = '#4ade80'; label = '✓ Correct' }
                      else if (isWrongUser) { bg = 'rgba(239,68,68,0.1)'; border = 'rgba(239,68,68,0.3)'; color = '#f87171'; label = '✗ Your answer' }

                      return (
                        <div key={j} style={{ background: bg, border: `1px solid ${border}`, color, padding: '9px 14px', borderRadius: '8px', fontSize: '13px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span>{opt}</span>
                          {label && <span style={{ fontSize: '11px', fontWeight: '600', flexShrink: 0, marginLeft: '8px' }}>{label}</span>}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* History */}
        {showHistory && history.length > 0 && (
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '20px' }}>
            <p style={{ color: '#fff', fontWeight: '600', marginBottom: '12px', fontSize: '14px' }}>Quiz History</p>
            {history.map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '13px' }}>
                <span style={{ color: '#64748b' }}>{h.date}</span>
                <span style={{ color: h.score / h.totalQuestions >= 0.7 ? '#4ade80' : '#f97316', fontWeight: '600' }}>
                  {h.score}/{h.totalQuestions} ({Math.round((h.score / h.totalQuestions) * 100)}%)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <p style={{ color: '#64748b', fontSize: '13px' }}>{questions.length} questions • Select one answer each</p>
        <button onClick={loadQuiz} style={{
          background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#64748b',
          padding: '6px 14px', borderRadius: '20px', cursor: 'pointer', fontSize: '12px', transition: 'all 0.2s'
        }}
          onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}
        >↺ New Quiz</button>
      </div>

      {questions.map((q, i) => (
        <div key={i} style={{
          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '14px', padding: '20px', marginBottom: '12px'
        }}>
          <p style={{ marginBottom: '14px', fontSize: '14px', fontWeight: '500', color: '#e2e8f0', lineHeight: '1.6' }}>
            <span style={{ color: '#f5a623', fontWeight: '700' }}>{i + 1}.</span> {q.question}
          </p>
          <div style={{ display: 'grid', gap: '8px' }}>
            {q.options.map((opt, j) => (
              <div key={j} onClick={() => setAnswers({ ...answers, [i]: opt })} style={{
                padding: '10px 16px', borderRadius: '10px', cursor: 'pointer', fontSize: '13px',
                background: answers[i] === opt ? 'rgba(245,166,35,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${answers[i] === opt ? 'rgba(245,166,35,0.4)' : 'rgba(255,255,255,0.06)'}`,
                color: answers[i] === opt ? '#f5a623' : '#94a3b8',
                transition: 'all 0.15s'
              }}
                onMouseEnter={e => { if (answers[i] !== opt) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)' } }}
                onMouseLeave={e => { if (answers[i] !== opt) { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)' } }}
              >{opt}</div>
            ))}
          </div>
        </div>
      ))}

      <button onClick={handleSubmit} disabled={Object.keys(answers).length !== questions.length} style={{
        width: '100%',
        background: Object.keys(answers).length === questions.length
          ? 'linear-gradient(135deg, #f5a623, #f7c948)'
          : 'rgba(255,255,255,0.05)',
        color: Object.keys(answers).length === questions.length ? '#0a0f1e' : '#475569',
        border: 'none', padding: '14px', borderRadius: '12px',
        fontSize: '15px', fontWeight: '700',
        cursor: Object.keys(answers).length === questions.length ? 'pointer' : 'not-allowed',
        marginTop: '8px', transition: 'all 0.2s',
        boxShadow: Object.keys(answers).length === questions.length ? '0 8px 24px rgba(245,166,35,0.3)' : 'none'
      }}>
        Submit Quiz ({Object.keys(answers).length}/{questions.length} answered)
      </button>
    </div>
  )
}

export default Quiz