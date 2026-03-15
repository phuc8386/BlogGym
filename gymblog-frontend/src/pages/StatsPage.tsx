// default React import not required with the new JSX transform
import { TrendingUp, Award, Calendar, Flame } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { useState, useEffect } from 'react'

interface Stats {
  totalWorkouts: number
  totalCalories: number
  avgWorkoutDuration: number
  currentStreak: number
  longestStreak: number
  weeklyProgress: Array<{
    day: string
    workouts: number
    calories: number
  }>
}

export function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  
  useEffect(() => {
    // TODO: Load stats from API
    // For now, use empty stats
    setStats({
      totalWorkouts: 0,
      totalCalories: 0,
      avgWorkoutDuration: 0,
      currentStreak: 0,
      longestStreak: 0,
      weeklyProgress: [
        { day: 'Mon', workouts: 0, calories: 0 },
        { day: 'Tue', workouts: 0, calories: 0 },
        { day: 'Wed', workouts: 0, calories: 0 },
        { day: 'Thu', workouts: 0, calories: 0 },
        { day: 'Fri', workouts: 0, calories: 0 },
        { day: 'Sat', workouts: 0, calories: 0 },
        { day: 'Sun', workouts: 0, calories: 0 },
      ],
    })
    setLoading(false)
  }, [])
  
  if (loading || !stats) {
    return (
      <div className="max-w-4xl mx-auto py-6 px-4">
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">Đang tải...</p>
        </div>
      </div>
    )
  }
  
  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Thống kê
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Tổng buổi tập
            </span>
            <TrendingUp className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.totalWorkouts}
          </p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Calo tiêu thụ
            </span>
            <Flame className="w-5 h-5 text-red-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {(stats.totalCalories / 1000).toFixed(0)}k
          </p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Chuỗi hiện tại
            </span>
            <Calendar className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.currentStreak}
          </p>
          <p className="text-sm text-gray-500">ngày</p>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Kỷ lục
            </span>
            <Award className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {stats.longestStreak}
          </p>
          <p className="text-sm text-gray-500">ngày</p>
        </Card>
      </div>

      {/* Weekly Progress Chart */}
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Tiến độ tuần này
        </h2>
        <div className="flex items-end justify-between h-48 space-x-2">
          {stats.weeklyProgress.map((day, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center">
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-t-lg overflow-hidden flex-1 flex flex-col justify-end">
                <div
                  className="bg-gradient-to-t from-orange-500 to-orange-400 rounded-t-lg transition-all duration-500"
                  style={{
                    height: `${(day.workouts / 2) * 100}%`,
                  }}
                />
              </div>
              <span className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                {day.day}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Thời gian tập trung bình
          </h3>
          <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            {stats.avgWorkoutDuration}
            <span className="text-xl text-gray-500"> phút</span>
          </p>
          <p className="text-sm text-green-600 dark:text-green-400">
            +5% so với tuần trước
          </p>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Bài tập yêu thích
          </h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">Squat</span>
              <span className="font-bold text-gray-900 dark:text-white">
                45 lần
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">
                Bench Press
              </span>
              <span className="font-bold text-gray-900 dark:text-white">
                38 lần
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-700 dark:text-gray-300">Deadlift</span>
              <span className="font-bold text-gray-900 dark:text-white">
                32 lần
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
