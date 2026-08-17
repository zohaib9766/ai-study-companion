import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Chat from '../components/Chat'
import Flashcard from '../components/Flashcard'
import Quiz from '../components/Quiz'

const Study = () => {
  const { documentId } = useParams()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('chat')
  const [docTitle, setDocTitle] = useState('')

  useEffect(() => {
    const docs = JSON.parse(localStorage.getItem('documents') || '[]')
    const doc = docs.find(d => d._id === documentId)
    if (doc) setDocTitle(doc.title)
  }, [documentId])

  const tabs = [
    { id: 'chat', label: '💬 Chat' },
    { id: 'flashcards', label: '🃏 Flashcards' },
    { id: 'quiz', label: '📝 Quiz' },
  ]

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
        <button onClick={() => navigate('/dashboard')} style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          color: '#64748b', padding: '8px 16px', borderRadius: '10px',
          cursor: 'pointer', fontSize: '13px', fontWeight: '500', transition: 'all 0.2s'
        }}
          onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}
          onMouseLeave={e => { e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
        >← Back</button>
        <div>
          <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', letterSpacing: '-0.3px' }}>{docTitle || 'Document'}</h1>
          <p style={{ fontSize: '12px', color: '#475569', marginTop: '2px' }}>AI-powered study session</p>
        </div>
      </div>

      <div style={{
        display: 'flex', gap: '4px', marginBottom: '24px',
        background: 'rgba(255,255,255,0.03)', padding: '5px', borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.06)', width: 'fit-content'
      }}>
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
            background: activeTab === tab.id ? 'linear-gradient(135deg, #f5a623, #f7c948)' : 'transparent',
            color: activeTab === tab.id ? '#0a0f1e' : '#64748b',
            border: 'none', padding: '9px 20px', borderRadius: '8px',
            cursor: 'pointer', fontSize: '13px',
            fontWeight: activeTab === tab.id ? '700' : '500',
            transition: 'all 0.2s',
            boxShadow: activeTab === tab.id ? '0 2px 8px rgba(245,166,35,0.3)' : 'none'
          }}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'chat' && <Chat documentId={documentId} />}
      {activeTab === 'flashcards' && <Flashcard documentId={documentId} />}
      {activeTab === 'quiz' && <Quiz documentId={documentId} />}
    </div>
  )
}

export default Study