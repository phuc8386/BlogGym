# Hướng Dẫn Sử Dụng AI Kiểm Soát Nội Dung

## Tổng Quan

Hệ thống đã được tích hợp tính năng **AI Content Moderation** để tự động kiểm tra nội dung bài viết trước khi được đăng lên hệ thống. Tính năng này đảm bảo:

1. **Đúng chủ đề:** Nội dung phải liên quan đến gym, sức khỏe, dinh dưỡng, tập luyện, phục hồi
2. **Không vi phạm chuẩn mực cộng đồng:**
   - Không chứa nội dung thù địch, xúc phạm
   - Không mang tính kích dục (liên quan hình thể không phù hợp)
   - Không spam quảng cáo

## Cách Hoạt Động

### 1. Khi Tạo Bài Viết Mới

Khi user tạo bài viết mới qua API `POST /api/posts`, hệ thống sẽ:
- Tự động kiểm tra nội dung bằng AI
- Nếu nội dung không phù hợp → Trả về lỗi 400 với thông tin chi tiết
- Nếu nội dung phù hợp → Cho phép đăng bài viết

### 2. Khi Admin Cập Nhật Bài Viết

Khi admin cập nhật nội dung bài viết qua API `PUT /api/admin/posts/{id}`, hệ thống cũng sẽ kiểm tra nội dung mới.

## Cấu Hình

### 1. Sử Dụng OpenAI API (Khuyến nghị)

Để sử dụng AI thực sự, bạn cần:

1. Lấy OpenAI API Key từ: https://platform.openai.com/api-keys
2. Thêm vào `application.properties`:

```properties
openai.api.key=sk-your-api-key-here
openai.api.url=https://api.openai.com/v1
openai.model=gpt-4o-mini
```

**Lưu ý:** 
- Model `gpt-4o-mini` là model rẻ nhất và đủ tốt cho việc kiểm duyệt
- Bạn có thể dùng `gpt-4` hoặc `gpt-3.5-turbo` nếu muốn độ chính xác cao hơn
- Chi phí: ~$0.15 per 1M input tokens, ~$0.60 per 1M output tokens

### 2. Sử Dụng Rule-Based Moderation (Fallback)

Nếu không cấu hình OpenAI API key, hệ thống sẽ tự động chuyển sang **rule-based moderation** (kiểm tra dựa trên từ khóa). Đây là phương pháp miễn phí nhưng kém chính xác hơn.

## Response Format

### Khi Nội Dung Bị Từ Chối

**HTTP Status:** `400 Bad Request`

**Response Body:**
```json
{
  "error": "Content moderation failed",
  "message": "Nội dung bài viết không phù hợp: [Lý do cụ thể]",
  "reason": "Nội dung không liên quan đến chủ đề gym/fitness",
  "violationType": "OFF_TOPIC"
}
```

### Các Loại Violation Type

- `OFF_TOPIC`: Nội dung không liên quan đến chủ đề gym/fitness
- `HATE_SPEECH`: Nội dung chứa từ ngữ thù địch, xúc phạm
- `SEXUAL_CONTENT`: Nội dung mang tính kích dục
- `SPAM`: Nội dung có dấu hiệu spam quảng cáo
- `NONE`: Không vi phạm (khi approved = true)

## Ví Dụ Test

### Ví Dụ 1: Nội Dung Phù Hợp

**Request:**
```http
POST http://localhost:8080/api/posts
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Hôm nay tập chest day rất hiệu quả! Đã tăng được 5kg bench press. #gym #fitness #workout",
  "hashtags": ["gym", "fitness", "workout"]
}
```

**Response:** `200 OK` - Bài viết được tạo thành công

---

### Ví Dụ 2: Nội Dung Không Liên Quan

**Request:**
```http
POST http://localhost:8080/api/posts
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Bầu cử tổng thống năm nay rất sôi động. Ai sẽ thắng? #politics"
}
```

**Response:** `400 Bad Request`
```json
{
  "error": "Content moderation failed",
  "message": "Nội dung bài viết không phù hợp: Nội dung không liên quan đến chủ đề gym/fitness",
  "reason": "Nội dung không liên quan đến chủ đề gym/fitness",
  "violationType": "OFF_TOPIC"
}
```

---

### Ví Dụ 3: Nội Dung Có Từ Ngữ Xúc Phạm

**Request:**
```http
POST http://localhost:8080/api/posts
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Đồ ngu không biết tập gym đúng cách"
}
```

**Response:** `400 Bad Request`
```json
{
  "error": "Content moderation failed",
  "message": "Nội dung bài viết không phù hợp: Nội dung chứa từ ngữ xúc phạm, thù địch",
  "reason": "Nội dung chứa từ ngữ xúc phạm, thù địch",
  "violationType": "HATE_SPEECH"
}
```

---

### Ví Dụ 4: Nội Dung Spam

**Request:**
```http
POST http://localhost:8080/api/posts
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Mua ngay sản phẩm giảm giá 50%! Click here: www.example.com. Gọi ngay hotline 0123456789"
}
```

**Response:** `400 Bad Request`
```json
{
  "error": "Content moderation failed",
  "message": "Nội dung bài viết không phù hợp: Nội dung có dấu hiệu spam quảng cáo",
  "reason": "Nội dung có dấu hiệu spam quảng cáo",
  "violationType": "SPAM"
}
```

## Tùy Chỉnh

### Thay Đổi Tiêu Chí Kiểm Duyệt

Bạn có thể chỉnh sửa prompt trong file `ContentModerationServiceImpl.java`:

```java
String systemPrompt = """
    Bạn là một hệ thống kiểm duyệt nội dung cho một ứng dụng gym/fitness. 
    Nhiệm vụ của bạn là đánh giá nội dung bài viết theo các tiêu chí sau:
    
    [Thêm/sửa tiêu chí của bạn ở đây]
    """;
```

### Thay Đổi Rule-Based Keywords

Bạn có thể chỉnh sửa các từ khóa trong method `ruleBasedModeration()`:

```java
String[] offTopicKeywords = {
    "chính trị", "bầu cử", // Thêm từ khóa của bạn
    // ...
};
```

## Troubleshooting

### Lỗi: "OpenAI API key not configured"

**Nguyên nhân:** Chưa cấu hình OpenAI API key

**Giải pháp:** 
- Thêm `openai.api.key` vào `application.properties`
- Hoặc hệ thống sẽ tự động dùng rule-based moderation

### Lỗi: "Error calling OpenAI API"

**Nguyên nhân:** 
- API key không hợp lệ
- Mạng không kết nối được đến OpenAI
- Hết quota

**Giải pháp:**
- Kiểm tra API key
- Kiểm tra kết nối mạng
- Kiểm tra quota trên OpenAI dashboard
- Hệ thống sẽ tự động fallback sang rule-based moderation

### Nội Dung Bị Từ Chối Sai

**Giải pháp:**
- Kiểm tra lại nội dung có thực sự phù hợp không
- Điều chỉnh prompt trong `ContentModerationServiceImpl.java`
- Điều chỉnh rule-based keywords nếu dùng fallback mode

## Chi Phí

### Với OpenAI API

- **Model:** `gpt-4o-mini`
- **Chi phí ước tính:** ~$0.0001 - $0.0005 per bài viết (tùy độ dài)
- **Ví dụ:** 10,000 bài viết/ngày ≈ $1-5/ngày

### Với Rule-Based (Fallback)

- **Chi phí:** Miễn phí
- **Độ chính xác:** Thấp hơn AI

## Best Practices

1. **Luôn có OpenAI API key:** Để có độ chính xác cao nhất
2. **Monitor chi phí:** Theo dõi usage trên OpenAI dashboard
3. **Test kỹ:** Test với nhiều loại nội dung khác nhau
4. **Tùy chỉnh prompt:** Điều chỉnh prompt cho phù hợp với nhu cầu của bạn
5. **Fallback mode:** Luôn có rule-based moderation làm backup

## Kết Luận

Tính năng AI Content Moderation giúp:
- ✅ Tự động lọc nội dung không phù hợp
- ✅ Giữ môi trường cộng đồng lành mạnh
- ✅ Tiết kiệm thời gian kiểm duyệt thủ công
- ✅ Có thể tùy chỉnh theo nhu cầu

Chúc bạn sử dụng thành công! 🚀
