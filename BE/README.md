# FitBE - Backend Application

Ứng dụng backend cho hệ thống Gym/Fitness được xây dựng theo Clean Architecture với Neo4j.

## Kiến trúc

Dự án được tổ chức theo Clean Architecture với các layer:

- **Domain Layer** (`domain/`): Entities và Repository interfaces
- **Application Layer** (`application/`): Use cases, Services, DTOs
- **Infrastructure Layer** (`infrastructure/`): Repository implementations, Security, WebSocket, Email
- **Presentation Layer** (`presentation/`): Controllers, REST APIs

## Cấu hình

### Neo4j
- URI: `bolt://localhost:7687`
- Username: `neo4j`
- Password: `12345678`

Cấu hình trong `application.properties`:
```properties
spring.data.neo4j.uri=bolt://localhost:7687
spring.data.neo4j.username=neo4j
spring.data.neo4j.password=12345678
```

### JWT
- Secret key: Cần được cấu hình trong `application.properties`
- Expiration: 24 giờ (có thể tùy chỉnh)

### Email
Cần cấu hình SMTP trong `application.properties`:
```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

## Các tính năng đã implement

### 1. Authentication
- ✅ Đăng ký (Register)
- ✅ Đăng nhập (Login) với JWT
- ✅ Quên mật khẩu (Forgot Password)
- ✅ Đặt lại mật khẩu (Reset Password)
- ✅ Ghi nhớ đăng nhập (Remember Me)

### 2. User Features
- ✅ Tạo bài viết (Posts) với nội dung, hashtag, ảnh/video
- ✅ Thông báo (Notifications) - Like, Comment, Follow
- ✅ Trang chủ (Home Feed) - Xem bài viết của người đang follow
- ✅ Tìm kiếm (Search) - Bài viết, người dùng, hashtag
- ✅ Tin nhắn (Messages) - WebSocket real-time messaging
- ✅ Dinh dưỡng (Nutrition) - Thêm bữa ăn, món ăn
- ✅ Lịch tập (Training Schedule) - Thêm/sửa/xóa lịch tập

### 3. Profile
- ✅ Xem profile người dùng
- ✅ Follow/Unfollow
- ✅ Xem followers/following
- ✅ Cập nhật profile (tên, bio, avatar)
- ✅ Thống kê: số bài viết, followers, following

### 4. Admin Features
- ✅ Quản lý người dùng (Xem, Sửa, Xóa)
- ✅ Quản lý bài viết (Xem, Sửa, Xóa)
- ✅ Thống kê lượt truy cập
- ✅ Biểu đồ bài viết mới (7 ngày)
- ✅ Biểu đồ người dùng mới (7 ngày)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký
- `POST /api/auth/login` - Đăng nhập
- `POST /api/auth/forgot-password` - Quên mật khẩu
- `POST /api/auth/reset-password` - Đặt lại mật khẩu
- `GET /api/auth/me` - Lấy thông tin user hiện tại

### Posts
- `POST /api/posts` - Tạo bài viết
- `GET /api/posts/{id}` - Lấy bài viết theo ID
- `GET /api/posts/feed` - Trang chủ (feed)
- `GET /api/posts/user/{userId}` - Bài viết của user
- `POST /api/posts/{id}/like` - Like bài viết
- `POST /api/posts/{id}/unlike` - Unlike bài viết
- `DELETE /api/posts/{id}` - Xóa bài viết

### Comments
- `POST /api/comments` - Tạo comment
- `GET /api/comments/post/{postId}` - Lấy comments của bài viết
- `DELETE /api/comments/{id}` - Xóa comment

### Notifications
- `GET /api/notifications` - Lấy thông báo
- `GET /api/notifications/unread-count` - Số thông báo chưa đọc
- `PUT /api/notifications/{id}/read` - Đánh dấu đã đọc
- `PUT /api/notifications/read-all` - Đánh dấu tất cả đã đọc

### Search
- `GET /api/search?query=...&type=POST|USER|HASHTAG` - Tìm kiếm

### Messages (WebSocket)
- WebSocket endpoint: `/ws`
- Message mapping: `/app/chat.send`
- Subscribe: `/user/{userId}/queue/messages`

### Nutrition
- `POST /api/nutrition` - Thêm bữa ăn
- `GET /api/nutrition` - Lấy danh sách bữa ăn
- `DELETE /api/nutrition/{id}` - Xóa bữa ăn

### Schedule
- `POST /api/schedules` - Thêm lịch tập
- `GET /api/schedules` - Lấy lịch tập
- `PUT /api/schedules/{id}` - Cập nhật lịch tập
- `DELETE /api/schedules/{id}` - Xóa lịch tập

### Users
- `GET /api/users/{id}` - Xem profile
- `POST /api/users/{id}/follow` - Follow user
- `POST /api/users/{id}/unfollow` - Unfollow user
- `GET /api/users/{id}/followers` - Lấy danh sách followers
- `GET /api/users/{id}/following` - Lấy danh sách following
- `PUT /api/users/profile` - Cập nhật profile

### Admin
- `GET /api/admin/stats` - Thống kê tổng quan
- `GET /api/admin/users` - Lấy tất cả users
- `PUT /api/admin/users/{id}` - Cập nhật user
- `DELETE /api/admin/users/{id}` - Xóa user
- `GET /api/admin/posts` - Lấy tất cả posts
- `PUT /api/admin/posts/{id}` - Cập nhật post
- `DELETE /api/admin/posts/{id}` - Xóa post

## Security

- JWT Authentication
- Password encryption với BCrypt
- Role-based access control (USER, ADMIN)
- CORS configured cho frontend tại `http://localhost:3000`

## WebSocket

WebSocket được sử dụng cho tính năng messaging real-time. Kết nối được bảo mật bằng JWT token trong header.

## Lưu ý

1. Cần cấu hình email SMTP để tính năng quên mật khẩu hoạt động
2. Cần đảm bảo Neo4j đang chạy và có thể kết nối
3. JWT secret key nên được thay đổi trong production
4. Các service cũ trong package `service.impl` có thể được xóa sau khi đã migrate hoàn toàn sang Clean Architecture

## Chạy ứng dụng

```bash
mvn spring-boot:run
```

Ứng dụng sẽ chạy tại `http://localhost:8080`

