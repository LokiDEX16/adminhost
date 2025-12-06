import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Simple test to verify React can render
const TestComponent = () => {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f0f9ff',
      fontFamily: 'system-ui'
    }}>
      <div style={{
        padding: '40px',
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        textAlign: 'center'
      }}>
        <h1 style={{ color: '#1e40af', marginBottom: '16px' }}>
          ✅ React is Working!
        </h1>
        <p style={{ color: '#64748b' }}>
          If you can see this, React is rendering correctly.
        </p>
        <p style={{ color: '#64748b', marginTop: '12px' }}>
          Time: {new Date().toLocaleTimeString()}
        </p>
        <button
          onClick={() => window.location.href = '/'}
          style={{
            marginTop: '20px',
            padding: '10px 20px',
            backgroundColor: '#2563eb',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500'
          }}
        >
          Go to App
        </button>
      </div>
    </div>
  )
}

const rootElement = document.getElementById('root')
if (rootElement) {
  const root = createRoot(rootElement)
  root.render(
    <StrictMode>
      <TestComponent />
    </StrictMode>
  )
} else {
  console.error('Root element not found!')
}
