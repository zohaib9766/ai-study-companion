import { Link } from 'react-router-dom'

const Home = () => {
  const features = [
    { icon: '💬', title: 'Smart Chat', desc: 'Ask anything about your document — AI answers only from the content' },
    { icon: '🃏', title: 'Auto Flashcards', desc: 'Key concepts extracted and turned into interactive study cards' },
    { icon: '📝', title: 'AI Quiz Engine', desc: 'MCQ quizzes with scoring, answer review, and weak topic analysis' },
    { icon: '📊', title: 'Progress Tracking', desc: 'Track your improvement over time with quiz history' },
  ]

  return (
    <div style={{ minHeight: '90vh' }}>
      {/* Hero */}
      <div style={{
        position: 'relative', overflow: 'hidden',
        padding: '100px 24px 80px',
        textAlign: 'center',
        background: 'radial-gradient(ellipse at 50% 0%, rgba(245,166,35,0.12) 0%, transparent 70%)',
        borderBottom: '1px solid rgba(255,255,255,0.05)'
      }}>
        {/* Decorative orbs */}
        <div style={{
          position: 'absolute', top: '-100px', left: '50%', transform: 'translateX(-50%)',
          width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(245,166,35,0.08) 0%, transparent 70%)',
          pointerEvents: 'none'
        }} />

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: '8px',
          background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.25)',
          color: '#f5a623', padding: '6px 16px', borderRadius: '20px',
          fontSize: '13px', fontWeight: '600', marginBottom: '28px'
        }}>
          <span style={{ width: '6px', height: '6px', background: '#f5a623', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 8px #f5a623' }} />
          AI-Powered Study Assistant
        </div>

        <h1 style={{
          fontSize: '58px', fontWeight: '800', color: '#ffffff',
          marginBottom: '20px', lineHeight: '1.05', letterSpacing: '-1.5px'
        }}>
          Study Smarter,<br />
          <span style={{
            background: 'linear-gradient(135deg, #f5a623, #f7c948)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            Not Harder
          </span>
        </h1>

        <p style={{ fontSize: '17px', color: '#64748b', maxWidth: '460px', margin: '0 auto 44px', lineHeight: '1.7' }}>
          Upload your documents and let AI generate flashcards, quizzes, and answer your questions instantly.
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" style={{
            background: 'linear-gradient(135deg, #f5a623, #f7c948)',
            color: '#0a0f1e', textDecoration: 'none',
            padding: '14px 34px', borderRadius: '12px', fontSize: '15px', fontWeight: '700',
            boxShadow: '0 8px 24px rgba(245,166,35,0.4)', transition: 'all 0.2s'
          }}>Start for Free →</Link>
          <Link to="/login" style={{
            background: 'rgba(255,255,255,0.05)', color: '#fff', textDecoration: 'none',
            padding: '14px 34px', borderRadius: '12px', fontSize: '15px',
            border: '1px solid rgba(255,255,255,0.1)', fontWeight: '500',
            backdropFilter: 'blur(10px)'
          }}>Login</Link>
        </div>

        <div style={{ display: 'flex', gap: '32px', justifyContent: 'center', marginTop: '52px', flexWrap: 'wrap' }}>
          {['PDF, Word, Excel, PPT', 'AI Flashcards', 'Smart Quizzes', 'RAG-based Chat'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '13px' }}>
              <span style={{ color: '#f5a623', fontWeight: '700' }}>✓</span> {f}
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ padding: '72px 24px', maxWidth: '920px', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', fontSize: '30px', fontWeight: '700', color: '#fff', marginBottom: '8px', letterSpacing: '-0.5px' }}>
          Everything you need to study effectively
        </h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '48px', fontSize: '15px' }}>Upload once, study forever</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {features.map(f => (
            <div key={f.title} style={{
              background: 'rgba(255,255,255,0.03)',
              backdropFilter: 'blur(10px)',
              borderRadius: '16px', padding: '24px',
              border: '1px solid rgba(255,255,255,0.07)',
              transition: 'all 0.2s', cursor: 'default'
            }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(245,166,35,0.06)'; e.currentTarget.style.borderColor = 'rgba(245,166,35,0.2)'; e.currentTarget.style.transform = 'translateY(-3px)' }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)' }}
            >
              <div style={{ fontSize: '28px', marginBottom: '14px' }}>{f.icon}</div>
              <div style={{ fontSize: '15px', fontWeight: '600', color: '#fff', marginBottom: '8px' }}>{f.title}</div>
              <div style={{ fontSize: '13px', color: '#64748b', lineHeight: '1.6' }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Home