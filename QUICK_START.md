# 🚀 Hướng Dẫn Chạy Nhanh

## Bước 1: Cài đặt Dependencies
```bash
pip install -r requirements.txt
```

## Bước 2: Cấu hình Database
1. Đảm bảo MySQL đã được cài đặt và đang chạy
2. Cập nhật file `config.env` với thông tin MySQL của bạn:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=programming_learning
DB_PORT=3306
```

## Bước 3: Setup Database
```bash
python setup_database.py
```

## Bước 4: Chạy Backend
```bash
python app.py
```
Server sẽ chạy tại `http://localhost:5000`

## Bước 5: Mở Frontend
Mở file `index.html` trong trình duyệt web

## Bước 6: Test (Tùy chọn)
```bash
python test_backend.py
```

## 🎯 Kết quả mong đợi:
- ✅ Backend API chạy tại http://localhost:5000
- ✅ Database MySQL được tạo với đầy đủ bảng
- ✅ Frontend có thể đăng ký/đăng nhập
- ✅ Hệ thống học lập trình kéo thả hoạt động
- ✅ Hệ thống điểm và huy hiệu hoạt động

## 🔧 Troubleshooting:
- **Lỗi kết nối MySQL**: Kiểm tra MySQL đã chạy và thông tin trong `config.env`
- **Lỗi import modules**: Chạy `pip install -r requirements.txt`
- **Lỗi CORS**: Backend đã được cấu hình CORS cho frontend
