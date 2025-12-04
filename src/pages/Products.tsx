import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Image as ImageIcon,
  Upload
} from 'lucide-react'
import { productOperations, Product, storageOperations } from '../lib/supabase'

interface ProductFormData {
  name: string
  price: number
  description: string
  stock: number
  is_available: boolean
  category_id: number | null
  material: string | null
  customizable: boolean
  image_url: string | null
  image_file: File | null
}

export function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<ProductFormData>()

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    // Set up real-time updates
    const subscription = productOperations.subscribe(() => {
      fetchProducts()
      toast.success('Product data updated')
    })

    return () => {
      // Clean up subscription
      subscription.unsubscribe()
    }
  }, [])

  const fetchProducts = async () => {
    try {
      const { data } = await productOperations.getAll()
      if (data) {
        setProducts(data)
      }
    } catch (error) {
      toast.error('Failed to fetch products')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: ProductFormData) => {
    try {
      let imageUrl = data.image_url
      
      // Handle image upload if a new image is selected
      if (data.image_file && editingProduct) {
        const uploadResult = await storageOperations.uploadProductImage(data.image_file, editingProduct.id)
        if (uploadResult.success && uploadResult.data) {
          imageUrl = uploadResult.data.publicUrl
        } else {
          toast.error('Failed to upload image: ' + uploadResult.error)
          return
        }
      } else if (data.image_file && !editingProduct) {
        // For new products, we need to create first, then upload image
        const { image_file, ...productData } = data
        const createResult = await productOperations.create({
          ...productData,
          image_url: null
        })
        if (createResult.error) {
          throw createResult.error
        }
        
        // Upload image for new product
        const newProduct = createResult.data
        if (image_file) {
          const uploadResult = await storageOperations.uploadProductImage(image_file, newProduct.id)
          if (uploadResult.success && uploadResult.data) {
            // Update product with image URL
            await productOperations.update(newProduct.id, { image_url: uploadResult.data.publicUrl })
          } else {
            toast.error('Image upload failed, but product was created')
          }
        }
        
        toast.success('Product created successfully')
        setIsModalOpen(false)
        reset()
        fetchProducts()
        return
      }
      
      if (editingProduct) {
        const { image_file, ...productData } = data
        await productOperations.update(editingProduct.id, {
          ...productData,
          image_url: imageUrl
        })
        toast.success('Product updated successfully')
      } else {
        const { image_file, ...productData } = data
        await productOperations.create({
          ...productData,
          image_url: imageUrl
        })
        toast.success('Product created successfully')
      }
      
      setIsModalOpen(false)
      setEditingProduct(null)
      reset()
      fetchProducts()
    } catch (error: any) {
      toast.error(error.message || 'Failed to save product')
    }
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setValue('name', product.name)
    setValue('price', product.price)
    setValue('description', product.description)
    setValue('stock', product.stock)
    setValue('is_available', product.is_available)
    setValue('category_id', product.category_id)
    setValue('material', product.material)
    setValue('customizable', product.customizable)
    setValue('image_url', product.image_url)
    setValue('image_file', null)
    setIsModalOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await productOperations.delete(id)
        toast.success('Product deleted successfully')
        fetchProducts()
      } catch (error: any) {
        toast.error(error.message || 'Failed to delete product')
      }
    }
  }

  const handleDeleteImage = async (product: Product) => {
    if (!product.image_url) return
    
    if (confirm('Are you sure you want to remove this product image?')) {
      try {
        // Extract file path from URL
        const url = new URL(product.image_url)
        const filePath = url.pathname.split('/').pop()
        
        if (filePath) {
          const deleteResult = await storageOperations.deleteProductImage(filePath)
          if (deleteResult.success) {
            await productOperations.update(product.id, { image_url: null })
            toast.success('Image removed successfully')
            fetchProducts()
          } else {
            toast.error('Failed to remove image: ' + deleteResult.error)
          }
        }
      } catch (error: any) {
        toast.error('Failed to remove image: ' + error.message)
      }
    }
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-gray-600">Manage your product catalog</p>
        </div>
        <button
          onClick={() => {
            setEditingProduct(null)
            reset({
              name: '',
              price: 0,
              description: '',
              stock: 0,
              is_available: true,
              category_id: null,
              material: '',
              customizable: false,
              image_url: null,
              image_file: null
            })
            setIsModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 pl-10"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    No products found
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="bg-white border-b">
                    <td className="table-cell">
                      {product.image_url ? (
                        <img src={product.image_url} alt={product.name} className="h-12 w-12 rounded object-cover" />
                      ) : (
                        <div className="h-12 w-12 rounded bg-gray-100 flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </td>
                    <td className="table-cell">
                      <div>
                        <div className="font-medium">{product.name}</div>
                        <div className="text-sm text-gray-500">{product.material || 'No material specified'}</div>
                      </div>
                    </td>
                    <td className="table-cell">${product.price.toFixed(2)}</td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.stock < 10 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="table-cell">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        product.is_available ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {product.is_available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEdit(product)}
                          className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center space-x-2"
                        >
                          <Edit className="h-4 w-4" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 flex items-center space-x-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </button>
                        {product.image_url && (
                          <button
                            onClick={() => handleDeleteImage(product)}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 flex items-center space-x-2"
                          >
                            <Upload className="h-4 w-4" />
                            <span>Remove Image</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={() => setIsModalOpen(false)}></div>
            <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full">
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold">
                  {editingProduct ? 'Edit Product' : 'Add Product'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Image Upload Section */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
                    <div className="flex items-center space-x-4">
                      <div className="w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center">
                        {watch('image_file') || watch('image_url') ? (
                          <img
                            src={watch('image_file') ? URL.createObjectURL(watch('image_file')!) : (watch('image_url') || '')}
                            alt="Product preview"
                            className="w-full h-full object-cover rounded"
                          />
                        ) : (
                          <ImageIcon className="h-8 w-8 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0]
                            setValue('image_file', file || null)
                          }}
                          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload a product image (JPG, PNG, GIF)</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700">Product Name</label>
                    <input
                      {...register('name', { required: 'Product name is required' })}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter product name"
                    />
                    {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
                  </div>
                  
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700">Price</label>
                    <input
                      {...register('price', {
                        required: 'Price is required',
                        valueAsNumber: true,
                        min: { value: 0, message: 'Price must be positive' }
                      })}
                      type="number"
                      step="0.01"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                    {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
                  </div>
                  
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Description</label>
                    <textarea
                      {...register('description')}
                      rows={3}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter product description"
                    />
                  </div>
                  
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700">Stock</label>
                    <input
                      {...register('stock', {
                        required: 'Stock is required',
                        valueAsNumber: true,
                        min: { value: 0, message: 'Stock must be positive' }
                      })}
                      type="number"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0"
                    />
                    {errors.stock && <p className="mt-1 text-sm text-red-600">{errors.stock.message}</p>}
                  </div>
                  
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700">Category ID</label>
                    <input
                      {...register('category_id', { valueAsNumber: true })}
                      type="number"
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Optional"
                    />
                  </div>
                  
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700">Material</label>
                    <input
                      {...register('material')}
                      className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., Cotton, Leather"
                    />
                  </div>
                  
                  <div className="md:col-span-1">
                    <label className="block text-sm font-medium text-gray-700">Product Status</label>
                    <div className="flex items-center space-x-4">
                      <label className="flex items-center">
                        <input
                          {...register('is_available')}
                          type="checkbox"
                          className="h-4 w-4 text-blue-600 mr-2"
                        />
                        <span>Available for sale</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          {...register('customizable')}
                          type="checkbox"
                          className="h-4 w-4 text-blue-600 mr-2"
                        />
                        <span>Customizable</span>
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}