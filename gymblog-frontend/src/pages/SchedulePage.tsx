import { useState } from 'react'
import {
  Calendar as CalendarIcon,
  Plus,
  Clock,
  CheckCircle,
  Play,
  Trash2,
} from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
interface Exercise {
  name: string
  sets: number
  reps: number
  weight: number
  completed?: boolean
}
interface Workout {
  id: string
  date: string
  title: string
  exercises: Exercise[]
  duration: number
  completed: boolean
  inProgress?: boolean
  startTime?: number
}
export function SchedulePage() {
  // Load workouts from localStorage only (no mock data)
  const [workouts, setWorkouts] = useState<Workout[]>(() => {
    try {
      const stored = localStorage.getItem('workouts')
      if (stored) {
        return JSON.parse(stored) as Workout[]
      }
    } catch (err) {
      console.error('failed to load workouts', err)
    }
    return []
  })
  const [showAddModal, setShowAddModal] = useState(false)
  const [showExerciseModal, setShowExerciseModal] = useState(false)
  const [selectedWorkout, setSelectedWorkout] = useState<Workout | null>(null)
  const [currentMonth, setCurrentMonth] = useState(new Date())
  // New workout form
  const [newWorkout, setNewWorkout] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    duration: 60,
  })
  // New exercise form
  const [newExercise, setNewExercise] = useState({
    name: '',
    sets: 3,
    reps: 10,
    weight: 0,
  })
  const handleAddWorkout = () => {
    const workout: Workout = {
      id: Date.now().toString(),
      title: newWorkout.title,
      date: newWorkout.date,
      exercises: [],
      duration: newWorkout.duration,
      completed: false,
    }
    setWorkouts((prev) => {
      const next = [...prev, workout]
      // Persist to localStorage
      try {
        localStorage.setItem('workouts', JSON.stringify(next))
      } catch (err) {
        console.error('failed to persist workouts', err)
      }
      return next
    })
    setShowAddModal(false)
    setNewWorkout({
      title: '',
      date: new Date().toISOString().split('T')[0],
      duration: 60,
    })
  }
  const handleAddExercise = () => {
    if (selectedWorkout) {
      const updatedWorkouts = workouts.map((w) =>
        w.id === selectedWorkout.id
          ? {
              ...w,
              exercises: [
                ...w.exercises,
                {
                  ...newExercise,
                  completed: false,
                },
              ],
            }
          : w,
      )
      setWorkouts((_prev) => {
        // Persist to localStorage
        try {
          localStorage.setItem('workouts', JSON.stringify(updatedWorkouts))
        } catch (err) {
          console.error('failed to persist workouts', err)
        }
        return updatedWorkouts
      })
      setSelectedWorkout({
        ...selectedWorkout,
        exercises: [
          ...selectedWorkout.exercises,
          {
            ...newExercise,
            completed: false,
          },
        ],
      })
      setNewExercise({
        name: '',
        sets: 3,
        reps: 10,
        weight: 0,
      })
      setShowExerciseModal(false)
    }
  }
  const handleStartWorkout = (workoutId: string) => {
    const next = workouts.map((w) =>
      w.id === workoutId
        ? {
            ...w,
            inProgress: true,
            startTime: Date.now(),
          }
        : w,
    )
    try {
      localStorage.setItem('workouts', JSON.stringify(next))
    } catch (err) {
      console.error('failed to persist workouts', err)
    }
    setWorkouts(next)
  }
  const handleCompleteExercise = (workoutId: string, exerciseIndex: number) => {
    const next = workouts.map((w) => {
      if (w.id === workoutId) {
        const newExercises = [...w.exercises]
        newExercises[exerciseIndex] = {
          ...newExercises[exerciseIndex],
          completed: !newExercises[exerciseIndex].completed,
        }
        return {
          ...w,
          exercises: newExercises,
        }
      }
      return w
    })
    try {
      localStorage.setItem('workouts', JSON.stringify(next))
    } catch (err) {
      console.error('failed to persist workouts', err)
    }
    setWorkouts(next)
  }
  const handleCompleteWorkout = (workoutId: string) => {
    const next = workouts.map((w) =>
      w.id === workoutId
        ? {
            ...w,
            completed: true,
            inProgress: false,
          }
        : w,
    )
    try {
      localStorage.setItem('workouts', JSON.stringify(next))
    } catch (err) {
      console.error('failed to persist workouts', err)
    }
    setWorkouts(next)
  }
  const handleDeleteWorkout = (workoutId: string) => {
    const next = workouts.filter((w) => w.id !== workoutId)
    try {
      localStorage.setItem('workouts', JSON.stringify(next))
    } catch (err) {
      console.error('failed to persist workouts', err)
    }
    setWorkouts(next)
  }
  const getWorkoutProgress = (workout: Workout) => {
    if (workout.exercises.length === 0) return 0
    const completed = workout.exercises.filter((e) => e.completed).length
    return Math.round((completed / workout.exercises.length) * 100)
  }
  const getElapsedTime = (startTime?: number) => {
    if (!startTime) return '0:00'
    const elapsed = Math.floor((Date.now() - startTime) / 1000)
    const minutes = Math.floor(elapsed / 60)
    const seconds = elapsed % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }
  return (
    <div className="max-w-4xl mx-auto py-6 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Lịch tập luyện
        </h1>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus className="w-5 h-5 mr-2" />
          Thêm buổi tập
        </Button>
      </div>

      {/* Calendar View (Simplified) */}
      <Card className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Tháng {currentMonth.getMonth() + 1}, {currentMonth.getFullYear()}
          </h2>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setCurrentMonth(
                  new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)),
                )
              }
            >
              ←
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setCurrentMonth(
                  new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)),
                )
              }
            >
              →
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
          {(() => {
            const year = currentMonth.getFullYear()
            const month = currentMonth.getMonth()
            const firstDay = new Date(year, month, 1).getDay()
            const lastDate = new Date(year, month + 1, 0).getDate()
            const days = []

            // Add empty cells for days before the 1st of the month
            for (let i = 0; i < firstDay; i++) {
              days.push(null)
            }

            // Add actual days of the month
            for (let day = 1; day <= lastDate; day++) {
              days.push(day)
            }

            return days.map((day, i) => {
              if (day === null) {
                return (
                  <div
                    key={`empty-${i}`}
                    className="aspect-square flex items-center justify-center rounded-lg"
                  />
                )
              }

              const monthStr = String(month + 1).padStart(2, '0')
              const dayStr = String(day).padStart(2, '0')
              const dateStr = `${year}-${monthStr}-${dayStr}`

              const hasWorkout = workouts.some((w) => w.date === dateStr)
              const isToday =
                day === new Date().getDate() &&
                month === new Date().getMonth() &&
                year === new Date().getFullYear()

              return (
                <div
                  key={day}
                  onClick={() => {
                    setNewWorkout({
                      title: '',
                      date: dateStr,
                      duration: 60,
                    })
                    setShowAddModal(true)
                  }}
                  className={`aspect-square flex items-center justify-center rounded-lg text-sm cursor-pointer transition-all hover:scale-105 ${isToday ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white font-bold' : hasWorkout ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 font-semibold' : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
                >
                  {day}
                </div>
              )
            })
          })()}
        </div>
      </Card>

      {/* Workouts List */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Buổi tập của bạn
        </h2>
        {workouts.length === 0 ? (
          <Card className="p-12 text-center">
            <CalendarIcon className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              Chưa có buổi tập nào. Thêm buổi tập đầu tiên!
            </p>
          </Card>
        ) : (
          workouts.map((workout) => {
            const progress = getWorkoutProgress(workout)
            return (
              <Card key={workout.id} className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {workout.title}
                      </h3>
                      {workout.completed && (
                        <Badge variant="success">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Hoàn thành
                        </Badge>
                      )}
                      {workout.inProgress && (
                        <Badge variant="warning">
                          <Play className="w-3 h-3 mr-1" />
                          Đang tập
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <CalendarIcon className="w-4 h-4" />
                        <span>{workout.date}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>
                          {workout.inProgress
                            ? getElapsedTime(workout.startTime)
                            : `${workout.duration} phút`}
                        </span>
                      </div>
                    </div>
                    {workout.exercises.length > 0 && (
                      <div className="mt-2">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span className="text-gray-600 dark:text-gray-400">
                            Tiến độ
                          </span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {progress}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-orange-500 to-orange-600 h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${progress}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    {!workout.completed && !workout.inProgress && (
                      <Button
                        size="sm"
                        onClick={() => handleStartWorkout(workout.id)}
                      >
                        <Play className="w-4 h-4 mr-1" />
                        Bắt đầu
                      </Button>
                    )}
                    {workout.inProgress && progress === 100 && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleCompleteWorkout(workout.id)}
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Hoàn thành
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setSelectedWorkout(workout)
                        setShowExerciseModal(true)
                      }}
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeleteWorkout(workout.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>

                {workout.exercises.length > 0 ? (
                  <div className="space-y-2">
                    {workout.exercises.map((exercise, idx) => (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-3 rounded-lg transition-all ${exercise.completed ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-800'}`}
                      >
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() =>
                              handleCompleteExercise(workout.id, idx)
                            }
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${exercise.completed ? 'bg-green-500 border-green-500' : 'border-gray-300 dark:border-gray-600 hover:border-orange-500'}`}
                          >
                            {exercise.completed && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </button>
                          <span
                            className={`font-medium ${exercise.completed ? 'text-green-700 dark:text-green-300 line-through' : 'text-gray-900 dark:text-white'}`}
                          >
                            {exercise.name}
                          </span>
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {exercise.sets} x {exercise.reps}{' '}
                          {exercise.weight > 0 && `@ ${exercise.weight}kg`}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                    Chưa có bài tập. Click + để thêm bài tập.
                  </div>
                )}
              </Card>
            )
          })
        )}
      </div>

      {/* Add Workout Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Thêm buổi tập mới"
      >
        <div className="p-6 space-y-4">
          <Input
            label="Tên buổi tập"
            value={newWorkout.title}
            onChange={(e) =>
              setNewWorkout({
                ...newWorkout,
                title: e.target.value,
              })
            }
            placeholder="Ví dụ: Leg Day, Push Day..."
          />
          <Input
            label="Ngày tập"
            type="date"
            value={newWorkout.date}
            onChange={(e) =>
              setNewWorkout({
                ...newWorkout,
                date: e.target.value,
              })
            }
          />
          <Input
            label="Thời gian dự kiến (phút)"
            type="number"
            value={newWorkout.duration.toString()}
            onChange={(e) =>
              setNewWorkout({
                ...newWorkout,
                duration: parseInt(e.target.value),
              })
            }
          />
          <Button
            onClick={handleAddWorkout}
            className="w-full"
            disabled={!newWorkout.title}
          >
            Tạo buổi tập
          </Button>
        </div>
      </Modal>

      {/* Add Exercise Modal */}
      <Modal
        isOpen={showExerciseModal}
        onClose={() => setShowExerciseModal(false)}
        title={`Thêm bài tập - ${selectedWorkout?.title}`}
      >
        <div className="p-6 space-y-4">
          <Input
            label="Tên bài tập"
            value={newExercise.name}
            onChange={(e) =>
              setNewExercise({
                ...newExercise,
                name: e.target.value,
              })
            }
            placeholder="Ví dụ: Squat, Bench Press..."
          />
          <div className="grid grid-cols-3 gap-4">
            <Input
              label="Sets"
              type="number"
              value={newExercise.sets.toString()}
              onChange={(e) =>
                setNewExercise({
                  ...newExercise,
                  sets: parseInt(e.target.value),
                })
              }
            />
            <Input
              label="Reps"
              type="number"
              value={newExercise.reps.toString()}
              onChange={(e) =>
                setNewExercise({
                  ...newExercise,
                  reps: parseInt(e.target.value),
                })
              }
            />
            <Input
              label="Weight (kg)"
              type="number"
              value={newExercise.weight.toString()}
              onChange={(e) =>
                setNewExercise({
                  ...newExercise,
                  weight: parseInt(e.target.value),
                })
              }
            />
          </div>
          <Button
            onClick={handleAddExercise}
            className="w-full"
            disabled={!newExercise.name}
          >
            Thêm bài tập
          </Button>
        </div>
      </Modal>
    </div>
  )
}
