import { useState, useEffect, useRef } from 'react'
import {
  chatWithDocument, getDocumentHistories,
  getConversation, deleteConversation
} from '../api/index'

const glass = {
  background: 'rgba(255,255,255,0.03)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: '12px',
}

const Chat = ({ documentId }) => {
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [loading, setLoading] = useState(false)
  const [docHistories, setDocHistories] = useState([])
  const [showSidebar, setShowSidebar] = useState(true)
  const [currentConversationId, setCurrentConversationId] = useState(null)
  const [loadingHistory, setLoadingHistory] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => {
    loadDocHistories()
    setMessages([])
    setCurrentConversationId(null)
    setLoadingHistory(false)
  }, [documentId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadDocHistories = async () => {
    try {
      const res = await getDocumentHistories(documentId)
      setDocHistories(res.data.histories || [])
    } catch (e) { console.error(e) }
  }

  const loadConversation = async (conversationId) => {
    setLoadingHistory(true)
    try {
      const res = await getConversation(conversationId)
      setMessages(res.data.messages || [])
      setCurrentConversationId(conversationId)
    } catch (e) { console.error(e) }
    finally { setLoadingHistory(false) }
  }

  const startNewChat = () => {
    setMessages([])
    setCurrentConversationId(null)
  }

  const handleDeleteConversation = async (e, convId) => {
    e.stopPropagation()
    try {
      await deleteConversation(convId)
      if (currentConversationId === convId) {
        setMessages([])
        setCurrentConversationId(null)
      }
      loadDocHistories()
    } catch (e) { console.error(e) }
  }

  const handleSend = async () => {
    if (!question.trim() || loading) return
    const time = new Date().toLocaleTimeString()
    setMessages(prev => [...prev, { role: 'user', content: question, time }])
    setQuestion('')
    setLoading(true)
    try {
      const res = await chatWithDocument(documentId, question, currentConversationId)
      setMessages(prev => [...prev, { role: 'ai', content: res.data.answer, time }])
      setCurrentConversationId(res.data.conversationId)
      loadDocHistories()
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: 'Error getting answer.', time: '' }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', gap: '14px', height: '600px' }}>

      {/* Sidebar */}
      {showSidebar && (
        <div style={{
          width: '220px', flexShrink: 0,
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: '14px', overflow: 'hidden',
          display: 'flex', flexDirection: 'column'
        }}>
          <div style={{ padding: '12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <button onClick={startNewChat} style={{
              width: '100%',
              background: 'rgba(245,166,35,0.1)',
              border: '1px solid rgba(245,166,35,0.25)',
              color: '#f5a623', padding: '8px', borderRadius: '8px',
              cursor: 'pointer', fontSize: '13px', fontWeight: '600',
              transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(245,166,35,0.18)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(245,166,35,0.1)' }}
            >+ New Chat</button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
            {docHistories.length === 0 ? (
              <p style={{ fontSize: '12px', color: '#475569', textAlign: 'center', marginTop: '24px', lineHeight: '1.6' }}>
                No conversations yet.<br />Start chatting!
              </p>
            ) : (
              <>
                <p style={{ fontSize: '10px', color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '4px 8px 8px', fontWeight: '600' }}>
                  Conversations ({docHistories.length})
                </p>
                {docHistories.map((h, i) => (
                  <div key={i} onClick={() => loadConversation(h._id)} style={{
                    padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
                    background: currentConversationId === h._id ? 'rgba(245,166,35,0.1)' : 'transparent',
                    border: currentConversationId === h._id ? '1px solid rgba(245,166,35,0.25)' : '1px solid transparent',
                    marginBottom: '2px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    transition: 'all 0.15s'
                  }}
                    onMouseEnter={e => { if (currentConversationId !== h._id) e.currentTarget.style.background = 'rgba(255,255,255,0.04)' }}
                    onMouseLeave={e => { if (currentConversationId !== h._id) e.currentTarget.style.background = 'transparent' }}
                  >
                    <div style={{ flex: 1, overflow: 'hidden' }}>
                      <p style={{ fontSize: '12px', color: currentConversationId === h._id ? '#f5a623' : '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        💬 {h.title || 'Conversation'}
                      </p>
                      <p style={{ fontSize: '10px', color: '#475569', marginTop: '2px' }}>{h.messages?.length || 0} messages</p>
                    </div>
                    <button onClick={(e) => handleDeleteConversation(e, h._id)} style={{
                      background: 'none', border: 'none', color: '#334155',
                      cursor: 'pointer', fontSize: '14px', padding: '2px 4px', flexShrink: 0
                    }}
                      onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                      onMouseLeave={e => e.currentTarget.style.color = '#334155'}
                    >×</button>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {/* Main Chat */}
      <div style={{
        flex: 1,
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '14px', overflow: 'hidden',
        display: 'flex', flexDirection: 'column'
      }}>

        {/* Header */}
        <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button onClick={() => setShowSidebar(!showSidebar)} style={{
            background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            color: '#64748b', padding: '5px 10px', borderRadius: '6px',
            cursor: 'pointer', fontSize: '14px', transition: 'all 0.2s'
          }}
            onMouseEnter={e => e.currentTarget.style.color = '#fff'}
            onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
          >☰</button>
          <span style={{ fontSize: '13px', color: '#475569' }}>
            {currentConversationId ? `${Math.floor(messages.length / 2)} Q&As saved` : 'New conversation'}
          </span>
        </div>

        {/* Messages */}
        <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {loadingHistory ? (
            <p style={{ color: '#475569', textAlign: 'center', marginTop: '60px' }}>Loading...</p>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', marginTop: '80px' }}>
              <div style={{ fontSize: '40px', marginBottom: '14px' }}>💬</div>
              <p style={{ color: '#475569', fontSize: '14px' }}>Ask anything about your document</p>
              <p style={{ color: '#334155', fontSize: '12px', marginTop: '6px' }}>Each conversation is saved separately</p>
            </div>
          ) : messages.map((msg, i) => (
            <div key={i} style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div style={{ fontSize: '10px', color: '#334155', marginBottom: '4px', padding: '0 4px' }}>
                {msg.role === 'user' ? 'You' : 'StudyAI'} {msg.time && `· ${msg.time}`}
              </div>
              <div style={{
                background: msg.role === 'user'
                  ? 'linear-gradient(135deg, #f5a623, #f7c948)'
                  : 'rgba(255,255,255,0.04)',
                border: msg.role === 'ai' ? '1px solid rgba(255,255,255,0.08)' : 'none',
                color: msg.role === 'user' ? '#0a0f1e' : '#e2e8f0',
                padding: '12px 16px',
                borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                maxWidth: '75%', fontSize: '14px', lineHeight: '1.7',
                boxShadow: msg.role === 'user' ? '0 4px 12px rgba(245,166,35,0.25)' : 'none'
              }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: 'flex' }}>
              <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', padding: '12px 16px', borderRadius: '16px 16px 16px 4px', fontSize: '14px', color: '#475569' }}>
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '14px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', gap: '10px', background: 'rgba(0,0,0,0.2)' }}>
          <input
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Ask a question about your document..."
            style={{
              flex: 1, background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)', color: '#fff',
              padding: '11px 16px', borderRadius: '24px', fontSize: '14px', outline: 'none',
              transition: 'border 0.2s'
            }}
            onFocus={e => e.currentTarget.style.borderColor = 'rgba(245,166,35,0.4)'}
            onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
          />
          <button onClick={handleSend} disabled={loading || !question.trim()} style={{
            background: question.trim() ? 'linear-gradient(135deg, #f5a623, #f7c948)' : 'rgba(255,255,255,0.06)',
            color: question.trim() ? '#0a0f1e' : '#475569',
            border: 'none', width: '44px', height: '44px',
            borderRadius: '50%', cursor: question.trim() ? 'pointer' : 'not-allowed',
            fontSize: '18px', flexShrink: 0, transition: 'all 0.2s',
            boxShadow: question.trim() ? '0 4px 12px rgba(245,166,35,0.3)' : 'none'
          }}>↑</button>
        </div>
      </div>
    </div>
  )
}

export default Chat