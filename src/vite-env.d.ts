/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_SUPABASE_PROJECT_ID: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

// Type declarations for react-hot-toast
declare module 'react-hot-toast' {
  interface ToastOptions {
    id?: string
    icon?: React.ReactNode
    duration?: number
    ariaProps?: {
      role: string
      'aria-live': string
    }
    style?: React.CSSProperties
    className?: string | ((t: ToastT) => string)
    position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
    iconTheme?: {
      primary: string
      secondary: string
    }
  }

  interface ToastT {
    id: string
    type: 'blank' | 'error' | 'success' | 'loading' | 'custom'
    message: React.ReactNode
    icon?: React.ReactNode
    duration?: number
    dismissible?: boolean
    position?: ToastOptions['position']
    createdAt: number
    visible: boolean
    ariaProps: {
      role: string
      'aria-live': string
    }
  }

  interface ToasterProps {
    position?: ToastOptions['position']
    toastOptions?: Omit<ToastOptions, 'position'>
    reverseOrder?: boolean
    gutter?: number
    containerClassName?: string
    containerStyle?: React.CSSProperties
    toastOptionsClassName?: string | ((t: ToastT) => string)
    toastOptionsStyle?: React.CSSProperties
  }

  export const toast: {
    (message: React.ReactNode, options?: ToastOptions): string
    success(message: React.ReactNode, options?: ToastOptions): string
    error(message: React.ReactNode, options?: ToastOptions): string
    loading(message: React.ReactNode, options?: ToastOptions): string
    custom(message: React.ReactNode, options?: ToastOptions): string
    blank(message: React.ReactNode, options?: ToastOptions): string
    remove(id?: string): void
    clear(): void
    types: {
      blank: 'blank'
      error: 'error'
      success: 'success'
      loading: 'loading'
      custom: 'custom'
    }
  }

  export const Toaster: React.FC<ToasterProps>
}