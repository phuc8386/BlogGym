import React, { useState, createContext, useContext } from 'react'
type Language = 'vi' | 'en'
interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}
const translations: Record<Language, Record<string, string>> = {
  vi: {
    home: 'Trang chủ',
    profile: 'Trang cá nhân',
    search: 'Tìm kiếm',
    chat: 'Tin nhắn',
    nutrition: 'Dinh dưỡng',
    schedule: 'Lịch tập',
    stats: 'Thống kê',
    settings: 'Cài đặt',
    logout: 'Đăng xuất',
    darkMode: 'Chế độ tối',
    lightMode: 'Chế độ sáng',
    language: 'Ngôn ngữ',
    notifications: 'Thông báo',
    admin: 'Quản trị',
    login: 'Đăng nhập',
    register: 'Đăng ký',
    forgotPassword: 'Quên mật khẩu',
    email: 'Email',
    password: 'Mật khẩu',
    rememberMe: 'Ghi nhớ đăng nhập',
    createPost: 'Tạo bài viết',
    like: 'Thích',
    comment: 'Bình luận',
    share: 'Chia sẻ',
    save: 'Lưu',
    follow: 'Theo dõi',
    following: 'Đang theo dõi',
    followers: 'Người theo dõi',
    posts: 'Bài viết',
    viewProfile: 'Xem trang cá nhân',
  },
  en: {
    home: 'Home',
    profile: 'Profile',
    search: 'Search',
    chat: 'Chat',
    nutrition: 'Nutrition',
    schedule: 'Schedule',
    stats: 'Statistics',
    settings: 'Settings',
    logout: 'Logout',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    language: 'Language',
    notifications: 'Notifications',
    admin: 'Admin',
    login: 'Login',
    register: 'Register',
    forgotPassword: 'Forgot Password',
    email: 'Email',
    password: 'Password',
    rememberMe: 'Remember me',
    createPost: 'Create Post',
    like: 'Like',
    comment: 'Comment',
    share: 'Share',
    save: 'Save',
    follow: 'Follow',
    following: 'Following',
    followers: 'Followers',
    posts: 'Posts',
    viewProfile: 'View Profile',
  },
}
const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
)
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language') as Language
    return saved || 'vi'
  })
  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem('language', lang)
  }
  const t = (key: string): string => {
    return translations[language][key] || key
  }
  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: handleSetLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  )
}
export function useLanguage() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return context
}
