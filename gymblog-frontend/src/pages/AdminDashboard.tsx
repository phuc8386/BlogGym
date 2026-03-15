// default React import not required with the new JSX transform
import { useState, useEffect } from 'react'
import { Users, FileText, Eye, AlertTriangle } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Badge } from '../components/ui/Badge'
import { adminService } from '../services/adminService'
import { userService } from '../services/userService'
import type { AdminStats } from '../services/adminService'
import type { User } from '../types'

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const [statsData, usersData] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(),
      ])
      
      setStats(statsData)
      setUsers(usersData.slice(0, 5)) // Show only first 5 users
    } catch (err: any) {
      console.error('Failed to load admin data:', err)
      setError(err.message || 'Không thể tải dữ liệu')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto py-6 px-4">
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
        </div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <div className="max-w-6xl mx-auto py-6 px-4">
        <div className="text-center py-12">
          <p className="text-red-500 dark:text-red-400">
            {error || 'Không thể tải dữ liệu'}
          </p>
          <button
            onClick={loadData}
            className="mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
          >
            Thử lại
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto py-6 px-4">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Quản trị hệ thống
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Tổng người dùng
            </span>
            <Users className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.totalUsers.toLocaleString()}
          </p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
            +{stats.newUsersToday} hôm nay
          </p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Tổng bài viết
            </span>
            <FileText className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.totalPosts.toLocaleString()}
          </p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
            +{stats.newPostsToday} hôm nay
          </p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Lượt truy cập
            </span>
            <Eye className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.totalVisits.toLocaleString()}
          </p>
          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
            +12% tuần này
          </p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Bài viết cảnh báo
            </span>
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.flaggedPosts}
          </p>
          <p className="text-sm text-red-600 dark:text-red-400 mt-1">
            Cần xem xét
          </p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Người dùng mới (7 ngày)
          </h2>
          <div className="flex items-end justify-between h-48 space-x-2">
            {[45, 52, 48, 61, 55, 67, 45].map((value, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-t-lg overflow-hidden flex-1 flex flex-col justify-end">
                  <div
                    className="bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg"
                    style={{
                      height: `${(value / 70) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][idx]}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Bài viết mới (7 ngày)
          </h2>
          <div className="flex items-end justify-between h-48 space-x-2">
            {[123, 145, 132, 156, 148, 167, 123].map((value, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-t-lg overflow-hidden flex-1 flex flex-col justify-end">
                  <div
                    className="bg-gradient-to-t from-green-500 to-green-400 rounded-t-lg"
                    style={{
                      height: `${(value / 170) * 100}%`,
                    }}
                  />
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][idx]}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Users & Flagged Posts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Người dùng mới
          </h2>
          <div className="space-y-3">
            {users.length === 0 ? (
              <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                Chưa có người dùng nào
              </div>
            ) : (
              users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {user.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {user.email}
                    </p>
                  </div>
                </div>
                <Badge variant="success">Mới</Badge>
              </div>
              ))
            )}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Bài viết cảnh báo
          </h2>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    <span className="font-semibold text-gray-900 dark:text-white">
                      Nội dung vi phạm
                    </span>
                  </div>
                  <Badge variant="warning">AI phát hiện</Badge>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  Bài viết có thể chứa nội dung không phù hợp...
                </p>
                <div className="flex space-x-2 mt-3">
                  <button className="px-3 py-1 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700">
                    Xóa
                  </button>
                  <button className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white text-sm rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600">
                    Bỏ qua
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
