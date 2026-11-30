# Phòng game

Trang tổng hợp các trò chơi chạy thẳng trong trình duyệt, dùng được ngoại tuyến (PWA).

- `rubik/`: Luyện Rubik 20 giây (công thức CFOP, bấm giờ, ôn tập, giải khối thật bằng camera)
- `xiangqi/`: Cờ tướng (đấu máy nhiều mức, 2 người, học cờ, giải thế cờ)
- `caro/`: Caro 15x15 (đấu máy, 2 người, học các đòn đôi, giải thế cờ)
- `chess/`: Cờ vua đủ luật (nhập thành, bắt tốt qua đường, phong cấp), đấu máy 5 mức, 2 người, học luật, 9 khai cuộc, 100 thế chiếu bí
- `tycoon/`: Cờ tỷ phú bàn 3D (3 góc nhìn) bản đồ Việt Nam (mua đất, xây nhà, đấu giá, thế chấp, nhà tù, thẻ; đấu 1–3 máy, 2–4 người một máy, trao đổi đất, học chơi)
- `tala/`: Tá lả (Phỏm) 52 lá: đấu 1–3 máy, ăn bài, hạ phỏm, gửi bài, ù, tính điểm nhiều ván, học chơi

Bật GitHub Pages (Settings, Pages, nhánh `main`, thư mục `/ (root)`) rồi mở địa chỉ trang. Trên điện thoại, chọn "Thêm vào Màn hình chính".

## Cờ tỷ phú — bản mới (v12)
- iPad xoay ngang/dọc tự vừa khung; chạm ra ngoài tự đóng bảng Tài sản/Trao đổi/thẻ ô.
- Gợi ý nâng cấp nhà (⬆ trên ô, dòng 💡 giữa bàn, chấm ở nút Tài sản).
- HUD: số ô, tổng tài sản, chấm màu các khu đang sở hữu. Trang chủ hub hiện tóm tắt ván đang dở.
- Trao đổi: nút chọn, nút tiền nhanh 10–500, máy báo trước có đồng ý không và cần bù bao nhiêu.

## Cờ tỷ phú — giao diện v14
- Quân cờ nhân vật (nón lá, mũ lưỡi trai, mũ chóp, vương miện) có đổ bóng, nhảy/nhún kèm bóng co giãn.
- Nhà 2 tầng mái xanh, khách sạn tháp 5 tầng sáng đèn, biệt thự chủ mái theo màu người chơi; tất cả vẽ SVG gradient + bóng đổ.
- Bàn có độ dày, bóng đổ xuống nền, phản chiếu ánh sáng và vùng giữa lõm.

## v15
- Trao đổi (Cờ tỷ phú): cửa sổ cuộn được trọn vẹn; ô nhập số tiền gõ trực tiếp (tự giới hạn theo số tiền hiện có), kèm nút nhanh và ±10.
- Đã kiểm tra trang chủ: 6 thẻ game mở đúng, có nút quay về, chạy offline.
