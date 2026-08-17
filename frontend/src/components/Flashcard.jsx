import { useState, useEffect } from 'react'
import { getFlashcards } from '../api/index'

const Flashcard = ({ documentId }) => {
  const storageKey = `flashcards_${documentId}`
  const [cards, setCards] = useState([])
  const [current, setCurrent] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem(storageKey)
    if (saved) setCards(JSON.parse(saved))
    else loadFlashcards()
  }, [documentId])

  const loadFlashcards = async () => {
    setLoading(true)
    try {
      const res = await getFlashcards(documentId)
      const newCards = res.data.flashcards
      setCards(newCards)
      localStorage.setItem(storageKey, JSON.stringify(newCards))
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const generateMore = async () => {
    setGenerating(true)
    try {
      const res = await getFlashcards(documentId)
      const combined = [...cards, ...res.data.flashcards]
      setCards(combined)
      localStorage.setItem(storageKey, JSON.stringify(combined))
    } catch (e) { console.error(e) }
    finally { setGenerating(false) }
  }

  const clearFlashcards = () => {
    localStorage.removeItem(storageKey)
    setCards([])
    setCurrent(0)
    loadFlashcards()
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px', color: '#64748b' }}>
      <div style={{ fontSize: '36px', marginBottom: '12px' }}>🃏</div>
      <p>Generating flashcards...</p>
    </div>
  )

  const card = cards[current]

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '13px', color: '#475569' }}>
          Card <span style={{ color: '#f5a623', fontWeight: '700' }}>{current + 1}</span> of <span style={{ color: '#fff' }}>{cards.length}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={clearFlashcards} style={{
            background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
            color: '#64748b', padding: '6px 14px', borderRadius: '20px',
            cursor: 'pointer', fontSize: '12px', transition: 'all 0.2s'
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.color = '#fff' }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#64748b' }}
          >↺ Regenerate</button>
          <button onClick={generateMore} disabled={generating} style={{
            background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.25)',
            color: '#f5a623', padding: '6px 14px', borderRadius: '20px',
            cursor: 'pointer', fontSize: '12px', transition: 'all 0.2s'
          }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,166,35,0.18)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(245,166,35,0.1)'}
          >{generating ? 'Generating...' : '+ More Cards'}</button>
        </div>
      </div>

      {/* Card */}
      <div onClick={() => setFlipped(!flipped)} style={{
        background: flipped
          ? 'linear-gradient(135deg, rgba(245,166,35,0.12), rgba(247,201,72,0.06))'
          : 'rgba(255,255,255,0.03)',
        border: `1px solid ${flipped ? 'rgba(245,166,35,0.3)' : 'rgba(255,255,255,0.08)'}`,
        borderRadius: '20px', padding: '60px 40px', minHeight: '260px',
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: '24px', transition: 'all 0.35s', textAlign: 'center',
        backdropFilter: 'blur(10px)',
        boxShadow: flipped ? '0 0 40px rgba(245,166,35,0.1)' : '0 8px 32px rgba(0,0,0,0.3)'
      }}>
        <div>
          <div style={{
            fontSize: '11px', fontWeight: '700',
            color: flipped ? '#f5a623' : '#475569',
            textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '20px'
          }}>
            {flipped ? '✓ Answer' : 'Question'}
          </div>
          <p style={{ fontSize: '18px', lineHeight: '1.7', color: flipped ? '#fff' : '#e2e8f0' }}>
            {flipped ? card?.answer : card?.question}
          </p>
          <p style={{ fontSize: '11px', color: '#334155', marginTop: '28px' }}>Click to flip</p>
        </div>
      </div>

      {/* Progress */}
      <div style={{ background: 'rgba(255,255,255,0.06)', borderRadius: '4px', height: '3px', marginBottom: '20px' }}>
        <div style={{
          background: 'linear-gradient(90deg, #f5a623, #f7c948)',
          height: '3px', borderRadius: '4px',
          width: `${((current + 1) / cards.length) * 100}%`,
          transition: 'width 0.3s',
          boxShadow: '0 0 8px rgba(245,166,35,0.5)'
        }} />
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button onClick={() => { setCurrent(Math.max(0, current - 1)); setFlipped(false) }}
          disabled={current === 0}
          style={{
            background: 'rgba(255,255,255,0.04)', color: current === 0 ? '#334155' : '#94a3b8',
            border: '1px solid rgba(255,255,255,0.08)', padding: '10px 28px',
            borderRadius: '24px', cursor: current === 0 ? 'not-allowed' : 'pointer',
            fontSize: '14px', transition: 'all 0.2s'
          }}
          onMouseEnter={e => { if (current !== 0) { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' } }}
          onMouseLeave={e => { e.currentTarget.style.color = current === 0 ? '#334155' : '#94a3b8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
        >← Prev</button>
        <button onClick={() => { setCurrent(Math.min(cards.length - 1, current + 1)); setFlipped(false) }}
          disabled={current === cards.length - 1}
          style={{
            background: current === cards.length - 1 ? 'rgba(255,255,255,0.04)' : 'linear-gradient(135deg, #f5a623, #f7c948)',
            color: current === cards.length - 1 ? '#334155' : '#0a0f1e',
            border: 'none', padding: '10px 28px', borderRadius: '24px',
            cursor: current === cards.length - 1 ? 'not-allowed' : 'pointer',
            fontSize: '14px', fontWeight: '600', transition: 'all 0.2s',
            boxShadow: current === cards.length - 1 ? 'none' : '0 4px 12px rgba(245,166,35,0.3)'
          }}
        >Next →</button>
      </div>
    </div>
  )
}

export default Flashcard