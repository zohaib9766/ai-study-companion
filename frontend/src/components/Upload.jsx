import { useState } from 'react'
import { useDropzone } from 'react-dropzone'

const MAX_SIZE = 10 * 1024 * 1024

const formatSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const getTimeEstimate = (fileSize) => {
  const mb = fileSize / (1024 * 1024)
  if (mb < 0.5) return 'This should take under 15 seconds'
  if (mb < 1) return 'This should take about 30 seconds'
  if (mb < 3) return 'This may take about 1 minute'
  if (mb < 7) return 'This may take 2-3 minutes'
  return 'Large file — this may take 3-5 minutes'
}

const Upload = ({ onUpload, loading }) => {
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'text/html': ['.html'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
    },
    maxFiles: 1,
    onDrop: (acceptedFiles, rejectedFiles) => {
      setError('')
      setFile(null)
      if (rejectedFiles.length > 0) { setError('Invalid file type. Only PDF, Word, Excel, PowerPoint, or HTML files allowed.'); return }
      const selected = acceptedFiles[0]
      if (!selected) return
      if (selected.size > MAX_SIZE) { setError(`File too large (${formatSize(selected.size)}). Maximum size is 10MB.`); return }
      setFile(selected)
    }
  })

  const handleSubmit = () => {
    if (!file) return
    const formData = new FormData()
    formData.append('file', file)
    formData.append('title', title || file.name)
    onUpload(formData)
  }

  return (
    <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '14px', padding: '24px', backdropFilter: 'blur(10px)' }}>
      <div {...getRootProps()} style={{
        border: `2px dashed ${error ? 'rgba(239,68,68,0.4)' : isDragActive ? 'rgba(245,166,35,0.6)' : 'rgba(255,255,255,0.1)'}`,
        borderRadius: '12px', padding: '40px', textAlign: 'center', cursor: 'pointer',
        background: isDragActive ? 'rgba(245,166,35,0.06)' : error ? 'rgba(239,68,68,0.05)' : 'transparent',
        transition: 'all 0.2s'
      }}>
        <input {...getInputProps()} />
        <div style={{ fontSize: '40px', marginBottom: '12px' }}>📁</div>
        {file ? (
          <p style={{ color: '#f5a623', fontSize: '14px', fontWeight: '500' }}>✓ {file.name}</p>
        ) : (
          <>
            <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '6px' }}>Drag & drop PDF, Word, Excel, PowerPoint, or HTML file here</p>
            <p style={{ color: '#334155', fontSize: '12px' }}>Maximum file size: 10MB</p>
          </>
        )}
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', borderRadius: '8px', padding: '10px 14px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ color: '#f87171', fontSize: '13px' }}>⚠️ {error}</p>
          <button onClick={() => setError('')} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '16px' }}>×</button>
        </div>
      )}

      {file && !error && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '8px', padding: '10px 14px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: '500' }}>{file.name}</p>
              <p style={{ color: '#475569', fontSize: '11px', marginTop: '2px' }}>{formatSize(file.size)}</p>
            </div>
            <button onClick={() => { setFile(null); setError(''); setTitle('') }} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#64748b', padding: '4px 10px', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' }}>Remove</button>
          </div>

          <input type="text" placeholder="Document title (optional)" value={title} onChange={e => setTitle(e.target.value)}
            style={{ width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#fff', padding: '12px', borderRadius: '8px', fontSize: '14px', outline: 'none', marginBottom: '12px' }}
            onFocus={e => e.currentTarget.style.borderColor = 'rgba(245,166,35,0.4)'}
            onBlur={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
          />

          <button onClick={handleSubmit} disabled={loading} style={{
            width: '100%',
            background: loading ? 'rgba(245,166,35,0.4)' : 'linear-gradient(135deg, #f5a623, #f7c948)',
            color: '#0a0f1e', border: 'none', padding: '12px', borderRadius: '8px',
            fontSize: '14px', fontWeight: '700', cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 4px 16px rgba(245,166,35,0.3)'
          }}>
            {loading ? '⟳ Processing...' : 'Upload & Process'}
          </button>

          {loading && (
            <div style={{ marginTop: '10px', background: 'rgba(245,166,35,0.06)', border: '1px solid rgba(245,166,35,0.15)', borderRadius: '8px', padding: '10px 14px', textAlign: 'center' }}>
              <p style={{ color: '#f5a623', fontSize: '13px', fontWeight: '500' }}>⏱ {getTimeEstimate(file.size)}</p>
              <p style={{ color: '#475569', fontSize: '11px', marginTop: '4px' }}>Do not close this tab</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Upload