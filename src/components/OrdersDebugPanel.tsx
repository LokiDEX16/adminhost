import { AlertTriangle, Database, Shield, RefreshCw } from 'lucide-react'

interface OrdersDebugPanelProps {
  error?: any
  loading: boolean
  ordersCount: number
  onRefresh: () => void
}

export function OrdersDebugPanel({ error, loading, ordersCount, onRefresh }: OrdersDebugPanelProps) {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
  const hasSupabaseKey = !!import.meta.env.VITE_SUPABASE_ANON_KEY

  if (loading) {
    return null
  }

  // Show success state if orders are loaded
  if (!error && ordersCount > 0) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
        <div className="flex items-start">
          <Database className="h-5 w-5 text-green-600 mr-3 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-green-800">
              ✅ Orders Loaded Successfully
            </h3>
            <p className="text-sm text-green-700 mt-1">
              {ordersCount} order{ordersCount !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Show warning if no orders but no error
  if (!error && ordersCount === 0) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
        <div className="flex items-start">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-yellow-800">
              No Orders Found
            </h3>
            <p className="text-sm text-yellow-700 mt-1">
              This could mean:
            </p>
            <ul className="text-sm text-yellow-700 mt-2 space-y-1 list-disc list-inside">
              <li>The orders table is empty</li>
              <li>Row Level Security (RLS) policies are blocking access</li>
              <li>You need to be authenticated</li>
            </ul>
            <div className="mt-3">
              <button
                onClick={onRefresh}
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded-md transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-1.5" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    const isRLSError = error.message?.includes('policy') || 
                       error.message?.includes('permission') ||
                       error.code === 'PGRST301' ||
                       error.code === '42501'

    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-red-600 mr-3 mt-0.5" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-red-800">
              ⚠️ Error Loading Orders
            </h3>
            
            {isRLSError ? (
              <>
                <p className="text-sm text-red-700 mt-1">
                  <strong>Row Level Security (RLS) Issue Detected</strong>
                </p>
                <p className="text-sm text-red-700 mt-2">
                  The orders table has RLS enabled but you don't have the proper policies configured.
                </p>
                <div className="mt-3 bg-red-100 rounded p-3">
                  <p className="text-xs font-medium text-red-800 mb-2">Quick Fix:</p>
                  <ol className="text-xs text-red-700 space-y-1 list-decimal list-inside">
                    <li>Open Supabase Dashboard → SQL Editor</li>
                    <li>Run the script from <code className="bg-red-200 px-1 rounded">SUPABASE_RLS_FIX.sql</code></li>
                    <li>Refresh this page</li>
                  </ol>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-red-700 mt-1">
                  {error.message || 'Unknown error occurred'}
                </p>
                {error.details && (
                  <p className="text-xs text-red-600 mt-1">
                    Details: {error.details}
                  </p>
                )}
                {error.hint && (
                  <p className="text-xs text-red-600 mt-1">
                    Hint: {error.hint}
                  </p>
                )}
              </>
            )}

            <div className="mt-3 pt-3 border-t border-red-200">
              <p className="text-xs font-medium text-red-800 mb-1">Connection Status:</p>
              <div className="text-xs text-red-700 space-y-1">
                <div>Supabase URL: {supabaseUrl ? '✅ Set' : '❌ Missing'}</div>
                <div>Anon Key: {hasSupabaseKey ? '✅ Set' : '❌ Missing'}</div>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <button
                onClick={onRefresh}
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-md transition-colors"
              >
                <RefreshCw className="h-4 w-4 mr-1.5" />
                Try Again
              </button>
              <a
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-red-700 bg-white border border-red-300 hover:bg-red-50 rounded-md transition-colors"
              >
                Open Supabase
              </a>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}
