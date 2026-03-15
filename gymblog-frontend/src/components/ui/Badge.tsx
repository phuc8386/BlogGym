import React from 'react'
interface BadgeProps {
  children: React.ReactNode
  variant?: 'primary' | 'secondary' | 'success' | 'warning'
  className?: string
}
export function Badge({
  children,
  variant = 'primary',
  className = '',
}: BadgeProps) {
  const variants = {
    primary:
      'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300',
    secondary:
      'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300',
    success:
      'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300',
    warning:
      'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300',
  }
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
