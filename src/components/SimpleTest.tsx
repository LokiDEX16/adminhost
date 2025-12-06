import React from 'react'

export function SimpleTest() {
  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#ffffff',
      padding: '20px',
      fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto',
        backgroundColor: '#f9fafb',
        border: '1px solid #e5e7eb',
        borderRadius: '8px',
        padding: '24px'
      }}>
        <h1 style={{
          fontSize: '24px',
          fontWeight: 'bold',
          color: '#111827',
          marginBottom: '16px'
        }}>
          UI Test - Success! ✅
        </h1>
        
        <div style={{ marginBottom: '16px' }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Basic Styling Test
          </h2>
          <p style={{
            color: '#4b5563',
            lineHeight: '1.6'
          }}>
            If you can see this text with proper styling, the CSS is working correctly.
          </p>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Button Test
          </h2>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button style={{
              padding: '8px 16px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '500'
            }}>
              Primary Button
            </button>
            <button style={{
              padding: '8px 16px',
              backgroundColor: '#ffffff',
              color: '#374151',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: '500'
            }}>
              Secondary Button
            </button>
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Card Test
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px'
          }}>
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '16px',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '4px'
              }}>
                Card 1
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#6b7280'
              }}>
                This is a test card
              </p>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '16px',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '4px'
              }}>
                Card 2
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#6b7280'
              }}>
                This is a test card
              </p>
            </div>
            <div style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '16px',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
            }}>
              <h3 style={{
                fontSize: '16px',
                fontWeight: '600',
                color: '#111827',
                marginBottom: '4px'
              }}>
                Card 3
              </h3>
              <p style={{
                fontSize: '14px',
                color: '#6b7280'
              }}>
                This is a test card
              </p>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Environment Variables
          </h2>
          <div style={{
            backgroundColor: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            padding: '12px',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px'
          }}>
            <div>
              <strong style={{ color: '#374151' }}>VITE_SUPABASE_URL:</strong>
              <p style={{ color: '#6b7280', marginLeft: '8px' }}>
                {import.meta.env.VITE_SUPABASE_URL || 'Not set'}
              </p>
            </div>
            <div>
              <strong style={{ color: '#374151' }}>VITE_SUPABASE_ANON_KEY:</strong>
              <p style={{ color: '#6b7280', marginLeft: '8px' }}>
                {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Set (hidden)' : 'Not set'}
              </p>
            </div>
          </div>
        </div>

        <div style={{
          marginTop: '24px',
          padding: '12px',
          backgroundColor: '#dcfce7',
          border: '1px solid #bbf7d0',
          borderRadius: '8px'
        }}>
          <p style={{
            color: '#166534',
            fontWeight: '500',
            margin: 0
          }}>
            🎉 UI Test Complete! If you can see all the elements above with proper styling, the UI is working correctly.
          </p>
        </div>
      </div>
    </div>
  )
}