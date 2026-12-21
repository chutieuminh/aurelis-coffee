# Aurelis Coffee — GitHub Pages Demo

## 1. Cài đặt
Sao lưu dự án, giải nén ZIP rồi chép toàn bộ thư mục `.github` và `frontend` vào thư mục gốc dự án Aurelis Coffee đang có. Chọn ghi đè file khi được hỏi. Không xóa các file khác. Không cần chép hoặc sửa SQL, Backend hay database.

Bản demo đi kèm 30 sản phẩm, 8 danh mục, 4 chi nhánh, size/topping và 9 đường dẫn ảnh thương hiệu lấy từ dữ liệu SQL khởi tạo và thư mục uploads. Các liên kết ảnh sản phẩm và chi nhánh trong SQL ban đầu chưa có giá trị. Không thể xác định chính xác ảnh tương ứng chỉ từ tên file ngẫu nhiên. Bước 2 giúp lấy đúng dữ liệu hiện tại, bao gồm liên kết ảnh.

## 2. Lấy đúng dữ liệu đang có trong MySQL (khuyên dùng)
- Khởi động MySQL hiện hữu. KHÔNG chạy lại file SQL vì file này có lệnh DROP DATABASE.
- Chạy Backend bằng Terminal 1 (tại thư mục gốc):
  ```powershell
  cd backend
  npm run dev
  ```
  Dùng file backend/.env local của anh (không đưa lên Git).
- Mở Terminal 2 tại thư mục gốc:
  ```powershell
  cd frontend
  node scripts/export-demo.mjs
  node scripts/prepare-demo-assets.mjs
  ```
- Script thứ nhất gọi API đọc công khai trên localhost:5000, lưu danh mục, sản phẩm, size, topping, chi nhánh, đường dẫn ảnh và hình ảnh thương hiệu vào frontend/public/demo-data.json. Nó không xuất users, password_hash, token, khách hàng, đơn hàng hay thanh toán. Kiểm tra số sản phẩm/chi nhánh có ảnh trong kết quả. Nếu thiếu ảnh trong chính MySQL, cần bổ sung ảnh trên trang Admin local rồi xuất lại.
- Script thứ hai sao chép ảnh đã được snapshot tham chiếu từ backend/uploads sang frontend/public/uploads để xem thử. Không cần commit bản sao frontend/public/uploads; Actions tự sao chép lại. Nếu script báo ENOENT, kiểm tra ảnh gốc còn trong backend/uploads.
- Nếu chưa chạy được Backend, có thể bỏ bước xuất và sử dụng snapshot SQL mẫu đi kèm; ảnh thương hiệu vẫn được chuẩn bị, ảnh sản phẩm/chi nhánh dùng fallback cũ của app. Đây không phải bản chụp MySQL đang chạy.

## 3. Đẩy lên GitHub
Tại thư mục gốc:
```powershell
git add .github/workflows/deploy.yml frontend/scripts frontend/public/demo-data.json frontend/src/api/axiosClient.js frontend/src/api/demoAdapter.js frontend/src/context/AuthContext.jsx frontend/src/services/brandingService.js frontend/src/utils/assetUrl.js frontend/src/pages/customer/ReservationPage.jsx frontend/src/main.jsx frontend/vite.config.js
git status
git commit -m "Add static catalogue demo for GitHub Pages"
git push origin main
```

Kiểm tra các ảnh công khai trong backend/uploads đã được theo dõi bằng git ls-files backend/uploads. Nếu thiếu file ảnh được snapshot tham chiếu, thêm riêng file ảnh đó vào Git trước khi push. Không thêm file .env, thông tin đăng nhập, dữ liệu khách hàng hoặc uploads riêng tư. Với repository công khai, tất cả dữ liệu được commit đều có thể bị xem.

Trong repository chutieuminh/aurelis-coffee, Settings > Pages > Source phải là GitHub Actions. Mở Actions và đợi Deploy Frontend thành công. Đường dẫn: https://chutieuminh.github.io/aurelis-coffee/
Demo dùng HashRouter để tải lại trang con không bị 404; URL như /aurelis-coffee/#/menu.

## 4. Phạm vi
- Bản Pages hiển thị trang chủ, thực đơn, lọc/tìm kiếm, chi tiết sản phẩm, size/topping, ảnh thương hiệu, cửa hàng, câu chuyện và giỏ hàng phía trình duyệt.
- Chỉ đọc dữ liệu snapshot. Đăng nhập, tạo đơn, thanh toán, gửi đặt bàn và Admin/POS/Barista thật không hoạt động trên Pages; adapter chặn các API không hỗ trợ và thao tác ghi. Trang đặt bàn cũng không gửi mailto trong demo.
- Chạy local npm run dev vẫn dùng Axios thật và MySQL qua Backend. GitHub Actions đặt VITE_DEMO_MODE=true khi build.
- Không thay đổi cơ sở dữ liệu. Cập nhật snapshot bằng cách chạy lại bước 2 rồi commit/push.
- Gói này không chứa hình ảnh mới hoặc node_modules; ảnh gốc vẫn nằm ở dự án anh.

## 5. Kiểm tra
- Chạy npm install (nếu chưa có thư viện), sau đó có thể test demo local bằng PowerShell:
  ```powershell
  $env:VITE_DEMO_MODE="true"
  npm run dev
  ```
  Chạy tại frontend sau khi prepare-demo-assets.mjs. Để trở lại local thật, dừng Vite, chạy Remove-Item Env:VITE_DEMO_MODE rồi npm run dev.
- Đã kiểm tra logic adapter, xuất snapshot bằng API giả lập và sao chép ảnh từ file dự án. Chưa chạy được build React hoàn chỉnh trong môi trường kiểm tra vì npm thiếu dependency trong cache và không truy cập registry. Vui lòng xác minh log Actions sau push.
