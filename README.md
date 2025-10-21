# Website Quản lý điểm (v3)

Hệ thống gồm Backend (Express + MongoDB) và Frontend (React Vite).

## Chạy nhanh (Docker)
1. Sao chép `backend/.env.example` -> `backend/.env` và chỉnh `MONGO_URI`/`JWT_SECRET` nếu cần.
2. Chạy: `docker-compose up --build`
3. Backend: http://localhost:5000
   Frontend: http://localhost:5173

## Tài khoản mẫu (seed)
Sau khi chạy `npm run seed` trong backend (nếu chạy local), sẽ có:
- parent@example.com / password123 (role: parent)
- teacher@example.com / password123 (role: teacher)
- admin@example.com / password123 (role: admin)

## Ghi chú
- Đây là bản mẫu dành cho phát triển; để deploy production hãy thêm HTTPS, cookie httpOnly cho token, input validation, rate-limiting, v.v.
