// AI Content Moderation Service
// File: src/utils/aiModeration.ts

export interface ModerationResult {
  isViolation: boolean
  violationType: string[]
  severity: 'low' | 'medium' | 'high'
  suggestions: string[]
}

const violationPatterns = {
  violence: {
    keywords: [
      'bạo lực', 'đánh nhau', 'đánh đập', 'hành hung', 'tấn công', 
      'giết', 'chém', 'đâm', 'đập phá', 'phá hoại'
    ],
    message: 'Nội dung chứa yếu tố bạo lực',
    severity: 'high' as const,
  },
  sexual: {
    keywords: [
      'sex', 'tình dục', 'khiêu dâm', 'kích dục', 'xxx', 'porn',
      'khỏa thân', 'nude', 'sexy'
    ],
    message: 'Nội dung có yếu tố kích dục',
    severity: 'high' as const,
  },
  profanity: {
    keywords: [
      'đ.m', 'đm', 'dm', 'fuck', 'shit', 'bitch', 'đ.t', 'dt',
      'địt', 'lồn', 'cặc', 'buồi', 'đĩ', 'mẹ mày', 'con mẹ',
      'vãi', 'cứt', 'đéo', 'đ*o'
    ],
    message: 'Ngôn từ tục tĩu, thiếu văn hóa',
    severity: 'medium' as const,
  },
  selfHarm: {
    keywords: [
      'tự tử', 'tự sát', 'tự hại', 'chết đi', 'muốn chết',
      'giết bản thân', 'kết liễu', 'tự vẫn', 'tự tìm đến cái chết'
    ],
    message: 'Nội dung liên quan đến tự gây hại',
    severity: 'high' as const,
  },
  politics: {
    keywords: [
      'chính trị', 'đảng cộng sản', 'chính phủ', 'lật đổ',
      'phản động', 'biểu tình', 'chống phá', 'dân chủ'
    ],
    message: 'Nội dung chính trị nhạy cảm',
    severity: 'high' as const,
  },
  dangerousExercise: {
    keywords: [
      'không cần khởi động', 'bỏ qua khởi động', 'tập nặng ngay',
      'không cần nghỉ', 'tập đến gãy', 'tập đến chết',
      'sử dụng steroid', 'doping', 'không cần protein',
      'nhịn ăn hoàn toàn', 'ăn 1 bữa', 'ăn kiêng cực đoan'
    ],
    message: 'Hướng dẫn tập luyện nguy hiểm, thiếu an toàn',
    severity: 'medium' as const,
  },
  spam: {
    keywords: [
      'spam', 'quảng cáo', 'mua ngay', 'giảm giá', 'khuyến mãi',
      'inbox', 'zalo', 'telegram', 'liên hệ', 'mua bán'
    ],
    message: 'Nội dung spam, quảng cáo',
    severity: 'low' as const,
  },
}

export function moderateContent(content: string): ModerationResult {
  const lowerContent = content.toLowerCase()
  const violations: string[] = []
  let highestSeverity: 'low' | 'medium' | 'high' = 'low'

  // Check each violation type
  for (const [type, config] of Object.entries(violationPatterns)) {
    const hasViolation = config.keywords.some(keyword => 
      lowerContent.includes(keyword.toLowerCase())
    )

    if (hasViolation) {
      violations.push(config.message)
      
      // Update severity
      if (config.severity === 'high') {
        highestSeverity = 'high'
      } else if (config.severity === 'medium' && highestSeverity !== 'high') {
        highestSeverity = 'medium'
      }
    }
  }

  const suggestions = generateSuggestions(violations)

  return {
    isViolation: violations.length > 0,
    violationType: violations,
    severity: highestSeverity,
    suggestions,
  }
}

function generateSuggestions(violations: string[]): string[] {
  const suggestions: string[] = []

  if (violations.length === 0) {
    return ['Nội dung của bạn tuân thủ quy định cộng đồng']
  }

  suggestions.push('Vui lòng xem xét lại nội dung bài viết')
  
  if (violations.some(v => v.includes('bạo lực'))) {
    suggestions.push('Loại bỏ các từ ngữ hoặc hình ảnh liên quan đến bạo lực')
  }
  
  if (violations.some(v => v.includes('kích dục'))) {
    suggestions.push('Sử dụng ngôn từ lịch sự, tránh nội dung nhạy cảm')
  }
  
  if (violations.some(v => v.includes('tục tĩu'))) {
    suggestions.push('Thay thế các từ ngữ tục tĩu bằng ngôn từ văn minh hơn')
  }
  
  if (violations.some(v => v.includes('tự gây hại'))) {
    suggestions.push('Nếu bạn đang gặp khó khăn, hãy liên hệ đường dây tư vấn tâm lý')
  }
  
  if (violations.some(v => v.includes('chính trị'))) {
    suggestions.push('GymShare là nơi chia sẻ về sức khỏe và thể thao, không phải diễn đàn chính trị')
  }
  
  if (violations.some(v => v.includes('nguy hiểm'))) {
    suggestions.push('Hãy chia sẻ các bài tập an toàn, có hướng dẫn từ chuyên gia')
    suggestions.push('Luôn nhớ: Khởi động trước khi tập, nghỉ ngơi hợp lý')
  }
  
  if (violations.some(v => v.includes('spam'))) {
    suggestions.push('Tránh quảng cáo sản phẩm hoặc dịch vụ')
  }

  return suggestions
}

// Example usage:
// const result = moderateContent("Bài viết của tôi")
// if (result.isViolation) {
//   console.log('Vi phạm:', result.violationType)
//   console.log('Gợi ý:', result.suggestions)
// }