# Script test chức năng tìm kiếm
# Sử dụng: .\test-search.ps1

$baseUrl = "http://localhost:8080"
$email = Read-Host "Nhập email để đăng nhập"
$password = Read-Host "Nhập mật khẩu" -AsSecureString
$passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))

Write-Host "`n=== Đang đăng nhập... ===" -ForegroundColor Cyan

# Đăng nhập để lấy token
$loginBody = @{
    email = $email
    password = $passwordPlain
    rememberMe = $false
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/api/auth/login" `
        -Method POST `
        -ContentType "application/json" `
        -Body $loginBody

    $token = $loginResponse.token
    Write-Host "✓ Đăng nhập thành công!" -ForegroundColor Green
    Write-Host "Token: $($token.Substring(0, 50))..." -ForegroundColor Gray
    
    $headers = @{
        "Authorization" = "Bearer $token"
    }

    Write-Host "`n=== Bắt đầu test tìm kiếm ===" -ForegroundColor Cyan

    # Test 1: Tìm kiếm tất cả
    Write-Host "`n1. Test tìm kiếm tất cả (query: 'gym')" -ForegroundColor Yellow
    $query = Read-Host "Nhập từ khóa tìm kiếm (mặc định: gym)" 
    if ([string]::IsNullOrWhiteSpace($query)) { $query = "gym" }
    
    $queryEncoded = [uri]::EscapeDataString($query)
    $searchUrl = "$baseUrl/api/search?query=$queryEncoded&limit=10"
    Write-Host "URL: $searchUrl" -ForegroundColor Gray
    
    try {
        $result = Invoke-RestMethod -Uri $searchUrl -Method GET -Headers $headers
        Write-Host "✓ Kết quả tìm kiếm:" -ForegroundColor Green
        Write-Host "  - Posts: $($result.posts.Count)" -ForegroundColor White
        Write-Host "  - Users: $($result.users.Count)" -ForegroundColor White
        Write-Host "  - Hashtags: $($result.hashtags.Count)" -ForegroundColor White
        
        if ($result.posts.Count -gt 0) {
            Write-Host "`n  Ví dụ Post:" -ForegroundColor Cyan
            $result.posts[0] | ConvertTo-Json -Depth 3 | Write-Host -ForegroundColor Gray
        }
        if ($result.users.Count -gt 0) {
            Write-Host "`n  Ví dụ User:" -ForegroundColor Cyan
            $result.users[0] | ConvertTo-Json -Depth 2 | Write-Host -ForegroundColor Gray
        }
        if ($result.hashtags.Count -gt 0) {
            Write-Host "`n  Ví dụ Hashtag:" -ForegroundColor Cyan
            $result.hashtags[0] | ConvertTo-Json -Depth 2 | Write-Host -ForegroundColor Gray
        }
    }
    catch {
        Write-Host "✗ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
        Write-Host $_.Exception.Response.StatusCode -ForegroundColor Red
    }

    # Test 2: Tìm kiếm bài viết
    Write-Host "`n2. Test tìm kiếm bài viết (type=POST)" -ForegroundColor Yellow
    $postQuery = Read-Host "Nhập từ khóa (mặc định: workout)"
    if ([string]::IsNullOrWhiteSpace($postQuery)) { $postQuery = "workout" }
    
    $postQueryEncoded = [uri]::EscapeDataString($postQuery)
    $postSearchUrl = "$baseUrl/api/search?query=$postQueryEncoded&type=POST&limit=5"
    Write-Host "URL: $postSearchUrl" -ForegroundColor Gray
    
    try {
        $postResult = Invoke-RestMethod -Uri $postSearchUrl -Method GET -Headers $headers
        Write-Host "✓ Tìm thấy $($postResult.posts.Count) bài viết" -ForegroundColor Green
        if ($postResult.posts.Count -gt 0) {
            $postResult.posts[0] | ConvertTo-Json -Depth 3 | Write-Host -ForegroundColor Gray
        }
    }
    catch {
        Write-Host "✗ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
    }

    # Test 3: Tìm kiếm người dùng
    Write-Host "`n3. Test tìm kiếm người dùng (type=USER)" -ForegroundColor Yellow
    $userQuery = Read-Host "Nhập từ khóa (mặc định: test)"
    if ([string]::IsNullOrWhiteSpace($userQuery)) { $userQuery = "test" }
    
    $userQueryEncoded = [uri]::EscapeDataString($userQuery)
    $userSearchUrl = "$baseUrl/api/search?query=$userQueryEncoded&type=USER&limit=10"
    Write-Host "URL: $userSearchUrl" -ForegroundColor Gray
    
    try {
        $userResult = Invoke-RestMethod -Uri $userSearchUrl -Method GET -Headers $headers
        Write-Host "✓ Tìm thấy $($userResult.users.Count) người dùng" -ForegroundColor Green
        if ($userResult.users.Count -gt 0) {
            $userResult.users[0] | ConvertTo-Json -Depth 2 | Write-Host -ForegroundColor Gray
        }
    }
    catch {
        Write-Host "✗ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
    }

    # Test 4: Tìm kiếm hashtag
    Write-Host "`n4. Test tìm kiếm hashtag (type=HASHTAG)" -ForegroundColor Yellow
    $hashtagQuery = Read-Host "Nhập từ khóa hashtag (mặc định: fitness)"
    if ([string]::IsNullOrWhiteSpace($hashtagQuery)) { $hashtagQuery = "fitness" }
    # URL encode (bao gồm cả ký tự #)
    $hashtagQueryEncoded = [uri]::EscapeDataString($hashtagQuery)
    
    $hashtagSearchUrl = "$baseUrl/api/search?query=$hashtagQueryEncoded&type=HASHTAG&limit=5"
    Write-Host "URL: $hashtagSearchUrl" -ForegroundColor Gray
    
    try {
        $hashtagResult = Invoke-RestMethod -Uri $hashtagSearchUrl -Method GET -Headers $headers
        Write-Host "✓ Tìm thấy $($hashtagResult.hashtags.Count) hashtags" -ForegroundColor Green
        if ($hashtagResult.hashtags.Count -gt 0) {
            $hashtagResult.hashtags[0] | ConvertTo-Json -Depth 2 | Write-Host -ForegroundColor Gray
        }
    }
    catch {
        Write-Host "✗ Lỗi: $($_.Exception.Message)" -ForegroundColor Red
    }

    Write-Host "`n=== Hoàn thành test! ===" -ForegroundColor Green
}
catch {
    Write-Host "✗ Lỗi đăng nhập: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Chi tiết: $($_.Exception.Response)" -ForegroundColor Red
}

