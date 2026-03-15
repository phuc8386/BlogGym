# Hướng dẫn xử lý lỗi khi chạy project

## Các bước kiểm tra khi không thể chạy project

### 1. Kiểm tra Java Version
```bash
java -version
```
Phải là Java 21 hoặc cao hơn. Nếu không có, cài đặt Java 21.

### 2. Kiểm tra Maven
```bash
mvn -version
```
Nếu không có Maven, có thể dùng Maven Wrapper:
```bash
# Windows
.\mvnw.cmd clean install

# Linux/Mac
./mvnw clean install
```

### 3. Kiểm tra Neo4j đang chạy
- Mở Neo4j Desktop hoặc kiểm tra service Neo4j
- Đảm bảo Neo4j đang chạy trên port 7687
- Kiểm tra username và password trong `application.properties`:
  ```
  spring.data.neo4j.uri=bolt://localhost:7687
  spring.data.neo4j.username=neo4j
  spring.data.neo4j.password=12345678
  ```

### 4. Kiểm tra lỗi biên dịch
```bash
# Với Maven
mvn clean compile

# Hoặc với Maven Wrapper
.\mvnw.cmd clean compile
```

### 5. Chạy project
```bash
# Với Maven
mvn spring-boot:run

# Hoặc với Maven Wrapper
.\mvnw.cmd spring-boot:run

# Hoặc chạy từ IDE (IntelliJ IDEA, Eclipse, VS Code)
# Click Run trên BeApplication.java
```

### 6. Kiểm tra logs
Khi chạy, xem logs để tìm lỗi:
- Lỗi kết nối Neo4j: Kiểm tra Neo4j đang chạy và credentials đúng
- Lỗi port đã được sử dụng: Đổi port trong `application.properties`
- Lỗi missing dependencies: Chạy `mvn clean install`

## Các lỗi thường gặp

### Lỗi: "Cannot connect to Neo4j"
**Nguyên nhân:** Neo4j chưa chạy hoặc sai credentials
**Giải pháp:**
1. Khởi động Neo4j
2. Kiểm tra username/password trong `application.properties`
3. Kiểm tra URI: `bolt://localhost:7687`

### Lỗi: "Port 8080 already in use"
**Nguyên nhân:** Port 8080 đã được sử dụng
**Giải pháp:** Đổi port trong `application.properties`:
```properties
server.port=8081
```

### Lỗi: "Bean creation failed"
**Nguyên nhân:** Có thể do xung đột repository hoặc thiếu dependency
**Giải pháp:**
1. Xóa thư mục `target/`
2. Chạy `mvn clean install`
3. Kiểm tra xem có 2 repository cùng tên không (đã được fix bằng @EnableNeo4jRepositories)

### Lỗi: "ClassNotFoundException" hoặc "NoClassDefFoundError"
**Nguyên nhân:** Thiếu dependencies
**Giải pháp:**
```bash
mvn clean install
mvn dependency:resolve
```

### Lỗi: "JWT secret key too short"
**Nguyên nhân:** JWT secret key phải ít nhất 256 bits
**Giải pháp:** Đảm bảo trong `application.properties`:
```properties
jwt.secret=your-secret-key-must-be-at-least-256-bits-long-for-HS256-algorithm-to-work-properly-and-securely
```

## Kiểm tra project đã chạy thành công

1. Mở browser: `http://localhost:8080`
2. Kiểm tra logs không có ERROR
3. Test API đơn giản:
```bash
curl http://localhost:8080/api/auth/register -X POST -H "Content-Type: application/json" -d "{\"name\":\"Test\",\"email\":\"test@test.com\",\"password\":\"123456\",\"confirmPassword\":\"123456\"}"
```

## Cấu trúc project sau khi fix

- ✅ `BeApplication.java` có `@EnableNeo4jRepositories(basePackages = "com.FitBE.domain.repository")`
- ✅ WebSocket config đã đăng ký interceptor
- ✅ Security config cho phép WebSocket endpoints
- ✅ Tất cả services sử dụng `domain.repository`

## Nếu vẫn không chạy được

1. Xóa thư mục `target/`
2. Xóa thư mục `.m2/repository` (nếu cần)
3. Chạy `mvn clean install -U` (force update dependencies)
4. Kiểm tra logs chi tiết trong console
5. Đảm bảo IDE đã index đúng project

