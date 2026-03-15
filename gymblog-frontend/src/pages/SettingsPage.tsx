import { useState } from 'react'
import { User, Lock, Mail } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { Tabs } from '../components/ui/Tabs'
import { useAuth } from '../contexts/AuthContext'
export function SettingsPage() {
  const { user } = useAuth()
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false)
  const [privateAccount, setPrivateAccount] = useState(false)
  const tabs = [
    {
      id: 'profile',
      label: 'Thông tin cá nhân',
      content: (
        <div className="space-y-4">
          <Input
            label="Họ và tên"
            defaultValue={user?.name}
            icon={<User className="w-5 h-5" />}
          />
          <Input
            label="Email"
            defaultValue={user?.email}
            type="email"
            icon={<Mail className="w-5 h-5" />}
            disabled
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Bio
            </label>
            <textarea
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500"
              rows={4}
              placeholder="Viết vài dòng về bản thân..."
            />
          </div>
          <Button>Lưu thay đổi</Button>
        </div>
      ),
    },
    {
      id: 'security',
      label: 'Mật khẩu & Bảo mật',
      content: (
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Đổi mật khẩu
            </h3>
            <Input
              label="Mật khẩu hiện tại"
              type="password"
              icon={<Lock className="w-5 h-5" />}
            />
            <Input
              label="Mật khẩu mới"
              type="password"
              icon={<Lock className="w-5 h-5" />}
            />
            <Input
              label="Xác nhận mật khẩu mới"
              type="password"
              icon={<Lock className="w-5 h-5" />}
            />
            <Button>Cập nhật mật khẩu</Button>
          </div>

          <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Xác thực 2 yếu tố
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Tăng cường bảo mật cho tài khoản của bạn
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={twoFactorEnabled}
                  onChange={(e) => setTwoFactorEnabled(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 dark:peer-focus:ring-orange-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-500"></div>
              </label>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'privacy',
      label: 'Quyền riêng tư',
      content: (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Khóa trang cá nhân
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Chỉ người theo dõi mới xem được bài viết của bạn
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={privateAccount}
                onChange={(e) => setPrivateAccount(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 dark:peer-focus:ring-orange-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-500"></div>
            </label>
          </div>

          <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Ai có thể xem
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Bài viết của tôi
                </span>
                <select className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                  <option>Mọi người</option>
                  <option>Người theo dõi</option>
                  <option>Chỉ mình tôi</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700 dark:text-gray-300">
                  Danh sách theo dõi
                </span>
                <select className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white">
                  <option>Mọi người</option>
                  <option>Người theo dõi</option>
                  <option>Chỉ mình tôi</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ]
  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Cài đặt
      </h1>
      <Card className="p-6">
        <Tabs tabs={tabs} />
      </Card>
    </div>
  )
}
