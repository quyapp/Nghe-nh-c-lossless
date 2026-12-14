QUYMUSIC AI – B&O-INSPIRED SOUND ENGINE FOR SONY XB43
=====================================================

CẤU TRÚC
- index.html: giao diện PWA
- style.css: giao diện responsive cho iPhone
- app.js: phát nhạc local và chuỗi DSP Web Audio API
- sw.js: cache ứng dụng để chạy offline
- manifest.webmanifest: cấu hình PWA
- icon-192.png, icon-512.png: biểu tượng ứng dụng

CÁCH ĐƯA LÊN GITHUB PAGES
1. Giải nén ZIP.
2. Tạo repository GitHub mới.
3. Upload TOÀN BỘ các file bên trong thư mục (không upload file ZIP thay cho mã nguồn).
4. Vào Settings > Pages.
5. Chọn Deploy from a branch > main > /(root) > Save.
6. Mở URL HTTPS do GitHub Pages cấp trên Safari iPhone.
7. Chờ trang tải xong; mở Share > Add to Home Screen > Add.
8. Mở ứng dụng từ màn hình chính. Mở một lần khi có mạng để Service Worker cache các file.
9. Sau đó có thể mở ứng dụng offline. Chọn “Thêm nhạc” để duyệt tệp trong ứng dụng Tệp (Files).

CÁCH DÙNG
- Kết nối iPhone với Sony SRS-XB43 bằng Bluetooth trong Cài đặt iOS.
- Mở QuyMusic AI, chọn tệp âm thanh.
- Nhấn Play. Điều chỉnh âm lượng và các thanh DSP.
- Hỗ trợ các định dạng mà trình duyệt iOS giải mã được; MP3, AAC/M4A và WAV thường tương thích tốt. FLAC tùy phiên bản iOS/WebKit và codec hỗ trợ.
- Tệp nhạc được chọn từ Files không được sao chép vào cache ứng dụng; cần chọn lại khi muốn phát ở phiên sử dụng sau.

GIỚI HẠN KỸ THUẬT QUAN TRỌNG
- Đây là DSP thực tế dựa trên Web Audio API: high-pass, low shelf, peaking EQ, high shelf, compressor, stereo crossfeed/width và limiter.
- “AI Clean” hiện là nhãn điều khiển bộ lọc DSP giảm vùng low-mid đục; không phải mô hình AI học máy khử nhiễu.
- “Detail” là high-shelf EQ tinh tế; không thể tái tạo dữ liệu đã mất trong bản ghi.
- Không truy cập được âm thanh của Spotify/YouTube hay các ứng dụng khác trên iPhone. Chỉ xử lý âm thanh phát trong ứng dụng.
- Không thay đổi firmware hoặc DSP nội bộ của Sony XB43.
- PWA phải được tải/cài lần đầu qua HTTPS. Sau khi cache hoàn tất, phần giao diện và DSP chạy offline.
- Hiệu quả phụ thuộc bản nhạc, codec, âm lượng, vị trí loa và phòng nghe. Tránh tăng âm lượng quá cao.

LƯU Ý VỀ CHẤT ÂM
Preset khởi điểm là cân bằng và bảo thủ. Hãy nghe ở âm lượng vừa phải; nếu treble gắt, giảm Detail; nếu bass ù, giảm Bass. Không có EQ chung nào tối ưu cho mọi bản nhạc.
