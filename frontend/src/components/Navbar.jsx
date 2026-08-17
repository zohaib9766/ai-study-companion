import { Link, useNavigate } from 'react-router-dom'

const Navbar = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <nav style={{
      background: 'rgba(10,15,30,0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      padding: '0 32px',
      height: '64px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          width: '34px', height: '34px',
          background: 'linear-gradient(135deg, #f5a623, #f7c948)',
          borderRadius: '8px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '16px',
          boxShadow: '0 0 16px rgba(245,166,35,0.4)'
        }}>📚</div>
        <span style={{ color: '#ffffff', fontSize: '18px', fontWeight: '700', letterSpacing: '-0.3px' }}>
          Study<span style={{ color: '#f5a623' }}>AI</span>
        </span>
      </Link>

      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        {token ? (
          <>
            <span style={{ color: '#64748b', fontSize: '14px' }}>Hi, {user.name}</span>
            <Link to="/dashboard" style={{
              color: '#94a3b8', textDecoration: 'none', fontSize: '14px',
              fontWeight: '500', padding: '6px 14px', borderRadius: '8px',
              border: '1px solid transparent', transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'transparent' }}
            >Dashboard</Link>
            <button onClick={logout} style={{
              background: 'rgba(255,255,255,0.06)', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.08)',
              padding: '7px 16px', borderRadius: '8px', cursor: 'pointer',
              fontSize: '14px', fontWeight: '500', transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)' }}
              onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)' }}
            >Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ color: '#94a3b8', textDecoration: 'none', fontSize: '14px', fontWeight: '500' }}>Login</Link>
            <Link to="/register" style={{
              background: 'linear-gradient(135deg, #f5a623, #f7c948)',
              color: '#0a0f1e', textDecoration: 'none',
              padding: '8px 18px', borderRadius: '8px', fontSize: '14px', fontWeight: '700',
              boxShadow: '0 4px 16px rgba(245,166,35,0.35)'
            }}>Get Started</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar