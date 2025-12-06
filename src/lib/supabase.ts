import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables!')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Type definitions for our database tables
export interface Product {
  id: number
  name: string
  price: number
  description: string
  stock: number
  is_available: boolean
  category_id: number | null
  image_url: string | null
  material: string | null
  customizable: boolean
  created_at: string
  updated_at: string
}

export interface Order {
  id: number
  user_id: string | null
  total_amount: number
  status: string
  full_name: string
  email: string
  phone: string
  address: string
  notes: string | null
  sample_images: string | null
  created_at: string
  updated_at: string
}

// Storage operations for images
export const storageOperations = {
  uploadProductImage: async (file: File, productId: number) => {
    try {
      const fileName = `product-${productId}-${Date.now()}-${file.name}`
      const { error } = await supabase.storage
        .from('product-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })
      
      if (error) throw error
      
      // Get a signed URL (secure, requires authentication)
      const { data: signedData, error: signedError } = await supabase.storage
        .from('product-images')
        .createSignedUrl(fileName, 60 * 60 * 24 * 365) // URL valid for 1 year
      
      if (signedError) throw signedError
      
      return {
        success: true,
        data: {
          path: fileName,
          publicUrl: signedData.signedUrl
        }
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Upload failed'
      }
    }
  },
  
  deleteProductImage: async (filePath: string) => {
    try {
      const { error } = await supabase.storage
        .from('product-images')
        .remove([filePath])
      
      if (error) throw error
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Delete failed'
      }
    }
  },
  
  getProductImageUrl: (fileName: string) => {
    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(fileName)
    return data.publicUrl
  }
}

// Database operations for Products
export const productOperations = {
  getAll: () => supabase.from('products').select('*').order('created_at', { ascending: false }),
  getById: (id: number) => supabase.from('products').select('*').eq('id', id).single(),
  create: (product: Omit<Product, 'id' | 'created_at' | 'updated_at'>) =>
    supabase.from('products').insert([product]).select().single(),
  update: (id: number, product: Partial<Product>) =>
    supabase.from('products').update({ ...product, updated_at: new Date().toISOString() }).eq('id', id).select().single(),
  delete: (id: number) => supabase.from('products').delete().eq('id', id),
  subscribe: (callback: (payload: any) => void) =>
    supabase.channel('products-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, callback)
      .subscribe()
}

// Database operations for Orders
export const orderOperations = {
  getAll: async () => {
    try {
      console.log('🔍 Fetching orders from Supabase...')
      console.log('📊 Supabase URL:', supabaseUrl)
      console.log('🔑 Has Anon Key:', !!supabaseAnonKey)
      
      const result = await supabase
        .from('orders')
        .select('id, user_id, total_amount, status, full_name, email, phone, address, notes, sample_images, created_at, updated_at')
        .order('created_at', { ascending: false })
      
      console.log('📦 Orders fetch result:', {
        data: result.data,
        error: result.error,
        status: result.status,
        statusText: result.statusText,
        count: result.data?.length || 0
      })
      
      if (result.error) {
        console.error('❌ Supabase error details:', {
          message: result.error.message,
          details: result.error.details,
          hint: result.error.hint,
          code: result.error.code
        })
      }
      
      return result
    } catch (error) {
      console.error('❌ Exception during order fetch:', error)
      throw error
    }
  },
  getById: (id: number) => supabase.from('orders').select('*').eq('id', id).single(),
  updateStatus: async (id: number, status: string) => {
    console.log(`🔄 Updating order ${id} status to:`, status)
    const result = await supabase
      .from('orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    console.log('✅ Update result:', result)
    return result
  },
  subscribe: (callback: (payload: any) => void) => {
    console.log('🔔 Setting up orders subscription...')
    const channel = supabase.channel('orders-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, (payload) => {
        console.log('📢 Order change payload:', payload)
        callback(payload)
      })
      .subscribe((status) => {
        console.log('📡 Orders subscription status:', status)
      })
    return channel
  }
}

// Authentication operations
export const authOperations = {
  signIn: (email: string, password: string) => 
    supabase.auth.signInWithPassword({ email, password }),
  signOut: () => supabase.auth.signOut(),
  getSession: () => supabase.auth.getSession(),
  onAuthStateChange: (callback: (event: any, session: any) => void) => 
    supabase.auth.onAuthStateChange(callback)
}