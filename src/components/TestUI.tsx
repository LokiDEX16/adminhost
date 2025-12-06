import React from 'react'

export function TestUI() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">UI Test Page</h1>
        
        <div className="space-y-6">
          {/* Test basic styling */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Basic Styling Test</h2>
            <p className="text-gray-600">If you can see this text with proper styling, the CSS is working.</p>
          </div>

          {/* Test button styling */}
          <div className="space-x-4">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Primary Button
            </button>
            <button className="px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-md hover:bg-gray-50">
              Secondary Button
            </button>
          </div>

          {/* Test card styling */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900">Card 1</h3>
              <p className="text-gray-600 text-sm">This is a test card</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900">Card 2</h3>
              <p className="text-gray-600 text-sm">This is a test card</p>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
              <h3 className="font-semibold text-gray-900">Card 3</h3>
              <p className="text-gray-600 text-sm">This is a test card</p>
            </div>
          </div>

          {/* Test table styling */}
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">John Doe</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">john@example.com</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Admin</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Jane Smith</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">jane@example.com</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">User</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Test environment variables */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Environment Variables</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <strong className="text-gray-700">VITE_SUPABASE_URL:</strong>
                <p className="text-gray-600 ml-2">{import.meta.env.VITE_SUPABASE_URL || 'Not set'}</p>
              </div>
              <div>
                <strong className="text-gray-700">VITE_SUPABASE_ANON_KEY:</strong>
                <p className="text-gray-600 ml-2">{import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Set (hidden)' : 'Not set'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}