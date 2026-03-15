import { useState, useRef, useEffect } from 'react'
import { Image, Video, Hash, X, AlertCircle, ShieldAlert, AlertTriangle } from 'lucide-react'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import { Avatar } from '../ui/Avatar'
import { useAuth } from '../../contexts/AuthContext'
import { moderateContent, type ModerationResult } from '../../utils/aiModeration'

interface CreatePostModalProps {
  isOpen: boolean
  onClose: () => void
  onPostCreated?: (post: any) => void
  // New: edit mode support
  mode?: 'create' | 'edit'
  initialData?: {
    id: string
    content: string
    hashtags: string[]
    image?: string
    video?: string
  }
  onPostUpdated?: (post: {
    id: string
    content: string
    hashtags: string[]
    image?: string
    video?: string
  }) => void
}

export function CreatePostModal({
  isOpen,
  onClose,
  onPostCreated,
  mode = 'create',
  initialData,
  onPostUpdated,
}: CreatePostModalProps) {
  const { user } = useAuth()
  const [content, setContent] = useState('')
  const [hashtags, setHashtags] = useState<string[]>([])
  const [hashtagInput, setHashtagInput] = useState('')
  const [moderationResult, setModerationResult] = useState<ModerationResult | null>(null)
  const [mediaFile, setMediaFile] = useState<File | null>(null)
  const [mediaPreview, setMediaPreview] = useState<string>('')
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null)
  
  const imageInputRef = useRef<HTMLInputElement>(null)
  const videoInputRef = useRef<HTMLInputElement>(null)

  const handleContentChange = (value: string) => {
    setContent(value)
    
    // Real-time AI moderation
    if (value.trim()) {
      const result = moderateContent(value)
      setModerationResult(result)
    } else {
      setModerationResult(null)
    }
  }

  const handleAddHashtag = () => {
    if (hashtagInput && !hashtags.includes(hashtagInput)) {
      setHashtags([...hashtags, hashtagInput])
      setHashtagInput('')
    }
  }

  const handleRemoveHashtag = (tag: string) => {
    setHashtags(hashtags.filter((t) => t !== tag))
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setMediaFile(file)
      setMediaType('image')
      const reader = new FileReader()
      reader.onloadend = () => {
        setMediaPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setMediaFile(file)
      setMediaType('video')
      const reader = new FileReader()
      reader.onloadend = () => {
        setMediaPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveMedia = () => {
    setMediaFile(null)
    setMediaPreview('')
    setMediaType(null)
    if (imageInputRef.current) imageInputRef.current.value = ''
    if (videoInputRef.current) videoInputRef.current.value = ''
  }

  // Initialize / reset form when modal opens or mode changes
  useEffect(() => {
    if (!isOpen) return

    if (mode === 'edit' && initialData) {
      // Prefill with existing post data
      setContent(initialData.content || '')
      setHashtags(initialData.hashtags || [])
      setHashtagInput('')
      setModerationResult(null)

      if (initialData.image) {
        setMediaPreview(initialData.image)
        setMediaType('image')
      } else if (initialData.video) {
        setMediaPreview(initialData.video)
        setMediaType('video')
      } else {
        handleRemoveMedia()
      }
    } else {
      // Create mode: reset form
      setContent('')
      setHashtags([])
      setHashtagInput('')
      setModerationResult(null)
      handleRemoveMedia()
    }
  }, [isOpen, mode, initialData])

  const handlePost = () => {
    // Final moderation check
    const finalCheck = moderateContent(content)
    
    // Block if high severity violation
    if (finalCheck.isViolation && finalCheck.severity === 'high') {
      setModerationResult(finalCheck)
      alert('⛔ Không thể đăng bài: Nội dung vi phạm nghiêm trọng quy định cộng đồng!')
      return
    }

    // Warn but allow if medium/low severity
    if (finalCheck.isViolation && finalCheck.severity === 'medium') {
      const confirm = window.confirm(
        '⚠️ Cảnh báo: Nội dung có thể vi phạm quy định.\n\n' +
        'Vi phạm phát hiện:\n' +
        finalCheck.violationType.join('\n') +
        '\n\nBạn có chắc muốn tiếp tục đăng?'
      )
      if (!confirm) return
    }

    const image = mediaType === 'image' ? mediaPreview : undefined
    const video = mediaType === 'video' ? mediaPreview : undefined

    if (mode === 'edit' && initialData && onPostUpdated) {
      // Edit existing post
      onPostUpdated({
        id: initialData.id,
        content,
        hashtags,
        image,
        video,
      })
    } else if (onPostCreated) {
      // Create new post
      const postData = {
        content,
        hashtags,
        image,
        video,
      }
      onPostCreated(postData)
    }

    // Reset form and close modal
    setContent('')
    setHashtags([])
    setHashtagInput('')
    setModerationResult(null)
    handleRemoveMedia()
    
    setTimeout(() => {
      onClose()
    }, 100)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high':
        return 'border-red-500 bg-red-50 dark:bg-red-900/20'
      case 'medium':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
      case 'low':
        return 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
      default:
        return 'border-gray-300 bg-gray-50'
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'high':
        return <ShieldAlert className="w-6 h-6 text-red-600 dark:text-red-400" />
      case 'medium':
        return <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
      default:
        return <AlertCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
    }
  }

  const isEditMode = mode === 'edit'

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}
      size="lg"
    >
      <div className="p-6 space-y-4">
        {/* User Info */}
        <div className="flex items-center space-x-3">
          <Avatar src={user?.avatar} alt={user?.name} />
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">
              {user?.name}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Công khai
            </p>
          </div>
        </div>

        {/* Content */}
        <textarea
          value={content}
          onChange={(e) => handleContentChange(e.target.value)}
          placeholder="Bạn đang nghĩ gì?"
          className="w-full h-32 p-3 border-0 focus:ring-0 resize-none text-gray-900 dark:text-white bg-transparent placeholder:text-gray-400"
        />

        {/* AI Moderation Warning */}
        {moderationResult && moderationResult.isViolation && (
          <div className={`border-2 rounded-xl p-4 ${getSeverityColor(moderationResult.severity)}`}>
            <div className="flex items-start space-x-3">
              {getSeverityIcon(moderationResult.severity)}
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 dark:text-white mb-2">
                  {moderationResult.severity === 'high' && '⛔ Cảnh báo nghiêm trọng'}
                  {moderationResult.severity === 'medium' && '⚠️ Cảnh báo'}
                  {moderationResult.severity === 'low' && 'ℹ️ Lưu ý'}
                </h4>
                
                <div className="mb-3">
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Vi phạm phát hiện:
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    {moderationResult.violationType.map((violation, idx) => (
                      <li key={idx} className="text-sm text-gray-800 dark:text-gray-200">
                        {violation}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                    Đề xuất:
                  </p>
                  <ul className="list-disc list-inside space-y-1">
                    {moderationResult.suggestions.map((suggestion, idx) => (
                      <li key={idx} className="text-sm text-gray-600 dark:text-gray-400">
                        {suggestion}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Media Preview */}
        {mediaPreview && (
          <div className="relative rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
            {mediaType === 'image' && (
              <img
                src={mediaPreview}
                alt="Preview"
                className="w-full max-h-96 object-cover"
              />
            )}
            {mediaType === 'video' && (
              <video
                src={mediaPreview}
                controls
                className="w-full max-h-96"
              />
            )}
            <button
              onClick={handleRemoveMedia}
              className="absolute top-2 right-2 p-2 bg-gray-900/70 hover:bg-gray-900 rounded-full transition-colors"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>
        )}

        {/* Hashtags */}
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={hashtagInput}
              onChange={(e) => setHashtagInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddHashtag()}
              placeholder="Thêm hashtag..."
              className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            />
            <Button onClick={handleAddHashtag} variant="secondary" size="sm">
              <Hash className="w-4 h-4" />
            </Button>
          </div>
          {hashtags.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {hashtags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center space-x-1 px-3 py-1 bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 rounded-full text-sm"
                >
                  <span>#{tag}</span>
                  <button onClick={() => handleRemoveHashtag(tag)}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Media Options */}
        <div className="flex items-center space-x-2 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Thêm vào bài viết:
          </span>
          
          {/* Image Upload */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
          <button
            onClick={() => imageInputRef.current?.click()}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            disabled={!!mediaFile}
          >
            <Image className={`w-5 h-5 ${mediaFile ? 'text-gray-400' : 'text-green-600'}`} />
          </button>

          {/* Video Upload */}
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            onChange={handleVideoSelect}
            className="hidden"
          />
          <button
            onClick={() => videoInputRef.current?.click()}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            disabled={!!mediaFile}
          >
            <Video className={`w-5 h-5 ${mediaFile ? 'text-gray-400' : 'text-red-600'}`} />
          </button>
        </div>

        {/* Submit */}
        <Button
          onClick={handlePost}
          variant="primary"
          className="w-full"
          disabled={!content.trim()}
        >
          {moderationResult?.severity === 'high'
            ? isEditMode
              ? 'Không thể lưu (Vi phạm nghiêm trọng)'
              : 'Không thể đăng (Vi phạm nghiêm trọng)'
            : isEditMode
              ? 'Lưu thay đổi'
              : 'Đăng bài'}
        </Button>
      </div>
    </Modal>
  )
}