import type { InputHTMLAttributes, ReactNode, CSSProperties } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: ReactNode
}
export function Input({
  label,
  error,
  icon,
  className = '',
  style,
  ...props
}: InputProps) {
  // Fallback inline styles in case Tailwind CSS isn't applied in browser (temporary)
  const fallbackStyle: CSSProperties = {
    padding: '0.75rem 1rem',
    borderRadius: 8,
    border: '1px solid #D1D5DB',
    background: '#FFFFFF',
    color: '#111827',
    outline: 'none',
  }
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none flex items-center justify-center">
            {icon}
          </div>
        )}
        <input
          className={`w-full px-4 py-3 ${icon ? 'pl-11' : 'pl-4'} pr-4 border border-gray-300 dark:border-gray-600 rounded-lg 
            bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100
            focus:ring-2 focus:ring-orange-500 focus:border-transparent
            placeholder:text-gray-400 dark:placeholder:text-gray-500
            transition-all duration-200 ${className}`}
          style={{ ...fallbackStyle, paddingLeft: icon ? '2.75rem' : '1rem', ...(style as CSSProperties) }}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  )
}
