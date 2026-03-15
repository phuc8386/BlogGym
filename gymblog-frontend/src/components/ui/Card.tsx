import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  onClick?: () => void
}

export function Card({ children, className = '', hover = false, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-md 
      ${hover ? 'hover:shadow-xl transition-shadow duration-200' : ''} 
      ${onClick ? 'cursor-pointer' : ''}
      ${className}`}
    >
      {children}
    </div>
  )
}