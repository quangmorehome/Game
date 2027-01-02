# Hoành Tâm Điện

Trang tổng hợp các trò chơi chạy thẳng trong trình duyệt, dùng được ngoại tuyến (PWA).

- `rubik/`: Rubik (công thức CFOP, bấm giờ, ôn tập, giải khối thật bằng camera)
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

## v16 — Tá lả thiết kế lại (kiểu Zing)
- Bàn 4 chỗ có avatar, ví xu, mức cược/điểm; bài đã đánh xếp trước mặt từng người; xu bay khi thắng/thua; bảng xu, ví, danh hiệu.
- Xếp bài: Tự động hoặc Thủ công (kéo thả lá vào nhóm, chọn nhiều + Nhóm / Tách). Hạ bài theo nhóm bạn đã xếp (nhóm sai không tính); kéo lá lên bàn để đánh.
- Bố cục riêng cho máy tính, tablet, điện thoại dọc và ngang; lưu/khôi phục ván (td.save2).

## v17 — Binh xập xám (mới)
- Mậu binh 2–4 người: chia 13 lá, xếp 3 chi (3-5-5), xu cược, ví xu, avatar như Tá lả.
- Máy xếp sẵn cách tốt nhất; đổi chỗ lá bằng chạm-chạm hoặc kéo thả; nút Tự động / Thủ công / Bài gốc. Cảnh báo binh lủng bằng viền đỏ.
- Có thưởng chi (xám cô, cù lũ, tứ quý, thùng phá sảnh), sập hầm, sập làng, binh lủng và mậu binh (Rồng cuốn, Sảnh rồng, cùng màu, lục phé bôn, 3 sảnh, 3 thùng).
- Học chơi: luật, thứ hạng bài, tính điểm, mẹo và công cụ xếp thử 13 lá. Lưu ván và ví xu (bx.save, bx.wallet).
- Tá lả/Binh: màu xu dễ đọc hơn ở giao diện sáng.

## v18 — Nút "⟳ Kiểu khác"
- Tá lả: khi bài có nhiều cách gom phỏm, bấm để chuyển qua lại giữa các cách (hiện số cách, hạ bài theo cách đang chọn). Bài chỉ có một cách thì nút mờ.
- Binh xập xám: chuyển giữa tối đa 8 kiểu xếp hợp lệ khác nhau (mỗi kiểu một "dáng" 3 chi), nút nằm cạnh "So bài".

## v19 — Binh xập xám kiểu Zing
- Bàn 4 chỗ quanh (máy trái/trên/phải, bạn ở dưới); điện thoại tự đổi sang bố cục gọn.
- Lật bài từng chi (đầu → giữa → cuối) kèm điểm +/− chi, banner Sập hầm / Sập làng / Binh lủng / Mậu binh.
- Đồng hồ xếp bài (tắt/30/60/90 giây), hết giờ máy tự xếp và so bài.
- Phòng cược (6 mức), Nhiệm vụ Idol hằng ngày, Thành tích và Danh hiệu trong Menu.

## v20 — Sudoku và Ô ăn quan
- Sudoku: 4 mức khó (tạo đề có đúng một đáp án, chấm độ khó bằng suy luận), ghi chú, gợi ý có giải thích, báo lỗi, ván hôm nay, kỷ lục, phần học kỹ thuật.
- Ô ăn quan: đấu máy 4 mức hoặc 2 người, hoạt cảnh rải quân, gợi ý, đi lại, tùy chọn luật quan non.

## v21 — Tá lả, Binh xập xám
- Tá lả: "Kiểu khác" luôn có nhiều cách (đổi tổ hợp phỏm và các cặp bài chờ ăn); điện thoại không còn tràn (bài tự co vừa hàng, ghế gọn); thủ công chọn nhiều lá, chuyển phỏm sang nhóm khác; hạ phỏm ở lá chốt, báo chốt, ăn chốt (+4 điểm), ăn tối đa 3 lá, đền làng.
- Binh xập xám: tính xì (mỗi Át 4 chi, so từng cặp), nhân sập 2/3/4 theo số nhà bị sập; bật/tắt ở Tùy chọn.

## v22 — Caro, Rubik, Cờ tướng, Cờ tỷ phú, Binh xập xám
- Caro: bàn 15, 19, 25, 35 hoặc vô hạn (tự mở rộng khi đánh gần mép, kéo và thu phóng bàn).
- Rubik, tab "Luyện giải": Cross đáy, XCross (chọn khe), Bịt mắt (che khối, ghi nhớ chữ Speffz, kiểm tra); có lời giải ngắn nhất cho Cross và XCross.
- Cờ tướng: thêm Cờ úp (quân úp đi theo vị trí, đi xong thì lật; máy đoán quân úp).
- Cờ tỷ phú: xúc xắc ở giữa bàn, chạm là tung.
- Binh xập xám: 13 lá nằm lộn xộn ở hàng dưới để tự xếp lên từng chi (Tự động nếu muốn); "Kiểu khác" chỉ còn tối đa 5 kiểu mạnh; tên gọi ngoài đời (sảnh thủ, chọt chọt, ba đao, ba vịt bắn, tứ phé quỳ, tứ phé bắn, tàng hình).

## v24 — Cờ vua 3D, Cờ tỷ phú
- Cờ vua: vẽ lại quân (hình dáng Staunton, khối 3D, đổ bóng) và bàn gỗ.
- Cờ tỷ phú: thêm tùy chọn "Luật xây nhà" trong Menu (Cơ bản hoặc Đứng đất: phải đứng trên ô của bộ mới xây 1 tầng, mỗi lần đứng 1 tầng); giữa bàn có bảng tiền người chơi, nhật ký và nhắc luật, xúc xắc vẫn ở giữa; thẻ người chơi gọn hơn trên iPhone.

## v25
- Binh xập xám: nút ⇅ Giữa↔Cuối / ⇅ Đầu↔Giữa để đổi hàng chi khi xếp thủ công; nút ✨ Sáng bài (bật/tắt) làm sáng các lá tạo được thùng (vàng) hoặc sảnh (xanh dương), cả hai (xanh lá) với lá đang chạm.
- Cờ tỷ phú: trao đổi hiển thị rõ "máy đồng ý khi bạn đưa/nhận ... tr" (sửa lỗi nút bù tiền ra số âm ở chế độ khó); bàn cờ lấp đầy khung hơn trên màn hình dọc.
- Binh xập xám: bảng xếp bài nổi cỡ lớn (iPad/iPhone/ngang), chốt xong lá bay về bàn chính; khay xếp sẵn bộ mạnh nhất trước; thông báo mậu binh; so từng chi kèm tiền từng chi, thông báo bắt sập/sập liên đới rồi tính xì; chạm ô trống để đặt lá.
- Tá lả: lá bài bay về vị trí khi bốc, đánh, ăn, xếp.
- Cờ vua & Cờ tướng: nhấc–kéo–thả quân (vẫn bấm hai lần được). Logo thẻ Cờ vua ngoài trang chủ vẽ lại 3D.

## v26
- Binh xập xám: luật tính tiền – mỗi chi thua = 1 chi; bắt sập 1 nhà 3×2=6 chi, 2 nhà 3×3=9 chi mỗi nhà, 3 nhà 3×4=12 chi mỗi nhà (áp dụng luôn, không phụ thuộc tuỳ chọn xì; xì tính riêng). Thưởng bộ đặc biệt vẫn giữ.
- Binh xập xám: sau khi chốt, bài của cả 4 nhà xếp chồng nhỏ trên bàn chung để lật từng chi; ba nút đổi chi gộp thành một nút xoay "⟳ Đổi chi".

## v27
- Binh xập xám: 4 người về 4 cạnh bàn (kể cả iPhone/iPad dọc); lật từng chi của cả 4 nhà, bài của bạn cũng úp rồi lật cùng.

## v28
- Binh xập xám: xoay ngang (iPad/iPhone) đủ 4 cạnh bàn, hiện bài xếp chồng của cả 4 nhà; bài to hơn trên iPhone.
- Icon đổi chỗ nằm giữa chi đầu–giữa và giữa–cuối; mũi tên chỉ hướng bắt sập.
- Xì tính riêng (không nhân sập): nhà không xì thua 4 chi, dư xì +4 chi mỗi xì.
- Đổi tên "Sám ba đao", thêm cách gọi thùng một chọt, hai phé quỳ, hai phé bắn, sảnh sám, cù sám sám…
- Xếp tự động mạnh hơn (+0,36 chi/ván so với bản trước).

## v29
- Sudoku: xoay ngang vừa màn hình, ô đều nhau kể cả hàng/cột trống.
- Cờ caro: full màn hình (bàn chiếm toàn bộ, tùy chọn thành ngăn kéo lên), bàn vô hạn không viền, kéo tay tự do.
- Tá lả: 4 người ở 4 cạnh, bài đánh ra và phỏm nằm giữa bàn chung, chạm lá sáng để ăn.
- Cờ tỷ phú: điện thoại dùng bố cục toàn màn hình, nút hành động giữa bàn, thông báo không đè ô cờ, bàn phẳng chữ nhật lấp đầy khung dọc.

## v31
- Binh xập xám: tiền tính bằng đồng, mức thấp nhất 1.000đ (phòng 1.000 / 2.000 / 5.000 / 10.000 / 50.000 / 100.000 mỗi chi); ví cũ tự nhân 10 khi mở lại.
- Thêm cách gọi "Năm vịt" (chi cuối thú, chi giữa thú, chi đầu đôi).

## v32
- Game mới: Line 98 (bàn 9×9, 7 màu, ăn từ 5 bóng, xem trước 3 bóng, đi lại, kỷ lục, lưu ván dở).

## v33
- Game mới: Poker Texas Hold'em đấu 1–3 máy (3 mức khó), mù, theo/tố/tất tay, pot phụ, tiền đồng, 5 mức cược.

## v34 – Chơi online (Cờ tỷ phú)
- Tab "🌐 Online": tạo phòng → gửi link `?room=MÃ`; chủ phòng giữ ván, người vào gửi thao tác; chỗ trống do máy chơi; rớt mạng → máy chơi thay, vào lại cùng tên sẽ nhận lại ghế.
- Mạng: `net/net.js` + Trystero (WebRTC, `net/trystero.min.js`, giấy phép trong `net/TRYSTERO-LICENSE.txt`), signaling qua Nostr/MQTT công cộng, không cần máy chủ riêng. Thử cục bộ: thêm `?net=bc`.

## v35 – Chơi online: Cờ caro, Cờ vua, Cờ tướng
- Tab "🌐 Online" ở mỗi game: tạo phòng, gửi link `?room=MÃ`, 2 người (chủ phòng + người vào). Chủ phòng chọn đi trước/sau/ngẫu nhiên; ván mới đổi bên. Lớp phòng dùng chung: `net/room.js` (trên `net/net.js`).
- Cờ tướng online chỉ có biến thể chuẩn (không có cờ úp). Không có đi lại/gợi ý trong ván online.

## v36 – Poker online (2–4 người)
- Menu → "Chơi online với bạn bè". Chủ bàn giữ ván và chia bài; mỗi người chỉ nhận bài của mình (bài người khác chỉ lộ khi so bài). Chỗ trống do máy chơi; ai rớt mạng thì máy chơi thay, vào lại link sẽ nhận lại ghế. Chip riêng cho ván online (không đụng ví đơn). Tự sang ván mới sau ~9 giây.
- `net/room.js` hỗ trợ nhiều người (cfg.max).

## v37 – Binh xập xám online (2–4 người)
- Menu → tab Tùy chọn → "Chơi online với bạn bè". Chủ phòng chia bài; mỗi người tự xếp 3 chi rồi bấm So bài; bài người khác chỉ lộ khi cùng so. Chỗ trống do máy chơi; rớt mạng → máy xếp thay. Xu riêng cho ván online (không đụng ví đơn). Chủ phòng bấm "Ván tiếp theo".
- Sửa giao diện phòng (tên lớp riêng `rm*`, không đụng CSS của game).

## v38 – Tá lả online (2–4 người)
- Menu → Tùy chọn → "Chơi online với bạn bè". Chủ phòng giữ ván và chia bài; bài trên tay người khác được giấu tới lúc hạ bài. Ăn, bốc, đánh, Ù, gửi bài đều qua chủ phòng; cách xếp phỏm của mỗi người được gửi cho chủ phòng để hạ đúng nhóm đã xếp. Chỗ trống do máy chơi; rớt mạng → máy chơi thay. Xu riêng cho online.

## v39 – Binh: làm rõ luật xì
- Điểm xì mỗi nhà = 4 × (số xì − 1): 0 xì −4, 1 xì 0, từ con thứ 2 mỗi con +4; tiền xì từng cặp = chênh lệch (tổng vẫn cân). Sửa lời giải thích/nhãn kết quả cho đúng, bỏ câu cũ "tiền xì cũng nhân sập".

## v40 – Binh: tính lại xì
- Sám xì ở chi đầu = 15 chi, tứ quý xì ở chi cuối = 20 chi (chi giữa 40), tứ quý thường 4, thùng phá sảnh 5; các chi này nhân khi sập (1 nhà ×2, 2 nhà ×3, 3 nhà ×4).
- Tiền xì: mỗi nhà 1 xì hòa vốn, 0 xì −4, từ con thứ 2 mỗi con +4 (4 người: 4×chênh số xì/4 = chênh số xì mỗi cặp). Không nhân khi sập. Ví dụ tứ quý xì sập 1 nhà: (20+1+1)×2 + 4 = 48 chi.

## v41 – Binh: mậu binh vẫn tính xì
- Cặp có người báo mậu binh vẫn cộng/trừ tiền xì như bình thường (trước đây bị bỏ qua); bảng kết quả luôn hiện dòng xì.

- v42: Mạng online ổn định hơn — khách vào cả Nostr và MQTT cùng lúc (không chờ 7s), tăng số relay (Nostr 8, MQTT 4), thêm TURN dự phòng (openrelay), chống nhận trùng tin khi hai kênh cùng hoạt động, báo trạng thái khi chưa nối được.

- v43: Thêm Tiến lên miền Nam (2–4 người, đôi thông, chặt heo) và Sâm lốc (2–5 người, báo sâm/chặn sâm), có máy và online qua link. Lõi chung ở net/cg.js.

- v44: Trang chủ gom nhóm Game bài / Cờ / Giải trí, thẻ game gọn dạng hàng ngang, thanh lọc nhóm.

- v45: Online — nút chat/biểu cảm 💬 trong phòng (các game dùng Room), khách tự nối lại khi mất kết nối chủ phòng, cờ caro/vua/tướng cho đối thủ vào lại link để nối tiếp ván (phát lại nước đi).

- v46: Tiến lên/Sâm — tới trắng, tùy chọn luật (chặt heo, tới trắng, ván đầu), máy 3 mức Dễ/Thường/Khó, âm thanh WebAudio + rung + hiệu ứng chia/đánh bài.

- v47: Trang chủ có ô tìm game (không dấu cũng tìm được) và hàng 'Gần đây'.

- v48: Cờ tỷ phú — thêm bản đồ Thế giới và Hà Nội phố cổ (chọn khi bắt đầu, online do chủ phòng chọn), chat/biểu cảm 💬, khách tự nối lại khi mất kết nối, âm thanh (xúc xắc, tiền, thẻ, tù, xây nhà, thắng/thua) có công tắc.

- v49: Âm thanh + rung cho Tá lả, Binh, Poker (net/sfx.js, nút 🔊 góc trái dưới).
- v50: Game mới — Othello (máy 3 mức, 2 người, online có vào lại ván), 2048 (vuốt, đi lại, lưu ván), Dò mìn (3 cỡ, nhấn giữ cắm cờ, kỷ lục).

## v51 – Binh: sửa chi, mậu binh, đầu xì/đầu già, thứ tự sảnh; chủ phòng tải lại
- Số chi từng chi trên bàn/chi tiết đã nhân hệ số sập, nên cộng các chi + xì khớp đúng tổng (trước đây chỉ hiện chi thô, nhìn như sai).
- Mậu binh (3 sảnh, 3 thùng, sảnh rồng…) báo xong sẽ hiện đúng cách xếp hợp lệ (2 chi 5 lá là sảnh/thùng + chi đầu), không hiện cách xếp tạm của người chơi.
- Tên gọi thêm "đầu xì" / "đầu già" khi chi đầu là mậu thầu có Át / K.
- Thứ tự sảnh và thùng phá sảnh: 10-J-Q-K-A cao nhất, A-2-3-4-5 đứng thứ 2, còn lại theo lá cao.
- Chủ phòng tải lại trang vẫn chơi tiếp (Poker, Binh, Tá lả, Tiến lên, Sâm, Othello).

## v52 – Binh: kết quả của bạn dưới chân bàn + chi tiết từng đối thủ
- Ô "+N chi · tên gọi" của bạn nay nằm dưới bài như các máy; kèm dòng ăn/thua từng đối thủ (vd Máy 1 +8 chi · bắt sập ×2). Bảng Chi tiết cũng có dòng này cho từng người.

## v53 – Binh: bỏ công thức nhân sập khỏi phần diễn giải
- Thông báo/nhãn/hướng dẫn không còn chữ ×2 ×3 ×4; thông báo bắt sập ghi thẳng số chi mỗi nhà thua (vd "Máy 1 thua 9 chi"); hướng dẫn viết lại ví dụ cho dễ hiểu.

## v54 – Binh: dòng ăn/thua từng đối thủ chỉ tính chi, xì ghi riêng

## v55 – Binh: số chi từng chi là chi thô, bắt sập tính thêm sau
- Bàn/Chi tiết hiện đúng số chi ăn/thua từng chi (chưa nhân sập); phần bắt sập hiện riêng, rồi mới cộng xì ra tổng.

## v56 – Binh bảng đối đầu chi tiết + lịch sử ván; Khó (Tiến lên/Sâm) đếm bài; hiệu ứng thắng lớn
- Binh: bảng ăn/thua từng chi với từng đối thủ, bắt sập, xì, tổng; các ván gần đây.
- sfx.js: âm sập, jackpot, tick + mưa confetti (tôn trọng giảm chuyển động). Binh (lật từng chi, bắt sập, thắng ≥20 chi), Tá lả (thắng lớn), Poker (all-in, thắng lớn).
- cg.js: máy cấp Khó đếm bài đã ra và chặn bằng lá lớn nhất khi đối thủ sắp hết bài.

## v57 – Game mới: Xì dách
- Xì dách đấu nhà cái, 1–3 máy cùng chơi: xì bàn, xì dách, ngũ linh, quắc; ví riêng, hiệu ứng và âm thanh. Thêm thẻ vào nhóm Game bài.

## v58 – Tycoon chủ phòng tải lại, giao diện sáng/tối + cỡ chữ
- Tycoon: chủ phòng tải lại trang → thanh "Ván online đang dở · Tiếp tục"; khách tự nối lại và nhận lại ghế theo tên.
- net/ui.js + nút 🎨 ở trang chủ: Tự động/Sáng/Tối và cỡ chữ Nhỏ/Vừa/Lớn, áp dụng cho các trang nạp ui.js.

## v59 – Xì dách 2–20 người, ngồi quanh bàn
- Chơi 2–20 người (cả bạn), chỗ ngồi xếp quanh bàn tròn, nhà cái ở giữa; đông người tự dùng 2–3 bộ bài; chạm vào chỗ ngồi để xem bài (sau khi lộ). Máy chơi nhanh hơn khi đông người.

## v60 – Xì dách online + luân phiên cái
- Xì dách chơi online 2–20 người qua link (chủ phòng giữ ván, chỗ trống do máy chơi, mỗi lượt 25 giây rồi máy chơi thay, chủ phòng tải lại vẫn tiếp tục).
- Tuỳ chọn: nhà cái cố định hoặc luân phiên mỗi ván một người làm cái (tiền chuyển qua lại giữa cái và con).
- Room: số ghế chọn được đến max của game (defTotal mặc định).

## v61 – Game mới: Bầu cua tôm cá
- Đặt cược nhiều ô, lắc 3 xúc xắc có hiệu ứng, lịch sử, đặt lại ván trước, ví riêng.

## v62 – Trang Kiểm tra kết nối online (diag/)
- Đo STUN/NAT, 4 đường TURN, relay Nostr + MQTT, thử nối thật 2 thiết bị (độ trễ, trực tiếp hay qua TURN), sao chép báo cáo. Link ở trang chủ và ở màn hình phòng online.

### v63 – Xì dách: cướp cái, hạng mới, chỉnh cược
- Nút +/− chỉnh mức cược ngay trên màn chính (áp dụng từ ván sau).
- Chế độ **Cướp cái**: ai có bài cao nhất (hoặc xì) được cướp cái ván sau; bot tự cướp, người bấm "Cướp cái".
- Cái dằn tối thiểu 15 điểm, con 16 điểm; tối đa 7 lá.
- Hệ số: xì jack ×2, tam hoa ×3, xì bàn ×3, ngũ linh ×4, lục linh ×6, thất linh ×10, tam hoa xì ×15.
- Soát lại chính tả menu và luật chơi.

### v64 – Line 98: bóng 3D, di chuyển mượt
- Bóng có highlight, viền sáng, đổ bóng dưới ô; nảy khi chọn (bóng co giãn theo).
- Di chuyển bằng requestAnimationFrame, tăng/giảm tốc, nhún nhẹ; bóng mới nở có độ nảy; bóng "sắp tới" nhấp nhô.
- Ăn bóng có hiệu ứng nổ tia sáng.

### v65 – Line 98: âm thanh, gợi ý, combo
- Âm thanh (chọn, di chuyển, ăn, ăn nhiều, hết ván) + nút 🔊 bật/tắt.
- Nút 💡 gợi ý nước ăn nhiều bóng nhất (chọn sẵn bóng, viền xanh ô đích).
- Combo: ăn liên tiếp nhiều nước, mỗi nước thêm +0,5 hệ số điểm; thông báo "Ăn N bóng!".

### v66 – Line 98: chế độ, bóng đặc biệt, thống kê, giao diện, hoàn tác nhiều bước
- Chế độ: Cổ điển (7 màu), Dễ (5), Khó (8), Chạy đua 3 phút; kỷ lục riêng từng chế độ.
- Bóng cầu vồng (thay mọi màu) và bom (nổ 3×3 khi di chuyển) – bật/tắt được.
- Bảng ⚙: thống kê (số ván, combo dài nhất, ăn nhiều nhất), top 10; kiểu bóng (thủy tinh/kim loại/ngọc trai/kẹo); nền bàn (4 kiểu).
- Hoàn tác tối đa 20 nước.

### v67 – Bot Khó mạnh hơn, Bài cào 3 lá, Cờ cá ngựa
- Tiến lên/Sâm: bot cấp Khó chia bài thành ít bộ nhất rồi chọn nước đánh theo số lượt còn lại (thắng ~33–35% ván khi đấu 1 Khó + 3 Thường, cũ ~25%).
- Bài cào 3 lá: 2–9 người cùng bàn đấu nhà cái, ba cào ×3, 9 điểm ×2, so lá lớn khi bằng điểm.
- Cờ cá ngựa: 2–4 người, bot tự chơi (ưu tiên đá ngựa, về đích, xuất chuồng, tránh bị đá).

### v68 – Bài cào 3 lá và Cờ cá ngựa chơi online
- Dùng Room (net/room.js): chủ phòng giữ trạng thái, khách nhận bản nhìn riêng (Bài cào ẩn bài người khác); chỗ trống do máy chơi, người rời phòng thì máy chơi thay.
- Bài cào: 2–9 người, quá 30 giây ai chưa mở bài sẽ mở tự động. Cờ cá ngựa: 2–4 người, mỗi lượt 25 giây rồi máy đi thay; mỗi người thấy mình ở dưới bàn.
- Chặn nút 💬 chat đè lên nút bấm ở cuối trang.

### v69 – Cờ cá ngựa: vẽ lại bàn cờ chữ thập kiểu Ludo
- Bàn 15×15: 4 chuồng ở góc, đường đi chữ thập 52 ô theo chiều kim đồng hồ, đường về đích 5 ô + tam giác giữa; ô xuất phát có màu và ô ★ an toàn.
- Mỗi người luôn thấy chuồng mình ở góc dưới-trái. Ngựa chọn được nhấp nháy kèm vòng nét đứt báo ô sẽ đến.

### v70 – Tiến lên / Sâm: xếp người chơi quanh bàn trên màn hình rộng
- Màn hình ≥ 820×520 (máy tính, tablet ngang): bạn ở dưới, 1 đối thủ ở trên (2 người), trái–phải (3 người), trái–trên–phải (4 người), trái–2 góc trên–phải (5 người). Màn hình nhỏ giữ bố cục cũ.

### v71 – Bình xập xám: người chơi về hai bên bàn trên máy tính
- Bố cục desktop: đối thủ giữa ở trên, hai đối thủ còn lại ở hai bên (giữa chiều cao bàn), bạn ở dưới.

### v72 – Cờ cá ngựa làm lại theo kiểu Zing Play
- Luật Việt Nam: 2 xúc xắc, mỗi viên đi riêng một ngựa (chạm viên xúc xắc rồi chạm ngựa), ra 6 mới xuất chuồng, tung đôi được tung thêm (3 đôi liên tiếp mất lượt), đá ngựa, phải đi đúng số bước vào đích.
- Giao diện: 4 avatar ở 4 góc kèm tiến độ ngựa về đích và vòng đếm giờ, xúc xắc nổi có hiệu ứng lắc, ngựa ♞ nhấp nháy + vòng nét đứt báo ô đến; bàn tự co theo màn hình rộng.
- Online (2–4 người) đồng bộ theo luật mới.

### v73 – Bình xập xám: nút thao tác ở dưới bảng xếp bài trên máy tính
- Bảng xếp bài (màn ngang/máy tính): "Kiểu khác", "Xếp nốt 13 lá"… chuyển xuống dưới cùng như trên điện thoại thay vì nằm ở thanh trên.

- v74: Line 98 chỉnh hình ảnh: bóng di chuyển nhanh hơn (38ms/ô) và mượt hơn (ease sin), bóng nhỏ hơn, màu lì và tối hơn, nổi khối 3D và đổ bóng đậm hơn, bàn sáng xám hơn.

- v75: Line 98 đổi bảng màu bóng khác biệt rõ hơn (đỏ, vàng chanh, xanh lá, xanh dương, tím, hồng, ngọc, cam) và đưa các nút (gợi ý, đi lại, cài đặt, ván mới) xuống dưới, to hơn, dễ bấm.

- v76: Thay logo 20 game bằng ảnh do người dùng cung cấp (thư mục gameart/, giữ nguyên ảnh, chỉ thu về 512px WebP; Sudoku và 2048 giữ nền gốc). Khôi phục sw.js (bị rỗng từ v68, nên service worker không hoạt động) và thêm gameart vào danh sách lưu offline.

- v77: Logo phòng game mới (ảnh Hoành Tâm Điện, giữ nguyên ảnh, chỉ làm trong suốt viền trắng ngoài khung): icon cài màn hình chính (180/192/512/maskable), favicon, logo ở đầu trang và ảnh xem trước khi gửi link (og:image 1200x630).

- v78: Đổi tên "Phòng game" thành "Hoành Tâm Điện" (tiêu đề, tên shortcut, manifest, link xem trước, nút quay lại).

- v79: Rà lỗi giao diện 20 game x 7 cỡ màn hình (không lỗi JS). Sửa thanh tiêu đề Tiến lên bị cắt nút Menu trên điện thoại nhỏ. Thêm giữ màn hình sáng khi chơi (Wake Lock, tự xin lại khi quay lại tab).

- v80: Tiến lên/Sâm lốc viết lại giao diện kiểu ZingPlay: bàn nỉ, người chơi ngồi 4 cạnh ngược chiều kim đồng hồ (phải → trên → trái), xu + mức cược/điểm, trả tiền ngay khi chặt, người thua chỉ trả tối đa số xu đang có, nút Xếp bài (theo số/chất/bộ), Tự bỏ lượt, Tự đánh, Gợi ý, Rời bàn, nhận xu hỗ trợ. Tá lả: đổi chỗ ngồi ngược chiều kim đồng hồ, thêm Gợi ý và Tự động, Rời bàn, cân bằng tiền khi người thua hết xu, máy mặc định Vừa→Khó.

- v81: Bấm vào chip "Cược" ngay trên bàn để đổi mức cược (Tiến lên/Sâm: đổi vòng, áp dụng từ ván sau; Tá lả: mở Menu). Tá lả: lá gửi được hiện nhãn "Gửi"; đổi cược giữa ván không còn làm lệch tiền ván đang chơi.

- v82: Cờ tỷ phú đổi giao diện theo bản mẫu — tông kem + xanh ngọc lục bảo, khung bàn xanh, ô thẻ bo góc có dải màu dày hơn, giá chữ mono, khu trung tâm xanh nhạt, nút tung xúc xắc viền vàng, thẻ người chơi kem; máy (bot) dùng avatar robot steampunk (`gameart/tycoon-bot.webp`). Luật chơi/online giữ nguyên.
- v83: sửa chữ thẻ người chơi Cờ tỷ phú bị chìm trên nền kem khi điện thoại ở chế độ tối.
- v84: TURN openrelay.metered.ca đã chết (trang Kiểm tra báo 4/4 lỗi) → thay bằng freestun/freeturn công cộng; có thể thêm TURN riêng qua localStorage 'net.turn'; trang diag đo cùng danh sách.
- v85: trang Kiểm tra kết nối có ô nhập Metered.ca (tên app + API key) để dùng TURN riêng; net.js tự lấy thông tin TURN từ đó (hoặc DEFAULT_TURN_URL dùng chung).
- v86: Cờ tỷ phú bỏ thông báo nổi nền đen (che ô, trùng nhật ký giữa bàn).
- v87: Cờ tỷ phú khi âm tiền: bảng giữa bàn đổi thành 'Thế chấp / bán nhà' và 'Trao đổi đất'; 'Phá sản…' là nút nhỏ phải xác nhận; cho phép trao đổi đất khi đang nợ.
- v88: Online thêm kênh chuyển tiếp qua MQTT (net/net.js, backend 'rly'): tin nhắn game đi qua broker công cộng (emqx/hivemq/mosquitto/eclipse, tự viết client MQTT 3.1.1 + ghép gói) nên không phụ thuộc NAT/TURN — dùng được khác mạng, 4G, Wi‑Fi. Chạy song song với WebRTC P2P (nostr/mqtt), tự khử tin trùng. Thử: 2 trình duyệt riêng + broker cục bộ, một ván Tiến lên đủ ván, trạng thái khớp. Chưa thử broker công cộng thật.
- v89: bỏ các TURN công cộng đã chết khỏi mạng + trang kiểm tra (không còn dòng ✗ TURN gây hiểu nhầm); đo 4 broker MQTT.
- v90: Online bền hơn: quay lại từ nền / đổi mạng (visibilitychange, pageshow, online) → nối lại ngay kênh MQTT và khách tự nối lại chủ phòng; phát hiện socket chết ngầm sau 50s; ping 15s. Thử: broker khởi động lại giữa ván Tiến lên, ván vẫn tiếp tục, 2 bên khớp.
- v91: rà Poker/Xì dách/Bài cào: Poker thử 80 ván bot, tiền bảo toàn (side pot đúng); Poker tiêu đề ngắn '1k/2k' hết bị cắt; Bài cào hiện sẵn bàn (nhà cái + máy + bạn úp bài) trước khi chia.
- v92: Phòng chờ chung: nút 👥 ở trang chủ, nhập 'mã nhà' + tên để thấy ai đang online; khi chủ phòng mở phòng ở bất kỳ game nào, mọi người cùng mã nhà thấy lời mời có nút Vào (net/lobby.js, qua kênh MQTT). Tycoon đã có sẵn âm thanh, lưu/tiếp tục ván, bot nhiều mức nên không đổi.
- v93: Game mới **Liêng** (lieng/): 2–6 người, ante + tố/theo/úp như poker (giới hạn bởi người ít tiền nhất, không side pot), hạng Sáp > Liêng > Ảnh > điểm, bot, ví, online (host-authoritative, bài đối thủ ẩn). Thử: 60 ván bot bảo toàn tiền, 2 trình duyệt online qua MQTT 3 ván, khách không thấy bài chủ.
- v94: Liêng làm lại giao diện kiểu Zing: bàn oval, ghế quanh bàn theo chiều ngược kim đồng hồ (2–6 người), avatar + xu + chip cược trước mỗi ghế, nút D (cái), vòng thời gian, bài mình úp chạm để xem, Xếp bài, Tự động Xem/Úp, bảng Tố (1/2/5/10 cược hoặc Tất tay), Nhận xu, Rời bàn; bot dùng avatar robot. Luật theo bản phổ biến (không xác minh được luật chính thức của Zing).
- v95: Liêng: khi có người theo/tố chỉ cập nhật tiền, không chia lại hoạt ảnh bài; bot đi nhanh hơn (0,4–0,7s).
- v96: Liêng: chiều cao ghế cố định (hết nhảy bố cục), bài đối thủ lật to rõ khi so bài, bảng 'Kết quả ván' liệt kê bài + hạng + tiền từng người, dòng giải thích ai thắng nhờ hạng gì.

### v97 — Poker theo luật quốc tế (TDA) + thuật ngữ chuẩn + giao diện mới
- Luật: burn card trước Flop/Turn/River, chia bài từng lá bắt đầu từ bên trái Button, chip lẻ trao cho người thắng đầu tiên bên trái Button, short all-in (raise thiếu) không mở lại quyền Raise, uncalled bet được trả lại, Main pot/Side pot hiển thị.
- Thuật ngữ: Fold/Check/Call/Bet/Raise to/All-in, Pre-flop/Flop/Turn/River/Showdown, Button/SB/BB/UTG, Hand #N, Pot odds; tên bài High Card…Royal Flush kèm mô tả ("Full House, Kings over Fives"); bảng thuật ngữ Việt–Anh trong menu Luật.
- Giao diện: bàn rail gỗ, ghế dạng thẻ, chip màu theo mệnh giá, tô sáng 5 lá thắng ở Showdown, nút hành động hai dòng.

### v98 — Cờ cá ngựa theo luật Ludo quốc tế, thuật ngữ tiếng Việt, xúc xắc kim cương
- Luật: 1 xúc xắc; gieo 6 để xuất quân; chưa có ngựa ngoài chuồng được gieo tối đa 3 lần; 6 thêm lượt, 6 lần thứ ba liên tiếp hủy nước đi và mất lượt; đá ngựa; ô an toàn (ô xuất phát + ★); phải đúng số bước để vào đích; có nước đi hợp lệ thì bắt buộc đi.
- Giao diện: bàn viền vàng, chuồng/đường về đích chuyển sắc, ngựa dạng ngọc, tâm bàn hình kim cương; xúc xắc pha lê xanh đêm viền vàng, chấm kim cương, hiệu ứng lăn/rơi, mặt 6 ánh vàng; nút "Tung xúc xắc" vàng.

### v99 — Cờ cá ngựa: vẽ lại bàn cờ và quân cờ phong cách diamond luxury
- Bàn nền đêm xanh thẫm, khung vàng hai lớp có đính kim cương; chuồng là mặt ngọc có lưới kim cương, ổ đặt quân viền vàng; ô đường đi là kính tối viền vàng mảnh; ô xuất phát có kim cương trắng; ô an toàn là kim cương vàng; tâm bàn là viên kim cương nhiều mặt.
- Quân cờ: ngọc cắt kim cương (8 mặt, ánh sáng) trên đế vàng, biểu tượng con ngựa; ô sẽ đi tới đánh dấu vàng.

### v100 — Cờ cá ngựa 3D (three.js)
- Bàn và quân vẽ bằng WebGL (`cangua/board3d.js`, thư viện `vendor/three.min.js` r158, MIT): khung vàng khối có đinh tán và kim cương, chuồng bằng ngọc có lưới, ô kính xanh đêm viền vàng, tâm bàn là viên kim cương; quân cờ tiện khối (đế vàng, thân ngọc, vòng cổ vàng, viên kim cương đội đầu), đổ bóng thật, ánh sáng môi trường.
- Quân nhảy theo từng ô khi đi; quân đi được nhấp nháy có vòng sáng, ô đích có vòng vàng bấm được.
- Máy không hỗ trợ WebGL tự động dùng bàn SVG như cũ; thêm `?svg=1` để ép dùng SVG khi cần chẩn đoán.

### v101 — Cờ cá ngựa 3D: sửa quân giật/nhảy
- Nguyên nhân: mỗi lần giao diện cập nhật (tin nhắn, đồng hồ…) giữa lúc quân đang đi, hoạt ảnh bị khởi động lại từ vị trí hiện tại và mất các ô trung gian. Nay chỉ bắt đầu hoạt ảnh khi đích thật sự đổi; nhảy thấp và chậm hơn; bản đồ bóng 1024 và DPR ≤ 1,75 cho máy yếu.

### v102 — Cờ cá ngựa 3D: quân là đầu–cổ ngựa
- Quân cờ dựng thành hình ngựa (kiểu quân mã): đầu, cổ, tai, bờm vàng răng cưa, mắt kim cương, mũi, trên đế vàng và bệ ngọc; thân ngọc có khối má/cổ nổi. Ngựa quay mặt về tâm bàn khi đứng và tự xoay theo hướng đi khi di chuyển. Camera nghiêng thấp hơn (50°) để thấy rõ dáng ngựa.

### v103 — Ngựa 3D thêm chi tiết + logo Liêng mới
- Quân ngựa: thêm tai nhọn thứ hai (có lòng tai vàng), dây cương vàng (dây má, dây đeo trán, đai mũi, hàm thiếc, dây cương buông xuống cổ). Logo Liêng thay bằng ảnh rồng–phượng do người dùng cung cấp (512×512, nền góc đã tô tối cho khớp các logo khác).

### v104 — Cờ tỷ phú: giao diện diamond · luxury · heritage
- Chỉ đổi giao diện (CSS + hình quân), giữ nguyên chữ, liên kết và logic: viền vàng bốn lớp quanh bàn, ô nổi khối, thẻ/nav/nút ánh vàng, tiêu đề gradient vàng, nền có quầng sáng.
- Nhân vật 3D đẹp hơn: đế viền vàng, cổ áo vàng, thân có dải sáng và bóng đổ, đầu bóng, mắt có điểm sáng, lông mày. Chuyển động mượt hơn: lướt liên tục giữa các ô, nhảy mềm có co giãn, bóng đổ đồng bộ, quân đang đến lượt toả sáng nhẹ; tôn trọng chế độ giảm chuyển động.

### v105 — Sửa game bài: bộ bài tách xa, tràn ngang
- Phỏm (tá lả): khoảng cách giữa các bộ/nhóm bài thu từ 22% xuống 8% bề rộng lá bài, nên các bộ nằm sát nhau và lá bài lớn hơn; chỉ cắt phần tràn ngang, không cắt lá bài nhấc lên.
- Mậu binh và Sâm: thanh đầu trang không còn tràn ngang trên màn hình 320px (cho xuống dòng/thu nhỏ nút).

### v106 — Game mới: Ngũ phương thập địa (câu đố bựa)
- `dobua/`: trắc nghiệm 4 đáp án, câu bựa (hơi mặn, không dành cho trẻ nhỏ) thuộc 4 chủ đề: đố mẹo, đời thường/văn hoá Việt, meme-phim-nhạc, toán/logic troll.
- Mỗi ván 10 câu, 20 giây/câu; đúng được xu, nhanh được thêm, đúng liên tiếp có thưởng chuỗi, hoàn hảo thưởng thêm. Có 50:50, gợi ý bựa, bỏ qua (tốn xu), giải thích hài hước sau mỗi câu. Chơi một mình.
- Ví xu riêng của game này (`db.w`) như các game khác trong hub (hub chưa có ví dùng chung). Kho câu hỏi nằm ở `dobua/qs.js`, dễ thêm bớt.

### v107 — Ngũ phương thập địa: logo mới, ngân hàng câu hỏi bựa hơn
- Logo mới (rồng, phượng, thẻ dấu hỏi vàng), thu về 512×512, bốn góc trắng tô màu nền.
- Bỏ các câu nhạt (toán đếm, kiến thức chung nhàm); thêm đố tục giảng thanh (nghe thì tục, đáp án thanh), đố mẹo dân gian, và tình huống đời thường ai cũng gặp (sếp, crush, mẹ, họp hành, hẹn "tuần sau"). Có thêm chủ đề "Đố tục, giảng thanh".

### v108 — Ngũ phương thập địa: thêm câu đố bằng thơ
- Thêm 28 câu đố bằng thơ (lục bát, thơ bốn chữ; đáp án là đồ vật, con vật, thức ăn quen thuộc), vài câu đố mẹo mới. Ngân hàng hiện có 127 câu, thêm chủ đề "Đố bằng thơ".
- Mỗi ván luôn có ít nhất 3 câu thơ và 2 câu đố tục giảng thanh; câu hỏi hiển thị xuống dòng đúng từng câu thơ.

### v109 — Ngũ phương thập địa: làm lại ngân hàng câu hỏi
- Bỏ các câu nhạt, nhảm, trùng ý hoặc yếu logic (29 câu); chỉ giữ câu có đáp án rõ ràng.
- Thêm chủ đề mới: Ca dao · tục ngữ (điền chữ, đáp án sai bựa), Hỏi xoáy đáp xoay (đố mẹo kinh điển, có cả câu về cờ tỷ phú), Đảo vần · chơi chữ (nói lái, đồng âm), cùng đố tục giảng thanh, đố thơ và câu đời thường mới. Tổng 139 câu.
- Mỗi ván luôn trộn: 2 đố thơ, 2 đố tục giảng thanh, 1 ca dao, 2 hỏi xoáy, 1 chơi chữ, còn lại ngẫu nhiên.

### v110 — Ngũ phương thập địa: thêm 19 câu
- Thêm đố mẹo kinh điển (ngày mai, bản đồ, con tem, người hói…), chơi chữ đồng âm (chín, đường), câu logic troll, truyện cổ tích (Tấm Cám, Thạch Sanh), Doraemon và tiếng lóng mạng (ghosting, FOMO, flex, red flag). Tổng 158 câu.

### v111 — Mậu binh: kiểm tra luật + sửa bố cục điện thoại nằm ngang
- Chạy mô phỏng 900 ván (2–4 người): không lỗi, bot không binh lủng, tổng chi và tổng xu mỗi ván đều bằng 0.
- Màn hình ngang thấp (667×375, 844×390…): bảng xếp bài chia 3 cột, khay bài và nút "So bài" luôn thấy đủ, giữ nút Tự động/Thủ công.

### v112 — Game mới: Cờ gánh (`ganh/`)
- Bàn 5×5, mỗi bên 8 quân; gánh, chẹt, vây; quân bị ăn đổi màu. Đấu máy 4 mức, 2 người một máy, online qua link (Room, 2 người).
- Luật thuần ở `ganh/engine.js` (đã chạy mô phỏng 160 ván, tổng quân luôn 16). Chưa có luật "mở"; nếu luật nhà bạn khác, nói để chỉnh.

### v113 — Game mới: Domino (`domino/`)
- Bộ 28 quân; 2 người chia 7, 3–4 người chia 5. Bốc kho khi bí, qua lượt khi kho hết, thắng khi hết quân hoặc bàn tắc (ít nút nhất). Chơi đến 50/100/200 điểm.
- Một mình với 1–3 máy, hoặc online 2–4 người (chủ phòng giữ ván, mỗi người chỉ nhận bài của mình). Luật thuần ở `domino/engine.js`, đã mô phỏng 900 trận.

### v114 — Cờ vua: giao diện kim cương sang trọng
- Quân cờ vẽ lại có khối: đổ bóng trụ tròn, lớp bóng phản chiếu, viền vàng, vòng vàng ở chân đế, kim cương gắn trên Vua, Hậu, Tượng, Xe, Mã, Tốt; bóng đổ mềm dưới chân quân.
- Bàn cờ: ô sáng màu sâm panh, ô tối xanh sapphire, khung gỗ tối viền vàng hai lớp, ánh bóng phủ mặt bàn. Trang chuyển sang tông tối + nút vàng kim.
- Luật, máy đấu, kéo thả, online không đổi.

### v115 — Cờ vua: quân cờ 3D thật
- Bỏ quân vẽ SVG. 12 quân (Tốt, Mã, Tượng, Xe, Hậu, Vua × trắng/đen) được dựng mô hình 3D (three.js, vật liệu men bóng + vàng khối + kim cương cắt mặt) rồi kết xuất thành ảnh WebP trong `chess/pieces/` (~150 KB tổng, lưu offline).
- Quân thấp hơn một chút để không che quân hàng trên; kéo thả và danh sách quân bị ăn dùng cùng ảnh.

### v116 — Cờ vua: tạc lại quân Mã
- Đầu ngựa được "thổi phồng" từ hình dáng thành khối thật, rồi khắc nét mặt: hốc mắt + mí nổi, lỗ mũi, đường miệng, đường hàm, gò má, lòng tai.
- Mắt là viên ngọc sapphire trong mí vàng; dây cương là dải vàng khối bám bề mặt (đai mõm, dây má) có khoen và đá quý; bờm là hàng chục lọn vàng thon dày chồng lớp.
- Chỉ đổi ảnh `chess/pieces/wn.webp` và `bn.webp`.

### v117 — Cờ vua: hết nháy bàn cờ
- Trước đây mỗi lần vẽ lại (chọn quân, gợi ý, đi quân…) cả 32 ảnh quân bị xoá và tạo lại, trình duyệt giải mã lại ảnh nên bàn cờ nháy. Nay các quân nằm ở lớp riêng, chỉ thêm/xoá/dời đúng quân thay đổi; ô, nhãn, chấm nước đi vẫn vẽ lại như cũ.

### v118 — Cờ vua: quân Tượng khác Tốt rõ rệt
- Tượng có 5 vòng vàng quanh thân, 4 dải vàng quanh mũ giám mục (mũ thon nhọn hơn), chóp có quả cầu vàng và kim cương phía trên. Chỉ đổi `chess/pieces/wb.webp`, `bb.webp`.

### v119 — Cờ tướng: giao diện kim cương sang trọng
- Quân cờ là đĩa 3D dựng mô hình thật (three.js → ảnh WebP trong `xiangqi/art/`): đế vàng khối, mặt sơn mài đỏ ruby / đen obsidian bóng gương, vòng vàng nổi. Chữ Hán / chữ Việt vẫn là chữ thật (SVG) dập nổi vàng (quân đỏ) và bạc (quân đen).
- Bàn cờ: ván gỗ sáng vân nổi, sông có sắc ngọc, khung gỗ gụ viền vàng hai lớp, góc gắn kim cương; đường kẻ nâu đậm có viền sáng khắc chìm.
- Quân nằm ở lớp riêng, chỉ thêm/xoá/dời quân đổi nên không nháy. Trang chuyển tông tối + nút vàng kim; quân bị ăn cũng là đĩa ruby/obsidian.

- v120 · Cờ tướng: chữ trên quân được nướng thẳng vào sprite 3D (chữ khối đùn, vát cạnh, vàng/bạc nổi trên mặt sơn mài), căn đúng tâm mặt quân; thay cho chữ SVG. Có 14 quân Hán + 14 quân Việt + 2 quân úp.

- v121 · Thay logo Cờ gánh và Domino bằng ảnh mới. Domino làm lại theo chuẩn quốc tế: chế độ Draw/Block, chấm điểm chuẩn hoặc All Fives (spinner 4 hướng, ghi điểm khi tổng đầu chia hết 5), 4 người chia 2 đội, quân ngà 3D, chuỗi uốn rắn trên bàn nỉ. Cờ gánh: thêm luật "mở" (bật/tắt được, đồng bộ online theo chủ phòng), bot hiểu luật mở, bàn gỗ viền vàng và quân 3D.

- v122 · Rubik: thêm mục con "Rubik các loại" (rubik/more/): lõi hình học chung (cắt mặt phẳng → hoán vị ô), hiển thị three.js, bản 2×2 đầy đủ (nhập môn, công thức chạy 3D có ẩn màu thừa, bộ giải từng bước và ngắn nhất, luyện tay, bấm giờ). Các loại khác (4×4, 5×5, Pyraminx, Skewb, Megaminx, Square-1, Mirror, Axis, Ivy) sẽ thêm lần lượt.

### v123
- Rubik các loại: sửa bóng đen ở mô hình 3D (chuyển sang vật liệu phẳng, không còn mảng tối do ánh sáng).

### v124
- Rubik các loại: app dùng chung cho nhiều loại (`?p=2x2`, `?p=pyraminx`); thêm **Pyraminx** (mô hình 3D, 18 công thức, giải ngắn nhất bằng meet-in-the-middle, luyện, bấm giờ).
- Sửa góc nhìn: nhìn từ trên xuống (thấy mặt trên) thay vì từ dưới lên.

### v125
- Rubik các loại: khi xoay lớp, phần ruột lộ ra không còn là mảng đen; ruột khối chuyển sang màu xám nhựa có sắc độ từng mặt.

### v126
- Rubik các loại: thêm **Skewb** (mô hình 3D, 22 công thức kiểm chứng bằng mô hình, giải ngắn nhất, luyện, bấm giờ).

### v127
- Rubik các loại: thu nhỏ ruột khối (còn 78%) để lớp xoay không cắt vào ruột, quay mượt hơn.

### v128
- Rubik các loại: thêm **Megaminx** (mô hình 12 mặt, 14 công thức sạch kiểm chứng bằng mô hình: xoay bốn góc, vòng ba cạnh và biến thể; luyện, bấm giờ; chưa có giải tự động vì không gian trạng thái quá lớn).

### v129
- Rubik các loại: thu nhỏ ruột còn 55% và đổi sang xám đen để không lộ cạnh xám ở khe giữa các ô.

### v130
- Rubik các loại: thêm **Mirror** và **Axis** (mô phỏng hình dạng của 3×3: cùng cấu trúc hoán vị, giải bằng Kociemba hai pha qua cầu nối `cube3.js`; Mirror có Chế độ gương một màu bạc).

### v131
- Rubik các loại: sửa "Ẩn màu thừa": mặt nạ giờ đi theo từng mảnh khi chúng di chuyển (trước đây gắn cố định theo vị trí nên mảnh đang xoay bị tối đi giữa chừng). "Công thức" chỉ làm sáng các mảnh bị dời chỗ; "Tầng trên" làm sáng các mảnh của tầng trên lúc bắt đầu. Công thức không đổi gì thì hiện đủ màu.

### v132
- Rubik 3x3 và Rubik các loại: thêm nút **Dừng** riêng bên cạnh **Chạy** (tạm dừng, nút Chạy đổi thành "Tiếp tục" và chạy tiếp từ chỗ đó).

### v133
- Rubik 3x3: thêm tab **Xem nhanh** (lưới ảnh mẫu + công thức cạnh nhau cho F2L 41, OLL 57, PLL 21, có lọc; chạm thẻ để mở 3D ở tab Công thức).
- Trang mới **Thầy dạy** (`rubik/thay/`): 10 bài trên xáo trộn soạn sẵn, lời giải do máy dò (xcross, F2L nhìn trước, khe sau, không xoay cả khối, OLL/PLL), có 3D, giọng đọc tiếng Việt của trình duyệt (Web Speech), Chạy/Dừng/Bước, chỉ rõ mảnh. Công cụ sinh bài ở `rubik/thay/tools/`.

### v134
- Trang **Thầy dạy**: thêm ô "Dạy giải khối của bạn": dán xáo trộn bất kỳ hoặc bấm Ngẫu nhiên, máy (Web Worker `worker.js`, sinh từ `tools/mkworker.js`) dò lời giải rồi giảng từ cross/xcross, F2L, OLL đến PLL. Thêm dự phòng: F2L sâu hơn, OLL hai lần, chỉ căn lớp trên (AUF). 30/30 xáo trộn ngẫu nhiên trong node đều giải được.

### v135
- Thầy dạy: viết lại toàn bộ lời giảng (câu ngắn, giải thích cross/F2L/OLL/PLL, nêu mục tiêu từng đoạn, đọc nước đi bằng lời "mặt phải ngược chiều"), đọc từng câu một cho tự nhiên hơn, thanh **Tốc độ đọc** (0.5–1.5×, nhớ lại), nút Nghe thử giọng, chọn giọng.
- Mô hình 3D **ghim ở trên** cùng nút điều khiển, công thức (nước đang chạy sáng lên) và lời giảng; chuyển đoạn không còn làm trang nhảy. Mảnh đang được nói tới có **viền vàng, phình nhẹ và nhấp nháy** (`RView.setGlow` trong `rubik/more/view.js`).
- 10 bài: ghi rõ mỗi bài là một xáo trộn riêng, nhấn một kỹ năng; có mô tả và danh sách đặc điểm của bài (số nước, khe xcross, OLL, PLL…).

### v136
- Thầy dạy: giọng đọc dùng **bản riêng thuần tiếng Việt** (cross → "dấu cộng", F2L → "hai tầng đầu", OLL/PLL, tên chữ cái, nước đi đọc thành lời) để không lẫn Anh–Việt; chữ hiển thị giữ nguyên.
- Mô hình **tự xoay cả khối** về phía mảnh đang nói (kể cả mảnh ở phía sau/dưới), có dòng báo "đang nhìn vào mặt nào"; nút "Tự xoay mô hình" để tắt. Lời đọc báo khi xoay sang mặt khác.
- Viền sáng/phình giờ theo **từng mảnh góc/cạnh** (các ô cùng mảnh liền khối, hết hở viền đen); luôn sáng dù bật hay tắt "Ẩn khối thừa".

### v137
- Thầy dạy: công thức hiển thị và đọc bằng chữ cái (R U R' U'), đọc bằng **giọng Anh** (R, U, R prime…); tên dạng, cross/xcross/F2L/OLL/PLL cũng đọc giọng Anh, phần còn lại giọng Việt (hai ô chọn giọng riêng). Bỏ bớt "và/mặt/rồi" lặp, tên mảnh viết "cạnh trắng-lục".
- Thêm bước **Ký hiệu công thức** ở bài 1; phần cross/xcross có thêm: quan sát từng cạnh (mô hình xoay tới từng cạnh, số nước làm riêng), "Cách nghĩ để rút gọn", kiểm tra từ dưới lên. OLL/PLL nhìn từ trên.

### v138
- Thầy dạy: tốc độ đọc và tốc độ tay chọn bằng nút 0,5× 1× 1,5× 1,75× 2×. Mọi ký hiệu đọc **tiếng Việt**: R' → "rờ phẩy", OLL → "ô lờ lờ", PLL → "pê lờ lờ", F2L → "ép hai lờ", 2/4 → "hai phần tư" (bỏ giọng Anh).
- Góc nhìn chọn từ 8 góc khối, luôn thấy đủ **ba mặt**, ưu tiên mặt có màu chủ đạo (trắng cho cross/F2L, vàng cho OLL/PLL) và các mảnh đang nói.
- Nội dung: bước "Cách học để nhanh", "Tư duy F2L" (4 nguyên tắc), nhận nhanh OLL (đếm cạnh vàng, góc vàng) và PLL (đếm mặt có đèn pha: 4 → H/Ua/Ub/Z, 0 → E/Na/Nb/V/Y, 1 → A/G/J/R/T/F), kèm gợi ý cách hai bước nếu công thức khó.

### v139
- Binh xập xám: viết lại cách máy và nút xếp tự động chọn bài. Mỗi cách xếp được chấm bằng mô phỏng với 1.800 ván mẫu của máy mạnh (tính giá trị từng chi của đối thủ như sám chi đầu, tứ quý, và sập hầm gấp đôi). Khó = cách tốt nhất; Vừa = chọn trong 4 kiểu khác nhau tốt nhất; Dễ = chọn trong 8 kiểu khác nhau (trước đây "Dễ" chọn ngẫu nhiên trong hàng trăm cách nên rất tệ, còn "Vừa" gần như giống "Khó").
- Đo trên 480 ván đấu đôi: Khó hơn Vừa ~0,6 chi/ván, hơn Dễ ~1,15 chi/ván (cũ: Dễ thua Khó ~3,2 chi, Vừa chỉ thua ~0,2).
- "Kiểu khác" của xếp tự động dùng điểm mới, chỉ giữ kiểu kém tốt nhất không quá 0,8 chi.

### v140
- Rubik: bố cục lại điều hướng. Trang 3×3 có hàng **Loại khối** (3×3, 2×2, Pyraminx, Skewb, Megaminx, Mirror, Axis) và hàng **Mục** chia ba nhóm: **Học** (Nhập môn, Phương pháp, Lộ trình), **Tra cứu** (Xem nhanh, Công thức, Kỹ thuật), **Luyện tập** (Luyện giải, Bấm giờ), cùng nút **Thầy dạy**. Chọn nhóm thì chỉ hiện các tab của nhóm và nhớ tab đã mở trong nhóm. Trang "Rubik các loại" có thêm chip 3×3 và nút về trang chủ.

### v141 – Rubik: bố cục thống nhất, tô màu lướt
- Trang "Rubik các loại" dùng cùng bố cục với trang 3×3: hàng Loại khối (có chip 3×3), hàng Mục (Học / Tra cứu / Giải & luyện), tab con chỉ hiện trong nhóm đang chọn.
- Đổi tên "Luyện Rubik 20 giây" thành "Rubik".
- Tab Giải: chế độ Tô màu (kéo ngón lướt qua ô trên 3D hoặc hình trải 2D để tô liên tiếp) / Xoay khối, bộ đếm màu n/9, giải 3×3 bằng thuật toán hai pha tại `more/?p=3x3#solve`.

### v142 – Rubik: một trang duy nhất
- `rubik/index.html` là trang chung: chọn Loại khối, Mục (Học / Tra cứu / Giải & luyện / Giải khối thật / Thầy dạy) ngay trong trang, không nhảy sang trang khác. Các khối khác, "Giải khối thật" và "Thầy dạy" được nhúng bằng iframe (`?embed=1`); mở trực tiếp `more/` hay `thay/` sẽ tự chuyển về trang chung (`#k-<khối>`, `#that`, `#thay`).
- Tab Luyện của các khối dạng lập phương có thêm hình trải 6 mặt bên cạnh mô hình 3D, cập nhật theo từng nước đi.

### v143 – Rubik: ghim chỉ khối, 3D khi luyện giải
- Điện thoại: ở Thầy dạy và các khối trong `more/` chỉ ghim mô hình 3D (nút, lời giảng, ghi chú cuộn bình thường).
- Tab "Luyện giải" của 3×3 có khối 3D (6 mặt, kéo để xoay) cạnh hình trải, cập nhật theo từng nước.

### v144 – Số phiên bản và Rubik 4×4, 5×5
- `ver.js` hiện "Phiên bản vNNN" ở cuối mọi trang trò chơi (không hiện trong khung nhúng). Mỗi lần đẩy bản mới phải đổi cùng số với `V` trong `sw.js`; có thể dùng script bump. Nếu máy đã tải bản mới hơn thì dòng này nhắc tải lại.
- Thêm 4×4 và 5×5 (`rubik/more/pz-nxn.js`): mô hình 3D, ký hiệu (Rw, 2R, 3Rw…), hướng dẫn ghép về 3×3, luyện tay với hình trải và bấm giờ. Chưa có bộ giải tự động và chưa có công thức parity đã kiểm chứng.

### v145 – Công thức 4×4/5×5 do máy tìm
- Tìm bằng meet-in-the-middle trên mô hình `RX` (nhận diện theo màu): parity lật một cạnh (17 nước, cạnh ở UF), parity đổi hai cạnh (9 nước, cạnh ở UR và UL), và công thức đổi chỗ tâm `2R 2U 2R' 2U'`. Cả ba chỉ đổi đúng mảnh cần đổi, tâm và góc nguyên vẹn. 5×5 không có parity nên chỉ có công thức tâm.
- Chưa tìm được công thức ghép cạnh chuẩn (chỉ động cạnh).

### v146 – Rubik Square-1
- `rubik/more/sq1.js`: bộ máy riêng cho Square-1 (không dùng khung cắt mặt phẳng): 2 lớp 12 khe (góc 60°, cạnh 30°), lớp giữa 12 khe, nhát cắt `/` đổi nửa bên phải hai lớp (lật gương), kiểm tra đường cắt hợp lệ, hoạt hình 3D bằng three.js, nhập `(a,b)/`, lùi nước, xáo trộn, bấm giờ tự dừng khi giải. Kiểm tra bằng node: cắt hai lần về nguyên, chuỗi nước ngẫu nhiên rồi đảo lại về đúng khối đã giải.
- Chưa có bộ giải và công thức. Lớp giữa vẽ theo dạng vuông cố định (khối thật đổi hình khi lật).

### v147 – Rubik Ivy
- `rubik/more/pz-ivy.js`: Ivy dựng từ mô hình Skewb. 4 góc đầu trục (chỉ xoay tại chỗ) bị ẩn thành ô xám; còn 4 góc di động (12 cánh) và 6 tâm (18 ô màu, mỗi màu 3 ô). Bộ giải tìm kiếm theo chiều rộng (30/30 trộn ngẫu nhiên giải được, tối đa 7 nước), công thức ngắn do máy tìm, tô màu lướt ở tab Giải.
- Đây là suy luận từ mô tả (Speedsolving và Ruwix: 4 góc, 6 tâm, lõi giống Pyraminx) chứ chưa đối chiếu với khối thật.

### v148 – Rà soát Rubik
- Duyệt 11 khối × mọi mục × mọi tab ở màn 390 px: không tràn ngang, không lỗi trang sau khi sửa. Sửa lỗi Megaminx (hình trải 6 mặt chỉ dành cho khối lập phương) làm tab Luyện báo lỗi.

### v149 – Công thức ghép cạnh 4×4/5×5
- Máy tìm commutator `[X,Y]` (X tới 3 nước, Y tới 2 nước) trên mô hình, lọc theo điều kiện chỉ đổi mảnh cạnh, tâm và góc nguyên vẹn. Thêm bốn công thức 8 nước vào mục "Ghép cạnh" (tab Tra cứu) của 4×4 và 5×5, đã kiểm chứng trên cả hai kích thước.

### v150 – Square-1: gợi ý lời giải cho khối trộn nhẹ
- Tìm hai chiều (từ khối hiện tại và từ khối đã giải, mỗi chiều tối đa 13 nước đơn vị: xoay lớp 30° hoặc cắt). Giải được khối lệch khoảng 5 nhát cắt trở lại; khối trộn nặng thì báo chưa tìm được. Thử 4 mức trộn 2–5 nhát cắt: đều giải đúng (khoảng 1,5–2,5 giây trên máy thử). Có nút "Trộn nhẹ (3 nhát cắt)" và "Chạy lời giải".

### v151 – Ngũ phương thập địa: nhánh Đuổi hình bắt chữ
- `dobua/hinh.js`: 35 câu đố hình do mình tự soạn bằng chuỗi biểu tượng (thành ngữ, tục ngữ, món ăn, cụm từ), mỗi câu có 3 đáp án nhiễu, giải thích cách đọc và gợi ý. Không sao chép hình từ nguồn khác để tránh vướng bản quyền.
- Màn đầu có nút "🧩 Đuổi hình bắt chữ" chơi riêng 10 câu từ kho này (lưu câu đã gặp riêng `db.seenH`); "Chơi tiếp" ở kết quả giữ đúng chế độ. Ván hỗn hợp giữ nguyên.

- v152: Đuổi hình bắt chữ mở rộng lên 94 câu (thành ngữ, địa danh/tỉnh thành, món ăn, phim/bài hát). Hình minh họa dùng Twemoji SVG (CC-BY 4.0, đã ghi công) lưu ở dobua/tw/ thay cho font emoji của máy.

- v153: Đuổi hình bắt chữ lên 131 câu; thêm 16 hình tự vẽ SVG (dobua/ve.js: sung, tộ, gậy, bèo, cóc, sào, kim, sắt, diều, đèn lồng, nón lá, trống đồng, bánh chưng, sen, thuyền, giếng) dùng qua cú pháp :tên: trong chuỗi hình.

- v154: Đuổi hình bắt chữ có 16 tranh minh hoạ tự vẽ cỡ lớn (dobua/tranh.js, dùng :tr_tên:) thay cho emoji ở 15 câu thành ngữ + thêm 'Chuột sa chĩnh gạo'; bank 132 câu.

- v155: thêm 12 tranh tự vẽ (tổng 28 tranh trong dobua/tranh.js) cho các thành ngữ còn lại; sửa tranh Đầu voi đuôi chuột.

### v157 – Game mới: Đua Hình Chữ (`/duahinh/`)
- Quiz đua tốc độ dùng lại kho `dobua/` (qs.js + hinh.js + tranh vẽ). Mọi người cùng thấy một câu: đúng đầu tiên 10 điểm, rồi 7, 5, 4…; sai trừ 3 và mất lượt câu đó. Sau người đúng đầu tiên còn 6 giây cho người khác.
- Xen kẽ vòng **xếp chữ** (chỉ với câu đuổi hình có 3–7 từ): các từ của đáp án bị xáo, chạm theo thứ tự; sai trừ 2 và khoá 3 giây.
- Ba cách chơi: đấu máy (1–7 máy, 3 mức khó), **chung một màn hình** 2–4 người (nút chuông giành quyền, 7 giây trả lời), **online** tối đa 8 người qua `Room` (chủ phòng tính điểm, máy lấp ghế trống, khách mất kết nối thì ghế hoá máy). Chat/biểu cảm dùng sẵn của Room.
- Thử bằng Playwright: đấu máy trọn 8 câu (có cả vòng xếp chữ), chung màn hình (chuông, sai/đúng), online hai trang (`?net=bc`). Chưa thử qua mạng thật.

- v158: thêm 10 tranh tự vẽ (tổng 38 tranh) + 5 thành ngữ mới (Đàn gảy tai trâu, Mò kim đáy bể, Vẽ rắn thêm chân, Cưỡi ngựa xem hoa, Đi guốc trong bụng); kho đuổi hình 137 câu, 40 câu dùng tranh. Cả Ngũ phương thập địa và Đua Hình Chữ dùng chung.

- v159: vẽ lại toàn bộ 38 tranh (dobua/tranh2.js, đè lên tranh.js): nét viền, đổ bóng, nền phong cảnh nhiều lớp, nhân vật có mặt/dáng, thêm chi tiết phụ (người xem, côn trùng, đồ vật, hiệu ứng).

- v160: thêm 8 tranh + 8 thành ngữ mới (Chó ngáp phải ruồi, Con sâu làm rầu nồi canh, Một con ngựa đau cả tàu bỏ cỏ, Cáo mượn oai hùm, Chim sa cá lặn, Cá chép hóa rồng, Nhà dột từ nóc, Chân lấm tay bùn); 145 câu, 48 câu dùng tranh.

- v161: thêm 10 câu đuổi hình bằng biểu tượng (155 câu) và 5 biểu tượng Twemoji còn thiếu.

- v162: gộp Đua Hình Chữ vào Đuổi hình bắt chữ (trong Ngũ phương thập địa): bỏ thẻ riêng ở trang chủ, /duahinh/ chuyển hướng sang /dobua/.

- v164: vẽ lại tranh "Một con ngựa đau cả tàu bỏ cỏ" (ngựa ốm nằm, nhiệt kế, túi chườm; hai ngựa kia buồn không ăn).

- v165: game mới **Tính Nhanh** (/tinhnhanh/): cả phòng tính nhẩm đua điểm; online tối đa 8 người, chung màn hình (bấm chuông), hoặc đấu với máy.

- v166: Tính Nhanh thêm 6 dạng câu (dãy số, số còn thiếu, bình phương/phần trăm, phép lớn/nhỏ nhất, phép sai), chọn đối tượng (trẻ em/người lớn/hỗn hợp), combo, đếm ngược có tiếng tick.

- v167: game mới **Uno** (/uno/): 2–10 người, luật chuẩn có dồn +2/+4, bấm UNO / bắt UNO, tính điểm tới 100/200/500, online hoặc đấu máy.

- v168: game mới **Chắn** (/chan/): 100 lá, 19 lá/người, ăn chắn/cạ, chíu, ù (10 bộ, ≥6 chắn), tính cước cơ bản (xuông, chíu, thiên ù, tám đỏ, bạch định, thập thành, lèo, tôm). 2–4 người, online hoặc đấu máy. Chưa có phần phạt lỗi, ù đền, gà.

- v169: game mới **Ma sói** (/masoi/): 6–12 người, game tự làm quản trò; vai Sói/Dân/Tiên tri/Bảo vệ/Thợ săn/Phù thủy; đêm, ngày thảo luận, bỏ phiếu; máy điền chỗ trống. Không có chat văn bản (bàn bằng giọng nói ngoài game).

- v170: thay ảnh bìa Tính Nhanh, Chắn, Ma sói, Uno bằng logo do người dùng cung cấp.

- v171: Chắn và Uno chuyển lên nhóm Game bài. Rà luật: Uno theo luật quốc tế (không dồn +2/+4 mặc định, +4 có thể bị thách thức, lá đầu là lá chức năng xử lý đúng, thắng khi đạt 500 điểm, tuỳ chọn dồn bật/tắt); Ma sói (thứ tự đêm bảo vệ → tiên tri → sói → phù thủy, bảo vệ + cứu cùng người thì vẫn chết, thợ săn bắn cả khi bị đầu độc, hòa phiếu bỏ phiếu lại); Chắn thêm Thông và Địa ù.

- v172: làm lại giao diện Chắn: bàn nỉ xanh viền gỗ, người chơi ngồi quanh 4 cạnh (tôi ở dưới, máy bên phải/trên/trái), lá bài dọc có chữ Hán số/chất 2 đầu và hình người ở giữa (vẽ SVG), quạt bài, nút Ăn/Ù/Chíu/Bốc nọc/Đánh/Xếp bài, nền ao sen; tối ưu cho PC và điện thoại.

- v173: sửa Chắn cho màn hình xoay ngang (trang vừa khít, không cuộn), bài trên tay xoè vòng cung tròn. Làm lại giao diện Uno (bàn tròn, người chơi ngồi quanh bàn, bài xoè quạt, nút thao tác dưới) và Ma sói (vòng tròn quanh làng, trăng/mặt trời ở giữa, vai trò và nút ở dưới, nhật ký mở bằng nút). Cả ba vừa trang ở điện thoại dọc, ngang và máy tính.

- v174: Xì dách: máy (con) đổi cách rút bài theo mô phỏng 1,5 triệu ván: dằn từ 16 điểm khi chưa đủ 4 lá, đủ 4 lá thì đuổi ngũ linh tới 17 (lợi thế mỗi ván tốt hơn khoảng 1,3 điểm phần trăm so với cách cũ).

- v175: Dò mìn: thêm nút Gợi ý (suy luận chỉ ra ô chắc chắn an toàn hoặc chắc chắn có mìn).

- v176: 2048: thêm nút Gợi ý (tìm nước đi tốt nhất bằng tìm kiếm 2 nước, theo dõi góc và độ đơn điệu).

- v177: Game mới **Đua xe 3D** (dua3d/): Three.js, 3 đường đua (ngày, hoàng hôn, đêm), 6 xe, máy lái 3 mức khó, nitro, drift, khói lốp, nghiêng máy hoặc nút cảm ứng, bản đồ nhỏ, kỷ lục vòng.

- v178: Game mới **Rắn săn mồi** (ran/): đấu trường tròn, 12–20 rắn máy (3 mức khó), ăn chấm sáng, tăng tốc, đồ họa phát sáng, bảng xếp hạng, bản đồ nhỏ, 8 màu rắn, kỷ lục.

- v179: Game mới **Phòng thủ tháp** (thap/): 5 loại tháp (cung, pháo, băng, sét, bắn tỉa) nâng 3 cấp, 5 loại địch, 30 đợt có boss, 3 bản đồ, 3 mức khó, tăng tốc x3, tự bắt đầu đợt, kỷ lục.

- v180: Game mới **Bắn bong bóng đấu máy** (bong/): đấu 2 bàn với máy 3 mức khó, nổ nhóm, làm rơi bóng, phạt thêm hàng, ngắm có tia nảy tường, bóng chờ đổi được.
- v181: Sửa Phòng thủ tháp bị lệch ô khi chạm (tính lại kích thước bàn khi khung đổi).
- v182: Đua xe 3D: tạo lại mẫu xe (thân bo tròn, kính, mâm 5 chấu, đèn, gương, cánh gió) và thay 2 nút ◀ ▶ bằng vô lăng tròn kéo vuốt (lái mượt theo độ lệch).
- v183: Rà soát 4 game mới. Đua xe 3D: đèn xuất phát 5 đèn kiểu F1, cổng xuất phát, luật giới hạn đường đua (ra vạch trắng 3 lần phạt +5s), điểm giải thang F1. Rắn săn mồi: 4 vật phẩm (nam châm, khiên, siêu tốc, điểm x2), lưỡi rắn. Phòng thủ tháp: tháp Lửa (gây cháy), địch bay (pháo không bắn được), địch hồi máu, 4 kiểu nhắm, không kích 💥, xem trước đợt sau, cổng ma thuật và lâu đài. Bắn bong bóng: bóng bom, bóng cầu vồng, nòng pháo xoay, chỉ báo trần hạ.

- v184: Game mới **Khối Nổ** (khoi/): xếp khối 8×8 kiểu Block Blast, 30 hình khối, liên hoàn nhân điểm, hoàn tác 1 lần, đổi bộ khối 1 lần, chế độ chạy đua 90 giây, sạch bảng +100.

- v185: Game mới **Hầm Ngục** (hamnguc/): roguelike theo lượt, bản đồ ngẫu nhiên, sương mù và đuốc, 3 nhân vật với kỹ năng riêng, 6 loại quái và trùm mỗi 5 tầng, bẫy, rương, bình thuốc, chọn phần thưởng khi lên cấp, chạm để tự đi hoặc vuốt.

- v186: Game mới **Bài Phép** (baiphep/): roguelike bài poker kiểu Balatro, 8 vòng, 14 joker, cửa hàng, nâng cấp bộ bài, 2 trùm, hoạt ảnh ghi điểm.

- v187: Game mới **Vườn Nhàn Rỗi** (vuon/): nhàn rỗi nuôi trồng, 6 loại cây, 20 ô đất, 4 loại thú nuôi, nông dân tự thu và gieo, thu nhập khi vắng mặt, nhiệm vụ, mưa, bướm vàng, chu kỳ ngày đêm, mùa mới (hạt vàng).

- v188: Game mới **Phi Đội Sao** (phidoi/): bắn máy bay không gian, 5 loại địch, trùm mỗi 5 đợt, 5 cấp vũ khí, khiên, bom, combo, 3 phi thuyền, 3 mức khó.

- v189: Game mới **Dòng Nước** (dongnuoc/): đố nối ống nước, màn sinh tự động luôn giải được, tăng dần kích thước, nước chảy hoạt ảnh, chấm 3 sao, gợi ý, lưu tiến độ.

- v190: Thay logo 7 game (Đua xe 3D, Phòng thủ tháp, Bắn bong bóng, Khối Nổ, Hầm Ngục, Bài Phép, Rắn) bằng ảnh người dùng cung cấp.
- v191: Phòng game dạng lưới biểu tượng gọn (chỉ logo + tên game).
- v192: Game mới Sút Penalty (đá luân lưu, vuốt sút / bay người cản).
- v193: Rubik 4×4 có bộ giải tự động (rubik/more/solver-nxn.js): dựng tâm, ghép cạnh bằng hoán vị vòng 3 mảnh, parity cạnh (2R) và parity PLL (đổi chỗ hai cặp cạnh), rồi giải như 3×3 bằng hai pha. Thử 56/56 xáo trộn ngẫu nhiên trong node, lời giải khoảng 160–240 nước. 5×5 chưa có bộ giải.
- v194: Rubik 5×5 có bộ giải tự động (cùng solver-nxn.js: tâm, ghép cạnh theo cạnh giữa, giải như 3×3). Thử 36/36 xáo trộn trong node, khoảng 220–320 nước, và chạy được trong trình duyệt Chromium.
- v195: Game mới Chạy Nhảy (chạy vô tận, nhảy đôi, nhặt xu).
- v196: Game mới Xếp Hình (kiểu Tetris: cất khối, bóng gợi ý, 3 mức khó, điều khiển vuốt).
- v197: Game mới Ném Rổ (60 giây, kéo thả, rổ dịch chuyển).
- v198: Rà soát 40 trang game (khổ dọc và ngang): không có lỗi JS hay thiếu file. Sửa trang kiểm tra kết nối bị tràn ngang; thêm lớp giao diện chung trong ver.js (nút quay lại và nút chữ ≥ 38–40px, viền focus bàn phím, giảm chuyển động, bỏ trễ chạm đúp); tăng nút cược Liêng và nhãn vị trí Poker.
- v199: Vườn Nhàn Rỗi: nút bật/tắt Tự thu và Tự gieo, thêm 4 cây (nho, dứa, sen, trái rồng), 2 thú (ngựa, rồng con), tab Mốc với 24 thành tựu, quà mỗi ngày theo chuỗi, sự kiện Mùa vàng (giá ×2 trong 20 giây).
- v200: Rà soát game mới: Xếp Hình có nút điều khiển trên màn hình (◀ ▼ ▶ CẤT ⟳ ⤓) và bố cục dọc lớn hơn; Sút Penalty, Chạy Nhảy, Ném Rổ phóng to ở khổ dọc và có nút Tiếp tục; menu khổ ngang gọn lại, nút Bắt đầu luôn dính cuối khung để không phải cuộn.
- v201: tăng cỡ chữ tối thiểu Cờ tỷ phú, Chắn, Poker
- v202: Luyện 10 ngón (gõ lời nhạc, Karaoke Sync + Đua WPM, Telex)
- v203: Luyện 10 ngón: tự sang câu khi gõ xong chữ cuối (ghi từ sai), thêm bài MP3/YouTube + đóng nhịp
- v204: logo mới cho 9 game (Xếp Hình, Bài Phép, Vườn, Phi Đội Sao, Dòng Nước, Penalty, Luyện 10 ngón, Ném Rổ, Chạy Nhảy)
- v205: sửa viền trắng logo (Uno, Sudoku, 2048, Rắn, Hầm Ngục, Bắn bong bóng, Phòng thủ tháp, Ma sói, Tính Nhanh); chuyển Domino, Cờ tỷ phú, Sudoku, Cờ cá ngựa sang mục Cờ; Ma sói, Bài Phép sang mục Bài
- v206: Luyện 10 ngón: 10 bài Nhạc trẻ AI (MP3 giọng Việt + nhạc đệm, mốc thời gian sẵn); dựng lại bằng luyen10/tools/make_songs.py
- v207: Luyện 10 ngón: bố cục điện thoại/PC, video giữa khung, bàn phím ảo + bàn tay, bảng thành tích, 13 bài tập 10 ngón
- v208: Luyện 10 ngón: vẽ lại bàn tay (di chuyển cả bàn), 3 cỡ video, tự trỏ vào ô gõ, bỏ dấu câu
- v209: Luyện 10 ngón: bỏ 24 bài cũ; 12 MV YouTube với lời đồng bộ tải từ LRCLIB lúc chơi; bảng xếp hạng mới
- v210: Luyện 10 ngón: sửa gõ chữ nhảy, lời lệch video, video bật tắt; thêm bài (25 bài)
- v211: Luyện 10 ngón: nhạc không dừng khi chưa khớp lời; nút khớp lời một lần bấm
- v212: Luyện 10 ngón thêm chế độ Bay du lịch (Xuyên Việt, Vòng quanh thế giới) trên bản đồ Natural Earth.
- v213: Bay du lịch có 22 sân bay Việt Nam, bản đồ sáng với ranh giới 34 tỉnh thành (thanglequoc/vietnamese-provinces-database, MIT), phóng to nơi đến.
- v214: Thêm Xuyên Việt bằng ô tô (13 địa danh, tên tỉnh theo sáp nhập); tuyến bay đủ 22 sân bay đổi tên Bay Xuyên Việt.
- v215: Du lịch ô tô đi đủ 34 tỉnh thành (39 địa danh, 3 tuyến miền); bảng Tiến độ/WPM/Chính xác/Thời gian, chọn tuyến, nút Thoát.
- v216: Trang thử luyen10/thu-nghe.html: tự nghe tiếng tab để canh độ lệch lời (Whisper trong trình duyệt).
- v217: Trang thử nghe: chặn bộ nghe lặp chữ.
- v218: Luyện 10 ngón: game tự nghe để canh lời (máy tính Chrome/Edge); 3 bài đã đo sẵn độ lệch dùng được trên mọi máy.
- v219: Luyện 10 ngón: tự ghép dấu khi bộ gõ của máy để lại chữ Telex thô.
- v220: Luyện 10 ngón: nút chép độ lệch các bài đã canh.
- v221: Luyện 10 ngón thêm 10 bài tiếng Anh (US-UK) và ô nghe/xem YouTube tùy chọn.
- v222: Luyện 10 ngón tự xuống dòng khi hết câu, nút chép độ lệch luôn hiện, bài hàng dưới thêm dấu câu.
- v223: mục Luyện tập lên đầu trang chủ; gõ sai không kẹt câu; lưu bài YouTube, danh sách thẻ ảnh; Luyện 10 ngón hai cột trên màn ngang; nạp thêm độ lệch.
- v224: các game bị bó giữa tự dàn hai cột và phóng vừa màn hình rộng (net/fit.js).
- v225: Luyện 10 ngón có ô tự dán lời bài hát, máy tính nghe cả bài để chia giờ từng câu.
- v226: Cờ vua, Cờ tướng, Sudoku, Ô ăn quan, Cờ gánh: bàn to vừa chiều cao màn hình rộng.
- v227: Luyện 10 ngón đánh dấu tình trạng ghép lời, lọc và chép bài chưa đưa lên.
- v228: đưa lên 11 bài đã ghép lời (thêm 3 bài vào danh sách chung).
- v229: Luyện 10 ngón thêm 31 bài (từng ngón, từ thông dụng, chữ hoa, số, ký tự, nâng cao), hỗ trợ phím Shift.
- v230: thêm Cờ vây (luật Trung Quốc/Nhật, 9×9/13×13/19×19, chấp quân, đấu máy, 2 người, online, 10 bài học).
- v231: Luyện 10 ngón thêm mục Luyện thêm (phím yếu, lộ trình ngày, biểu đồ, đua online 2-4 người, bóng ma, chữ rơi, văn bản tự dán, hồ sơ, thi tốc độ có chứng nhận).
- v232: sửa bàn bài bị lệch, tiến lên không tràn ngang (2 hàng trên điện thoại), số và chất bài to hơn, Ma sói chọn tốc độ, Phòng thủ tháp sửa chọn độ khó và thêm chuyên nghiệp tháp, đóng băng, gọi sớm, vô tận, sao, 2 bản đồ.
- v233: thêm game Hên Xui (chọn ngẫu nhiên: đua vịt/ngựa/rùa, thả bi, lật mặt, cá sấu, bom hẹn giờ, vòng quay, lì xì, xúc xắc, oẳn tù tì, tung xu, chạm ngón tay, chia đội).
- v234: cờ tướng thêm phân tích 4 nước (mũi tên đánh số), thanh người chơi, bậc kỳ và sao, đồng hồ mỗi bên.
- v235: Hên Xui: nút Chọn trò khác, lưu tên để tích chọn, chế độ không cần tên, mặt to hơn, chạm đánh dấu không giới hạn người.
- v236: cờ úp: sĩ, tượng đã lật được ra cung và qua sông, chiếu được tướng.
- v237: cờ úp giấu quân úp bị ăn (đấu máy, online); trường chiếu bị xử thua, máy tự tránh.
- v238: màn hình máy tính: các game vừa một màn hình, không phải cuộn dọc.
- v239: cờ tướng: đường đi dự đoán màu tím có mũi chạy, chọn giữa 3 phương án, tự hiện khi đến lượt.
- v240: cờ tướng: Vạch nước — người chơi tự vạch tới 12 nước dự tính của hai bên.
- v241: vạch nước không giới hạn, kéo thả được quân mờ; sửa lỗi chọn quân thật sau khi vạch.
- v242: tự vạch nước dự tính cho cờ vua, cờ vây, cờ caro (net/plan.js).
- v243: Cờ vua hiện tên khai cuộc, mũi tên hướng đi tiếp, tự tập khai cuộc (dữ liệu tên: lichess-org/chess-openings, CC0)
- v244: Bản đồ khai cuộc 3D (chess/atlas/): xoay bàn, đường đi phát sáng, dạo chơi, bưu thiếp, chơi tiếp
- v245: Cờ tướng: sách khai cuộc (38 đường soạn tay), tên khai cuộc và mũi tên nước hay gặp ngay trên bàn, tự tập 16 đường trong Học cờ.
- v246: Bản đồ khai cuộc cờ tướng 3D (xiangqi/atlas/), dùng hình quân của game.
- v247: thêm game Ghép Hình (ghephinh/): răng cưa hoặc gạch vuông 12–150 mảnh, 6 tranh vẽ bằng mã hoặc ảnh của bạn, đua với máy.
- v248: thêm game Đua Thú 3D (duathu/): đua kart 6 bạn thú, 4 đường 3D, vật phẩm, giải đấu, đua tính giờ với bóng.
- v249: Đua Thú 3D đẹp hơn: nhân vật hoạt hình có viền, xe bo tròn, bóng dưới xe, hình 3D tay đua ở menu.
- v250: Rubik 3×3 dễ nhìn hơn (màu xám, ảnh F2L cả khối, chia nhóm ★, mảnh thừa trong mờ, mũi tên xoay, nút icon, nền sáng/tối, cuộn trang, Thầy dạy)
- v251: Rubik 3×3 mũi tên xoay nhỏ hơn, chạy theo chiều xoay
- v252: Luyện 10 ngón: giảm nhấp nháy video YouTube
- v253: Luyện 10 ngón: ảnh bìa danh sách bài hát không còn chớp tắt
- v254: Rubik Thầy dạy: khối trong suốt thấy cả phía sau, lời giảng ngắn, xanh lá/xanh dương
- v255: Rubik Thầy dạy + Tra cứu: hết nháy, bấm nước có hoạt ảnh, mũi tên, play/pause gộp, tiến lùi từng nước, cách nghĩ xcross/khe sau, nhìn xuyên phía sau
- v256: Rubik F2L cho cả 4 khe không xoay khối, cách thay thế, Cách khác trong Thầy dạy
- v257: Xếp Hình thêm Đua 40 hàng, 2 phút, Đào đáy, Khối lạ và trò suy luận Nhét Hộp (hộp ngày, màn chơi, xem trước, gợi ý).
- v258: Xếp Hình, Nhét Hộp: chơi được bằng bàn phím, nút phản hồi khi bấm, thêm kiểm thử tests/xephinh.test.js; thêm skill từ affaan-m/ECC vào .claude/skills.
- v259: Xếp Hình và Nhét Hộp thiết kế lại: khối gỗ có khuôn mặt, hộp gỗ đóng nắp, giao diện sáng, phông Baloo 2 lưu sẵn trong kho.
- v260: Cờ vây thêm 13 câu đố, vòng cảnh báo đám còn 1 khí, giao diện mới.
- v261: Sudoku làm mới: gạch men, 3 đề mỗi ngày, giải xong lật ra tranh, tường tranh tháng, cầm số, gợi ý 3 nấc, luyện kỹ thuật.
- v262: Cờ vua thêm trang Giải đố (chess/do): 1218 câu tự tạo và kiểm tra bằng máy cờ, điểm trình độ, câu mỗi ngày, 3 phút, theo đòn, đường sáng giải thích.
- v263: Cờ vua và Giải đố có 6 mặt bàn, 3 bộ quân; mục Tiến bộ, lịch câu đố 12 tháng. Sudoku: tường tranh ngay trên trang, nút có chữ, thêm cài đặt, 5 màu men, bài học, 4 kỹ thuật nâng cao, khoe bằng ảnh.
- v264: bỏ Đua xe 3D, chuyển logo sang Đua Thú 3D. Đua Thú thêm chế độ Loại dần, 3 hạng tốc độ, sao thành tích, gara mũ và màu xe, vật phẩm nam châm, 3 góc nhìn, lái nghiêng máy, bục trao giải.
