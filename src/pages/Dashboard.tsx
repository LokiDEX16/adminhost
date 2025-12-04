import { useEffect, useState } from 'react'
import {
  DollarSign,
  Package,
  Truck,
  AlertTriangle
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { orderOperations, productOperations } from '../lib/supabase'

export function Dashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    lowStockProducts: 0
  })
  
  const [monthlyRevenue, setMonthlyRevenue] = useState<{ month: string; revenue: number }[]>([])
  const [orderStatusData, setOrderStatusData] = useState<{ name: string; value: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // Fetch orders
      const ordersResponse = await orderOperations.getAll()
      const orders = ordersResponse.data
      
      // Fetch products
      const productsResponse = await productOperations.getAll()
      const products = productsResponse.data
      
      if (orders && products) {
        // Calculate stats
        const totalOrders = orders.length
        const totalRevenue = orders.reduce((sum, order) => sum + order.total_amount, 0)
        const pendingOrders = orders.filter(order => order.status === 'Pending').length
        const lowStockProducts = products.filter(product => product.stock < 10).length

        setStats({
          totalOrders,
          totalRevenue,
          pendingOrders,
          lowStockProducts
        })

        // Calculate monthly revenue
        const monthlyData = Array.from({ length: 12 }, (_, i) => {
          const month = i + 1
          const revenue = orders
            .filter(order => new Date(order.created_at).getMonth() === i)
            .reduce((sum, order) => sum + order.total_amount, 0)
          return { month: `Month ${month}`, revenue: Math.round(revenue * 100) / 100 }
        })
        setMonthlyRevenue(monthlyData)

        // Calculate order status distribution
        const statusCounts = orders.reduce((acc, order) => {
          acc[order.status] = (acc[order.status] || 0) + 1
          return acc
        }, {})

        const statusData = Object.entries(statusCounts).map(([status, value]) => ({
          name: status,
          value: value as number
        }))
        setOrderStatusData(statusData)
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statsCards = [
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: Package,
      color: 'text-blue-600'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: DollarSign,
      color: 'text-green-600'
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders,
      icon: Truck,
      color: 'text-yellow-600'
    },
    {
      title: 'Low Stock Products',
      value: stats.lowStockProducts,
      icon: AlertTriangle,
      color: 'text-red-600'
    }
  ]

  const statusColors = {
    'Pending': '#f59e0b',
    'In Production': '#3b82f6',
    'Completed': '#10b981',
    'Shipped': '#8b5cf6'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your store.</p>
        </div>
        <div className="hidden md:flex items-center space-x-2">
          <Badge variant="outline">Last updated: {new Date().toLocaleString()}</Badge>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
            <CardDescription>Revenue generated over the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Order Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status Distribution</CardTitle>
            <CardDescription>Breakdown of orders by status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={orderStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${Math.round((percent || 0) * 100)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {orderStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={statusColors[entry.name as keyof typeof statusColors] || '#8884d8'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Access the main features of your admin panel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-lg transition-colors">
              View Products
            </button>
            <button className="bg-gray-600 hover:bg-gray-700 text-white py-3 px-4 rounded-lg transition-colors">
              Manage Orders
            </button>
            <button className="border border-gray-300 hover:bg-gray-50 py-3 px-4 rounded-lg transition-colors">
              View Analytics
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}