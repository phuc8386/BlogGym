import { useState, useEffect } from 'react'
import { Plus, Apple, TrendingUp, ChevronLeft, ChevronRight, Trash2, Edit } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'

interface NutritionEntry {
  id: string
  date: string
  meal: string
  food: string
  calories: number
  protein: number
  carbs: number
  fat: number
}

const initialMockData: NutritionEntry[] = [
  {
    id: '1',
    date: new Date().toISOString().split('T')[0],
    meal: 'Bữa sáng',
    food: 'Yến mạch + Chuối + Whey protein',
    calories: 450,
    protein: 35,
    carbs: 55,
    fat: 8,
  },
  {
    id: '2',
    date: new Date().toISOString().split('T')[0],
    meal: 'Bữa trưa',
    food: 'Cơm gạo lứt + Ức gà + Rau củ',
    calories: 650,
    protein: 55,
    carbs: 70,
    fat: 12,
  },
]

export function NutritionPage() {
  const [entries, setEntries] = useState<NutritionEntry[]>(() => {
    const saved = localStorage.getItem('gymshare_nutrition')
    return saved ? JSON.parse(saved) : initialMockData
  })

  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingEntry, setEditingEntry] = useState<NutritionEntry | null>(null)

  // Form state
  const [mealName, setMealName] = useState('')
  const [foodName, setFoodName] = useState('')
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')

  useEffect(() => {
    localStorage.setItem('gymshare_nutrition', JSON.stringify(entries))
  }, [entries])

  const selectedDateString = selectedDate.toISOString().split('T')[0]
  const todayEntries = entries.filter((e) => e.date === selectedDateString)

  const totalCalories = todayEntries.reduce((sum, entry) => sum + entry.calories, 0)
  const totalProtein = todayEntries.reduce((sum, entry) => sum + entry.protein, 0)
  const totalCarbs = todayEntries.reduce((sum, entry) => sum + entry.carbs, 0)
  const totalFat = todayEntries.reduce((sum, entry) => sum + entry.fat, 0)

  const handleAddEntry = () => {
    if (!mealName || !foodName) return

    const newEntry: NutritionEntry = {
      id: Date.now().toString(),
      date: selectedDateString,
      meal: mealName,
      food: foodName,
      calories: Number(calories) || 0,
      protein: Number(protein) || 0,
      carbs: Number(carbs) || 0,
      fat: Number(fat) || 0,
    }

    setEntries([...entries, newEntry])
    resetForm()
  }

  const handleUpdateEntry = () => {
    if (!editingEntry || !mealName || !foodName) return

    setEntries(
      entries.map((e) =>
        e.id === editingEntry.id
          ? {
              ...e,
              meal: mealName,
              food: foodName,
              calories: Number(calories) || 0,
              protein: Number(protein) || 0,
              carbs: Number(carbs) || 0,
              fat: Number(fat) || 0,
            }
          : e
      )
    )
    resetForm()
  }

  const handleDeleteEntry = (id: string) => {
    if (confirm('Bạn có chắc muốn xóa bữa ăn này?')) {
      setEntries(entries.filter((e) => e.id !== id))
    }
  }

  const handleEditEntry = (entry: NutritionEntry) => {
    setEditingEntry(entry)
    setMealName(entry.meal)
    setFoodName(entry.food)
    setCalories(entry.calories.toString())
    setProtein(entry.protein.toString())
    setCarbs(entry.carbs.toString())
    setFat(entry.fat.toString())
    setShowAddModal(true)
  }

  const resetForm = () => {
    setMealName('')
    setFoodName('')
    setCalories('')
    setProtein('')
    setCarbs('')
    setFat('')
    setEditingEntry(null)
    setShowAddModal(false)
  }

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate)
    newDate.setDate(newDate.getDate() + days)
    setSelectedDate(newDate)
  }

  const getDatesInWeek = () => {
    const week = []
    const curr = new Date(selectedDate)
    const first = curr.getDate() - curr.getDay()

    for (let i = 0; i < 7; i++) {
      const date = new Date(curr)
      date.setDate(first + i)
      week.push(date)
    }
    return week
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isSelectedDate = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString()
  }

  return (
    <div className="max-w-6xl mx-auto py-6 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dinh dưỡng
        </h1>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5 mr-2" />
          Thêm bữa ăn
        </Button>
      </div>

      {/* Calendar Week View */}
      <Card className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {selectedDate.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={() => changeDate(-7)}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setSelectedDate(new Date())}>
              Hôm nay
            </Button>
            <Button variant="ghost" size="sm" onClick={() => changeDate(7)}>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map((day) => (
            <div
              key={day}
              className="text-center text-sm font-semibold text-gray-600 dark:text-gray-400 py-2"
            >
              {day}
            </div>
          ))}
          {getDatesInWeek().map((date, idx) => {
            const dateString = date.toISOString().split('T')[0]
            const dayEntries = entries.filter((e) => e.date === dateString)
            const dayCalories = dayEntries.reduce((sum, e) => sum + e.calories, 0)

            return (
              <button
                key={idx}
                onClick={() => setSelectedDate(date)}
                className={`aspect-square flex flex-col items-center justify-center rounded-xl text-sm cursor-pointer transition-all hover:scale-105 p-2 ${
                  isSelectedDate(date)
                    ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white font-bold shadow-lg'
                    : isToday(date)
                    ? 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 font-semibold border-2 border-orange-500'
                    : dayEntries.length > 0
                    ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                    : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
              >
                <span className="text-lg">{date.getDate()}</span>
                {dayEntries.length > 0 && (
                  <span className="text-xs mt-1">{dayCalories} kcal</span>
                )}
              </button>
            )
          })}
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Calories</span>
            <Apple className="w-5 h-5 text-orange-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {totalCalories}
          </p>
          <p className="text-sm text-gray-500">/ 2500 kcal</p>
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-orange-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min((totalCalories / 2500) * 100, 100)}%` }}
            />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Protein</span>
            <TrendingUp className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {totalProtein}g
          </p>
          <p className="text-sm text-gray-500">/ 150g</p>
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min((totalProtein / 150) * 100, 100)}%` }}
            />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Carbs</span>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {totalCarbs}g
          </p>
          <p className="text-sm text-gray-500">/ 250g</p>
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min((totalCarbs / 250) * 100, 100)}%` }}
            />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">Fat</span>
            <TrendingUp className="w-5 h-5 text-purple-500" />
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {totalFat}g
          </p>
          <p className="text-sm text-gray-500">/ 70g</p>
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min((totalFat / 70) * 100, 100)}%` }}
            />
          </div>
        </Card>
      </div>

      {/* Meals List */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            {formatDate(selectedDate)} - {isToday(selectedDate) ? 'Hôm nay' : 'Các bữa ăn'}
          </h2>
          <div className="space-y-4">
            {todayEntries.length === 0 ? (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                Chưa có bữa ăn nào trong ngày này
              </div>
            ) : (
              todayEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 dark:text-white">
                      {entry.meal}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {entry.food}
                    </p>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {entry.calories} kcal
                      </p>
                      <p className="text-sm text-gray-500">
                        P: {entry.protein}g | C: {entry.carbs}g | F: {entry.fat}g
                      </p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditEntry(entry)}
                        className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
                      >
                        <Edit className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </button>
                      <button
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Card>

      {/* Add/Edit Meal Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={resetForm}
        title={editingEntry ? 'Chỉnh sửa bữa ăn' : 'Thêm bữa ăn'}
      >
        <div className="p-6 space-y-4">
          <Input
            label="Bữa ăn"
            placeholder="Bữa sáng, bữa trưa..."
            value={mealName}
            onChange={(e) => setMealName(e.target.value)}
          />
          <Input
            label="Món ăn"
            placeholder="Cơm gà, salad..."
            value={foodName}
            onChange={(e) => setFoodName(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Calories (kcal)"
              type="number"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
            />
            <Input
              label="Protein (g)"
              type="number"
              value={protein}
              onChange={(e) => setProtein(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Carbs (g)"
              type="number"
              value={carbs}
              onChange={(e) => setCarbs(e.target.value)}
            />
            <Input
              label="Fat (g)"
              type="number"
              value={fat}
              onChange={(e) => setFat(e.target.value)}
            />
          </div>
          <Button
            onClick={editingEntry ? handleUpdateEntry : handleAddEntry}
            className="w-full"
          >
            {editingEntry ? 'Cập nhật' : 'Thêm'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}