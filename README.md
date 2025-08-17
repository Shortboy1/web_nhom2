# 🎯 Học Lập Trình Kéo Thả Cho Trẻ

Ứng dụng web học lập trình kéo thả (drag-and-drop) sử dụng Blockly cho trẻ em.

## 🚀 Cách Chạy Ứng Dụng

### 1. Cài đặt Dependencies
```bash
pip install -r requirements.txt
```

### 2. Cấu hình MySQL
- Đảm bảo MySQL đã được cài đặt và đang chạy
- Cập nhật thông tin kết nối trong file `config.env`:
  ```
  DB_HOST=localhost
  DB_USER=root
  DB_PASSWORD=your_mysql_password
  DB_NAME=programming_learning
  DB_PORT=3306
  ```

### 3. Chạy Ứng Dụng
```bash
python app.py
```

### 4. Truy cập Ứng Dụng
Mở trình duyệt và truy cập: `http://localhost:5000`

## 📁 Cấu Trúc File

- `app.py` - Backend Flask server
- `database.py` - Database connection và operations
- `database.sql` - Schema database MySQL
- `index.html` - Frontend giao diện
- `main.js` - JavaScript logic
- `main.css` - CSS styling
- `config.env` - Cấu hình database và Flask

## 🔧 Tính Năng

- ✅ Đăng ký/Đăng nhập người dùng
- ✅ Học lập trình kéo thả với Blockly
- ✅ Hệ thống điểm và huy hiệu
- ✅ Bài học theo lớp
- ✅ Lưu và quản lý dự án
- ✅ Chạy code JavaScript

## 🎮 Cách Sử Dụng

1. **Đăng ký tài khoản mới** hoặc **Đăng nhập**
2. **Chọn bài học** từ danh sách
3. **Kéo thả các khối** để tạo chương trình
4. **Chạy code** để xem kết quả
5. **Lưu dự án** để sử dụng sau

## 🛠️ Troubleshooting

### Lỗi kết nối MySQL
- Kiểm tra MySQL service đang chạy
- Kiểm tra password trong `config.env`
- Đảm bảo user có quyền tạo database

### Lỗi "Failed to fetch"
- Kiểm tra Flask app đang chạy trên port 5000
- Đảm bảo CORS được cấu hình đúng
- Kiểm tra session cookies

## 📝 API Endpoints

- `POST /api/register` - Đăng ký
- `POST /api/login` - Đăng nhập
- `POST /api/logout` - Đăng xuất
- `GET /api/lessons` - Lấy danh sách bài học
- `POST /api/run-code` - Chạy code
- `GET /api/user/current` - Thông tin user hiện tại
- `GET /api/user/badges` - Huy hiệu của user
