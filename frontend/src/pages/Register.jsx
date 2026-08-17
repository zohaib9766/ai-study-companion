import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../api/index'

const generateStrongPassword = () => {
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lower = 'abcdefghijklmnopqrstuvwxyz'
  const numbers = '0123456789'
  const symbols = '!@#$%^&*'
  const all = upper + lower + numbers + symbols
  let password = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
  ]
  for (let i = 4; i < 12; i++) {
    password.push(all[Math.floor(Math.random() * all.length)])
  }
  return password.sort(() => Math.random() - 0.5).join('')
}

const getStrength = (password) => {
  let score = 0
  if (password.length >= 8) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++
  if (password.length >= 12) score++
  return score
}

const Register = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSuggestion, setShowSuggestion] = useState(false)
  const [suggestedPassword, setSuggestedPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const strength = getStrength(form.password)
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong']
  const strengthColors = ['', '#ef4444', '#f97316', '#eab308', '#4ade80', '#f5a623']

  const handlePasswordFocus = () => {
    const suggested = generateStrongPassword()
    setSuggestedPassword(suggested)
    setShowSuggestion(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = await register(form)
      localStorage.setItem('token', res.data.token)
      localStorage.setItem('user', JSON.stringify(res.data.user))
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    color: '#fff', padding: '12px 14px',
    borderRadius: '10px', fontSize: '14px', outline: 'none',
    transition: 'border 0.2s'
  }

  return (
    <div style={{ minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '52px', height: '52px',
            background: 'linear-gradient(135deg, #f5a623, #f7c948)',
            borderRadius: '14px', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '24px', margin: '0 auto 16px',
            boxShadow: '0 8px 24px rgba(245,166,35,0.35)'
          }}>📚</div>
          <h2 style={{ fontSize: '26px', fontWeight: '700', color: '#fff', marginBottom: '6px', letterSpacing: '-0.5px' }}>Create account</h2>
          <p style={{ color: '#64748b', fontSize: '14px' }}>Start studying smarter today</p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(20px)',
          borderRadius: '20px', padding: '32px',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 24px 48px rgba(0,0,0,0.4)'
        }}>
          {error && (
            <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', padding: '12px 14px', borderRadius: '10px', marginBottom: '20px', fontSize: '14px' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off">

            {/* Name + Email */}
            {['name', 'email'].map(field => (
              <div key={field} style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#94a3b8', textTransform: 'capitalize' }}>{field}</label>
                <input
                  type="text"
                  name={`reg-${field}-field`}
                  autoComplete="off"
                  value={form[field]}
                  onChange={e => setForm({ ...form, [field]: e.target.value })}
                  required
                  placeholder={field === 'name' ? 'Your full name' : 'you@example.com'}
                  style={inputStyle}
                  onFocus={e => e.currentTarget.style.borderColor = 'rgba(245,166,35,0.5)'}
                  onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
              </div>
            ))}

            {/* Password */}
            <div style={{ marginBottom: '8px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: '600', color: '#94a3b8' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="reg-new-password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={e => { setForm({ ...form, password: e.target.value }); setShowSuggestion(false) }}
                  onFocus={handlePasswordFocus}
                  required
                  placeholder="Enter or use suggested password"
                  style={{ ...inputStyle, paddingRight: '44px' }}
                  onFocus2={e => e.currentTarget.style.borderColor = 'rgba(245,166,35,0.5)'}
                  onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{
                  position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '16px'
                }}>{showPassword ? '🙈' : '👁️'}</button>
              </div>

              {/* Password Suggestion */}
              {showSuggestion && (
                <div style={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', marginTop: '6px', overflow: 'hidden', backdropFilter: 'blur(10px)' }}>
                  <div
                    onClick={() => { setForm({ ...form, password: suggestedPassword }); setShowSuggestion(false); setShowPassword(true) }}
                    style={{ padding: '12px 14px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(245,166,35,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div>
                      <p style={{ fontSize: '12px', color: '#f5a623', marginBottom: '3px', fontWeight: '600' }}>⚡ Use Strong Password</p>
                      <p style={{ fontSize: '13px', color: '#94a3b8', fontFamily: 'monospace', letterSpacing: '1px' }}>{suggestedPassword}</p>
                    </div>
                    <span style={{ fontSize: '11px', background: 'rgba(245,166,35,0.1)', color: '#f5a623', border: '1px solid rgba(245,166,35,0.25)', padding: '2px 8px', borderRadius: '4px', flexShrink: 0, marginLeft: '8px' }}>Recommended</span>
                  </div>
                  <div
                    onClick={() => setShowSuggestion(false)}
                    style={{ padding: '10px 14px', cursor: 'pointer', fontSize: '13px', color: '#64748b', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >✏️ Use my own password</div>
                </div>
              )}

              {/* Strength Meter */}
              {form.password.length > 0 && (
                <div style={{ marginTop: '10px' }}>
                  <div style={{ display: 'flex', gap: '4px', marginBottom: '4px' }}>
                    {[1, 2, 3, 4, 5].map(i => (
                      <div key={i} style={{
                        flex: 1, height: '3px', borderRadius: '2px',
                        background: i <= strength ? strengthColors[strength] : 'rgba(255,255,255,0.08)',
                        transition: 'background 0.3s',
                        boxShadow: i <= strength ? `0 0 6px ${strengthColors[strength]}` : 'none'
                      }} />
                    ))}
                  </div>
                  <p style={{ fontSize: '11px', color: strengthColors[strength], fontWeight: '600' }}>
                    {strengthLabels[strength]}
                  </p>
                </div>
              )}
            </div>

            <button type="submit" disabled={loading} style={{
              width: '100%',
              background: loading ? 'rgba(245,166,35,0.4)' : 'linear-gradient(135deg, #f5a623, #f7c948)',
              color: '#0a0f1e', border: 'none', padding: '13px',
              borderRadius: '10px', fontSize: '15px', fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer', marginTop: '20px',
              boxShadow: loading ? 'none' : '0 4px 16px rgba(245,166,35,0.35)',
              transition: 'all 0.2s'
            }}>
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', color: '#64748b', fontSize: '14px' }}>
          Have account? <Link to="/login" style={{ color: '#f5a623', fontWeight: '600', textDecoration: 'none' }}>Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register