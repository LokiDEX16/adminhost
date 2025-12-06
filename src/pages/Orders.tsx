import React, { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import {
  Search,
  Filter,
  Eye,
  Download,
  BadgeCheck,
  Clock,
  Truck as TruckIcon,
  CheckCircle
} from 'lucide-react'
import { orderOperations, Order } from '../lib/supabase'
import { OrdersDebugPanel } from '../components/OrdersDebugPanel'

export function Orders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [searchTerm, setSearchTerm] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [fetchError, setFetchError] = useState<any>(null)

  const statusOptions: string[] = ['All', 'Pending', 'In Production', 'Completed', 'Shipped']

  const fetchOrders = async (): Promise<void> => {
    try {
      setLoading(true)
      setFetchError(null)
      console.log('Starting order fetch...')
      
      // Check if orderOperations is available
      if (!orderOperations || typeof orderOperations.getAll !== 'function') {
        throw new Error('Order operations not available')
      }
      
      const result = await orderOperations.getAll()
      console.log('Raw fetch result:', result)
      
      const { data, error } = result
      
      if (error) {
        console.error('Supabase error:', error)
        setFetchError(error)
        throw error
      }
      
      console.log('Fetched data:', data)
      console.log('Data type:', typeof data)
      console.log('Data is array:', Array.isArray(data))
      
      if (data && Array.isArray(data)) {
        console.log('Processing', data.length, 'orders')
        // Sort and validate data
        const validOrders = data.filter(order => {
          console.log('Order validation:', order, 'ID type:', typeof order?.id)
          return order && typeof order.id === 'number'
        })
        console.log('Valid orders:', validOrders.length)
        
        const sortedOrders = validOrders.sort((a: Order, b: Order) => {
          try {
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          } catch (dateError) {
            console.warn('Invalid date in order:', a.id, b.id)
            return 0
          }
        })
        
        setOrders(sortedOrders)
        console.log('Final orders set:', sortedOrders)
      } else {
        console.log('No valid data, setting empty array')
        setOrders([])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      setFetchError(error)
      toast.error('Failed to fetch orders. Check the debug panel for details.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  useEffect(() => {
    // Set up real-time updates (optional - won't break if it fails)
    let subscription: any
    const setupSubscription = async () => {
      try {
        console.log('Setting up order subscription...')
        subscription = orderOperations.subscribe((payload) => {
          console.log('Order change detected:', payload)
          try {
            fetchOrders()
            // Don't show toast for every update to avoid spam
          } catch (fetchError) {
            console.error('Error fetching orders after subscription update:', fetchError)
          }
        })
        console.log('Subscription setup complete')
      } catch (error) {
        console.warn('Real-time updates not available:', error)
        // Don't show error toast - this is optional functionality
      }
    }

    setupSubscription()

    return () => {
      // Clean up subscription
      try {
        if (subscription && typeof subscription.unsubscribe === 'function') {
          subscription.unsubscribe()
          console.log('Subscription cleaned up')
        }
      } catch (cleanupError) {
        console.error('Error cleaning up subscription:', cleanupError)
      }
    }
  }, [])

  const handleStatusUpdate = async (orderId: number, newStatus: string): Promise<void> => {
    try {
      await orderOperations.updateStatus(orderId, newStatus)
      toast.success('Order status updated successfully')
      fetchOrders()
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update order status'
      toast.error(errorMessage)
    }
  }

  const getStatusBadgeClass = (status: string): string => {
    switch (status) {
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'In Production':
        return 'bg-blue-100 text-blue-800'
      case 'Completed':
        return 'bg-green-100 text-green-800'
      case 'Shipped':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string): React.ReactElement => {
    switch (status) {
      case 'Pending':
        return <Clock className="h-4 w-4" />
      case 'In Production':
        return <BadgeCheck className="h-4 w-4" />
      case 'Completed':
        return <CheckCircle className="h-4 w-4" />
      case 'Shipped':
        return <TruckIcon className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const filteredOrders = orders.filter((order: Order) => {
    const matchesSearch = order.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const openOrderModal = (order: Order): void => {
    setSelectedOrder(order)
    setIsModalOpen(true)
  }

  // Fallback render function to prevent crashes
  const renderContent = () => {
    try {
      return (
        <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Orders</h1>
          <p className="text-gray-600">Manage and track customer orders</p>
        </div>
      </div>

      {/* Debug Panel */}
      <OrdersDebugPanel 
        error={fetchError}
        loading={loading}
        ordersCount={orders.length}
        onRefresh={fetchOrders}
      />

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search orders by name, email..."
            value={searchTerm}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchTerm(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 pl-10"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-gray-500" />
          <select
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            {statusOptions.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="table-header-row">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-2 text-sm text-gray-500">Loading orders...</p>
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    {orders.length === 0 ? 'No orders available' : 'No orders match your search criteria'}
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order: Order) => (
                  <tr key={order.id} className="table-row">
                    <td className="table-cell font-medium">#{order.id}</td>
                    <td className="table-cell">{order.full_name || 'N/A'}</td>
                    <td className="table-cell">
                      <div className="max-w-xs truncate" title={order.email || ''}>
                        {order.email || 'N/A'}
                      </div>
                    </td>
                    <td className="table-cell">
                      ${typeof order.total_amount === 'number' ? order.total_amount.toFixed(2) : '0.00'}
                    </td>
                    <td className="table-cell">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(order.status || 'Pending')}`}>
                        {getStatusIcon(order.status || 'Pending')}
                        {order.status || 'Pending'}
                      </span>
                    </td>
                    <td className="table-cell">
                      {order.created_at ? new Date(order.created_at).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="table-cell">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => openOrderModal(order)}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                          <span>View</span>
                        </button>
                        
                        <select
                          value={order.status || 'Pending'}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleStatusUpdate(order.id, e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                          {statusOptions.filter(opt => opt !== 'All').map(status => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {isModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold">Order Details</h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold">Order Information</h3>
                    <p><strong>Order ID:</strong> #{selectedOrder.id}</p>
                    <p><strong>Status:</strong> 
                      <span className={`ml-2 inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(selectedOrder.status)}`}>
                        {getStatusIcon(selectedOrder.status)}
                        {selectedOrder.status}
                      </span>
                    </p>
                    <p><strong>Date:</strong> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                    <p><strong>Total:</strong> ${selectedOrder.total_amount.toFixed(2)}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold">Customer Information</h3>
                    <p><strong>Name:</strong> {selectedOrder.full_name}</p>
                    <p><strong>Email:</strong> {selectedOrder.email}</p>
                    <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold">Shipping Address</h3>
                  <p>{selectedOrder.address}</p>
                </div>

                {selectedOrder.notes && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">Notes</h3>
                    <p className="text-sm text-gray-600">{selectedOrder.notes}</p>
                  </div>
                )}

                {selectedOrder.sample_images && selectedOrder.sample_images.trim() !== '' && (
                  <div className="space-y-2">
                    <h3 className="font-semibold">Sample Images</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {selectedOrder.sample_images.split(',').map((image, index) => {
                        const trimmedImage = image.trim()
                        return trimmedImage ? (
                          <img key={index} src={trimmedImage} alt={`Sample ${index + 1}`} className="h-24 w-24 object-cover rounded" />
                        ) : null
                      })}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-4">
                  <div className="flex space-x-2">
                    <button className="inline-flex items-center space-x-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                      <Download className="h-4 w-4" />
                      <span>Download Invoice</span>
                    </button>
                  </div>
                  
                  <div className="flex space-x-2">
                    <select
                      value={selectedOrder.status}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleStatusUpdate(selectedOrder.id, e.target.value)}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    >
                      {statusOptions.filter(opt => opt !== 'All').map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
      )
    } catch (renderError) {
      console.error('Error rendering Orders component:', renderError)
      return (
        <div className="space-y-6">
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            <strong className="font-bold">Error:</strong>
            <p className="block sm:inline"> Unable to load orders. Please refresh the page.</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            Refresh Page
          </button>
        </div>
      )
    }
  }

  return renderContent()
}
