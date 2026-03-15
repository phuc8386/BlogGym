// React default import not needed with new JSX transform
import {
  Home,
  Search,
  MessageCircle,
  Apple,
  Calendar,
  BarChart3,
  Shield,
} from 'lucide-react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useLanguage } from '../../contexts/LanguageContext'
import { useAuth } from '../../contexts/AuthContext'
export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useLanguage()
  const { user } = useAuth()
  const menuItems = [
    {
      icon: Home,
      label: t('home'),
      path: '/',
    },
    {
      icon: Search,
      label: t('search'),
      path: '/search',
    },
    {
      icon: MessageCircle,
      label: t('chat'),
      path: '/chat',
    },
    {
      icon: Apple,
      label: t('nutrition'),
      path: '/nutrition',
    },
    {
      icon: Calendar,
      label: t('schedule'),
      path: '/schedule',
    },
    {
      icon: BarChart3,
      label: t('stats'),
      path: '/stats',
    },
  ]
  if (user?.role === 'admin') {
    menuItems.push({
      icon: Shield,
      label: t('admin'),
      path: '/admin',
    })
  }
  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-[calc(100vh-4rem)] sticky top-16">
      <nav className="flex-1 px-4 py-6 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white shadow-lg' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            >
              <Icon className="w-6 h-6" />
              <span className="font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>
    </aside>
  )
}
