import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { getDocuments, uploadDocument, deleteDocument } from '../api/index'
import Upload from '../components/Upload'

const glassCard = {
  background: 'rgba(255,255,255,0.03)',
  backdropFilter: 'blur(10px)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: '16px',
}

const Dashboard = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showUpload, setShowUpload] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: () => getDocuments().then(r => r.data)
  })

  useEffect(() => {
    if (data) localStorage.setItem('documents', JSON.stringify(data))
  }, [data])

  const deleteMutation = useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => queryClient.invalidateQueries(['documents'])
  })

  const uploadMutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: () => {
      queryClient.invalidateQueries(['documents'])
      setShowUpload(false)
    }
  })

  const getStatusBadge = (status) => {
    const styles = {
      ready: { background: 'rgba(34,197,94,0.1)', color: '#4ade80', border: '1px solid rgba(34,197,94,0.2)' },
      processing: { background: 'rgba(245,166,35,0.1)', color: '#f5a623', border: '1px solid rgba(245,166,35,0.2)' },
      failed: { background: 'rgba(239,68,68,0.1)', color: '#f87171', border: '1px solid rgba(239,68,68,0.2)' },
    }
    const labels = { ready: '✓ Ready', processing: '⟳ Processing', failed: '✕ Failed' }
    const s = styles[status] || styles.processing
    return <span style={{ ...s, padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '600' }}>{labels[status] || status}</span>
  }

  const getFileIcon = (fileName) => {
    const ext = fileName?.split('.').pop()?.toLowerCase()
    const icons = { pdf: '📄', docx: '📝', doc: '📝', xlsx: '📊', xls: '📊', pptx: '📑', ppt: '📑', html: '🌐' }
    return icons[ext] || '📄'
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '40px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: '700', color: '#fff', marginBottom: '4px', letterSpacing: '-0.5px' }}>My Documents</h1>
          <p style={{ color: '#64748b', fontSize: '14px' }}>Upload and study your documents with AI</p>
        </div>
        <button onClick={() => setShowUpload(!showUpload)} style={{
          background: 'linear-gradient(135deg, #f5a623, #f7c948)',
          color: '#0a0f1e', border: 'none',
          padding: '11px 22px', borderRadius: '10px', cursor: 'pointer',
          fontSize: '14px', fontWeight: '700',
          boxShadow: '0 4px 16px rgba(245,166,35,0.35)'
        }}>+ Upload Document</button>
      </div>

      {showUpload && (
        <div style={{ marginBottom: '28px' }}>
          <Upload onUpload={(formData) => uploadMutation.mutate(formData)} loading={uploadMutation.isPending} />
        </div>
      )}

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '80px', color: '#64748b' }}>Loading documents...</div>
      ) : data?.length === 0 ? (
        <div style={{ ...glassCard, textAlign: 'center', padding: '64px', border: '2px dashed rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>📂</div>
          <p style={{ fontSize: '16px', fontWeight: '600', color: '#fff', marginBottom: '8px' }}>No documents yet</p>
          <p style={{ fontSize: '14px', color: '#64748b' }}>Upload your first document to get started</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '10px' }}>
          {data?.map(doc => (
            <div key={doc._id} style={{
              ...glassCard,
              padding: '18px 22px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              transition: 'all 0.2s'
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(245,166,35,0.2)'; e.currentTarget.style.background = 'rgba(245,166,35,0.04)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, marginRight: '16px' }}>
                <div style={{
                  width: '42px', height: '42px',
                  background: 'rgba(245,166,35,0.1)', border: '1px solid rgba(245,166,35,0.2)',
                  borderRadius: '10px', display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontSize: '20px', flexShrink: 0
                }}>{getFileIcon(doc.fileName)}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: '600', color: '#fff' }}>{doc.title}</h3>
                    {getStatusBadge(doc.status)}
                  </div>
                  <p style={{ color: '#475569', fontSize: '12px' }}>
                    {doc.fileName} {doc.totalChunks ? `· ${doc.totalChunks} chunks` : ''}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  onClick={() => navigate(`/study/${doc._id}`)}
                  disabled={doc.status !== 'ready'}
                  style={{
                    background: doc.status === 'ready' ? 'linear-gradient(135deg, #f5a623, #f7c948)' : 'rgba(255,255,255,0.05)',
                    color: doc.status === 'ready' ? '#0a0f1e' : '#475569',
                    border: 'none', padding: '9px 20px', borderRadius: '20px',
                    cursor: doc.status === 'ready' ? 'pointer' : 'not-allowed',
                    fontSize: '13px', fontWeight: '700', transition: 'all 0.2s',
                    boxShadow: doc.status === 'ready' ? '0 4px 12px rgba(245,166,35,0.3)' : 'none'
                  }}
                >Open →</button>
                <button
                  onClick={() => deleteMutation.mutate(doc._id)}
                  style={{
                    background: 'transparent', color: '#ef4444',
                    border: '1px solid rgba(239,68,68,0.2)',
                    padding: '9px 20px', borderRadius: '20px',
                    cursor: 'pointer', fontSize: '13px', fontWeight: '600', transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(239,68,68,0.2)' }}
                >Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard