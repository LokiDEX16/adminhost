// Startup verification script
console.log('='.repeat(60))
console.log('🚀 Application Starting...')
console.log('='.repeat(60))

// Check environment
console.log('Environment Check:')
console.log('- Node Environment:', import.meta.env.MODE)
console.log('- Supabase URL:', import.meta.env.VITE_SUPABASE_URL ? '✅ Set' : '❌ Missing')
console.log('- Supabase Key:', import.meta.env.VITE_SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing')

// Performance timing
console.log('\nPerformance:')
console.log('- Load time:', performance.now().toFixed(2), 'ms')

console.log('='.repeat(60))
