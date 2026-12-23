/* Bay du lịch: các tuyến bay, lời giới thiệu (tự viết) và bản đồ */
(function () {
  // [tên, vĩ độ, kinh độ, [câu 1, câu 2]]
  // [sân bay, vĩ độ, kinh độ, [câu 1: hạ cánh, câu 2: khám phá], mã tỉnh, độ rộng khung khi phóng (tuỳ chọn)]
  var AIR = [
    ['Điện Biên', 21.397, 103.008, ['Sân bay Điện Biên nằm giữa lòng chảo Mường Thanh.', 'Nơi đây ghi dấu chiến thắng Điện Biên Phủ lịch sử.'], '11_dien_bien'],
    ['Nội Bài', 21.221, 105.807, ['Sân bay Nội Bài đón khách đến thủ đô Hà Nội.', 'Hồ Gươm nằm giữa lòng phố cổ.'], '01_ha_noi'],
    ['Cát Bi', 20.819, 106.725, ['Sân bay Cát Bi đưa bạn đến Hải Phòng.', 'Thành phố cảng rực đỏ mùa hoa phượng.'], '31_hai_phong'],
    ['Vân Đồn', 21.118, 107.414, ['Sân bay Vân Đồn thuộc tỉnh Quảng Ninh.', 'Vịnh Hạ Long có hàng nghìn đảo đá.'], '22_quang_ninh'],
    ['Thọ Xuân', 19.901, 105.468, ['Sân bay Thọ Xuân thuộc tỉnh Thanh Hóa.', 'Biển Sầm Sơn đông vui mỗi mùa hè.'], '38_thanh_hoa'],
    ['Vinh', 18.737, 105.671, ['Sân bay Vinh thuộc tỉnh Nghệ An.', 'Làng Sen là quê hương Bác Hồ.'], '40_nghe_an'],
    ['Đồng Hới', 17.515, 106.591, ['Sân bay Đồng Hới thuộc tỉnh Quảng Trị.', 'Động Phong Nha lung linh sâu trong núi đá.'], '44_quang_tri'],
    ['Phú Bài', 16.401, 107.703, ['Sân bay Phú Bài đưa bạn về với Huế.', 'Sông Hương chảy êm đềm qua cố đô.'], '46_hue'],
    ['Đà Nẵng', 16.044, 108.199, ['Sân bay Đà Nẵng ở ngay gần trung tâm thành phố.', 'Cầu Rồng phun lửa vào tối cuối tuần.'], '48_da_nang', 2.2],
    ['Chu Lai', 15.406, 108.706, ['Sân bay Chu Lai nay thuộc thành phố Đà Nẵng.', 'Phố cổ Hội An rực rỡ đèn lồng.'], '48_da_nang'],
    ['Pleiku', 14.004, 108.017, ['Sân bay Pleiku đón bạn lên tỉnh Gia Lai.', 'Biển Hồ trong xanh giữa cao nguyên.'], '52_gia_lai'],
    ['Phù Cát', 13.955, 109.042, ['Sân bay Phù Cát nay thuộc tỉnh Gia Lai.', 'Biển Quy Nhơn yên bình và thơ mộng.'], '52_gia_lai'],
    ['Tuy Hòa', 13.050, 109.334, ['Sân bay Tuy Hòa nay thuộc tỉnh Đắk Lắk.', 'Gành Đá Đĩa có những khối đá xếp chồng.'], '66_dak_lak'],
    ['Buôn Ma Thuột', 12.668, 108.120, ['Sân bay Buôn Ma Thuột thuộc tỉnh Đắk Lắk.', 'Hương cà phê thơm lừng khắp phố núi.'], '66_dak_lak'],
    ['Cam Ranh', 11.998, 109.219, ['Sân bay Cam Ranh thuộc tỉnh Khánh Hòa.', 'Biển Nha Trang trong xanh đầy nắng gió.'], '56_khanh_hoa'],
    ['Liên Khương', 11.750, 108.367, ['Sân bay Liên Khương thuộc tỉnh Lâm Đồng.', 'Đà Lạt mát mẻ giữa rừng thông.'], '68_lam_dong'],
    ['Tân Sơn Nhất', 10.819, 106.652, ['Sân bay Tân Sơn Nhất luôn nhộn nhịp.', 'Chợ Bến Thành là nơi quen thuộc với du khách.'], '79_ho_chi_minh', 2],
    ['Côn Đảo', 8.732, 106.633, ['Sân bay Côn Đảo nằm trên hòn đảo giữa biển.', 'Côn Đảo nay thuộc Thành phố Hồ Chí Minh.'], '79_ho_chi_minh', 0.7],
    ['Cần Thơ', 10.085, 105.712, ['Sân bay Cần Thơ nằm giữa miền Tây sông nước.', 'Chợ nổi Cái Răng họp từ sáng sớm.'], '92_can_tho'],
    ['Rạch Giá', 9.958, 105.132, ['Sân bay Rạch Giá nay thuộc tỉnh An Giang.', 'Phố biển đón những chuyến tàu ra đảo.'], '91_an_giang'],
    ['Phú Quốc', 10.170, 103.993, ['Sân bay Phú Quốc đưa bạn đến đảo ngọc.', 'Hoàng hôn trên biển đẹp đến ngỡ ngàng.'], '91_an_giang', 1.3],
    ['Cà Mau', 9.178, 105.178, ['Sân bay Cà Mau ở cực nam Tổ quốc.', 'Rừng đước xanh ngát vươn ra biển.'], '96_ca_mau']
  ];
  // Đường bộ: [địa danh, vĩ độ, kinh độ, [2 câu], mã tỉnh, độ rộng khung (0 = cả tỉnh), [điểm đi qua trước khi đến]]
  var ROAD = [
    ['Mộc Châu', 20.85, 104.63, ['Chuyến xe bắt đầu từ Mộc Châu tỉnh Sơn La.', 'Đồi chè xanh trải dài trên cao nguyên.'], '14_son_la', 0],
    ['Điện Biên Phủ', 21.39, 103.02, ['Xe đến Điện Biên Phủ tỉnh Điện Biên.', 'Đồi A1 ghi dấu chiến thắng lịch sử.'], '11_dien_bien', 0, [[21.33, 103.91], [21.60, 103.42]]],
    ['Lai Châu', 22.39, 103.47, ['Qua đèo cao là đến tỉnh Lai Châu.', 'Núi rừng Tây Bắc trùng điệp trong mây.'], '12_lai_chau', 0, [[22.06, 103.16]]],
    ['Sa Pa', 22.34, 103.84, ['Sa Pa thuộc tỉnh Lào Cai.', 'Ruộng bậc thang uốn lượn quanh sườn núi.'], '15_lao_cai', 0],
    ['Đền Hùng', 21.37, 105.32, ['Đền Hùng nằm ở tỉnh Phú Thọ.', 'Người Việt nhớ ngày giỗ Tổ mùng mười tháng ba.'], '25_phu_tho', 0, [[22.48, 103.97], [21.72, 104.90]]],
    ['Đồng Văn', 23.28, 105.36, ['Cao nguyên đá Đồng Văn nay thuộc tỉnh Tuyên Quang.', 'Hoa tam giác mạch nở hồng triền núi.'], '08_tuyen_quang', 0, [[21.82, 105.21], [22.83, 104.98]]],
    ['Bản Giốc', 22.85, 106.72, ['Thác Bản Giốc thuộc tỉnh Cao Bằng.', 'Dòng nước trắng xóa đổ giữa núi rừng.'], '04_cao_bang', 0, [[22.67, 106.25]]],
    ['Lạng Sơn', 21.85, 106.76, ['Xe xuôi về tỉnh Lạng Sơn.', 'Động Tam Thanh nổi tiếng từ bao đời nay.'], '20_lang_son', 0],
    ['Thái Nguyên', 21.59, 105.84, ['Thái Nguyên là xứ sở của trà ngon.', 'Hồ Núi Cốc yên ả giữa những đồi xanh.'], '19_thai_nguyen', 0],
    ['Bắc Ninh', 21.19, 106.07, ['Bắc Ninh là quê hương dân ca quan họ.', 'Liền anh liền chị hát bên thuyền rồng.'], '24_bac_ninh', 0],
    ['Hà Nội', 21.03, 105.85, ['Xe đưa bạn đến thủ đô Hà Nội.', 'Hồ Gươm nằm giữa lòng phố cổ.'], '01_ha_noi', 0],
    ['Phố Hiến', 20.66, 106.06, ['Phố Hiến thuộc tỉnh Hưng Yên.', 'Nhãn lồng ngọt thơm là đặc sản nơi đây.'], '33_hung_yen', 0],
    ['Hải Phòng', 20.86, 106.68, ['Xe đến thành phố cảng Hải Phòng.', 'Hoa phượng đỏ rực khắp phố hè.'], '31_hai_phong', 0],
    ['Hạ Long', 20.95, 107.08, ['Hạ Long thuộc tỉnh Quảng Ninh.', 'Thuyền buồm lướt trên vịnh nước xanh.'], '22_quang_ninh', 0],
    ['Tràng An', 20.25, 105.92, ['Tràng An thuộc tỉnh Ninh Bình.', 'Du khách ngồi đò ngắm núi đá và sông nước.'], '37_ninh_binh', 0, [[20.85, 106.68], [20.45, 106.34]]],
    ['Thành nhà Hồ', 20.08, 105.60, ['Thành nhà Hồ nằm ở tỉnh Thanh Hóa.', 'Tường thành đá đã đứng vững hơn sáu trăm năm.'], '38_thanh_hoa', 0],
    ['Làng Sen', 18.67, 105.55, ['Làng Sen thuộc tỉnh Nghệ An.', 'Đây là quê hương của Bác Hồ.'], '40_nghe_an', 0, [[19.80, 105.77], [19.20, 105.72]]],
    ['Đồng Lộc', 18.42, 105.72, ['Xe dừng chân ở ngã ba Đồng Lộc tỉnh Hà Tĩnh.', 'Nơi đây tưởng nhớ mười cô gái thanh niên xung phong.'], '42_ha_tinh', 0],
    ['Phong Nha', 17.59, 106.28, ['Phong Nha nay thuộc tỉnh Quảng Trị.', 'Sơn Đoòng là hang động rất lớn trên thế giới.'], '44_quang_tri', 0, [[18.00, 106.40], [17.70, 106.42]]],
    ['Huế', 16.46, 107.59, ['Thành phố Huế từng là kinh đô triều Nguyễn.', 'Sông Hương chảy êm đềm qua cố đô.'], '46_hue', 0, [[17.47, 106.60], [16.82, 107.10]]],
    ['Đà Nẵng', 16.05, 108.21, ['Đà Nẵng có bãi biển dài và cát mịn.', 'Cầu Rồng phun lửa vào tối cuối tuần.'], '48_da_nang', 2.2, [[16.24, 108.08]]],
    ['Hội An', 15.88, 108.33, ['Hội An nay thuộc thành phố Đà Nẵng.', 'Phố cổ rực rỡ đèn lồng về đêm.'], '48_da_nang', 1.2],
    ['Quảng Ngãi', 15.12, 108.80, ['Xe tiếp tục vào tỉnh Quảng Ngãi.', 'Ngoài khơi là đảo Lý Sơn thơm mùi tỏi.'], '51_quang_ngai', 0, [[15.57, 108.47]]],
    ['Pleiku', 13.98, 108.00, ['Pleiku là phố núi của tỉnh Gia Lai.', 'Biển Hồ trong xanh giữa cao nguyên.'], '52_gia_lai', 0, [[14.35, 108.00]]],
    ['Quy Nhơn', 13.78, 109.22, ['Quy Nhơn nay thuộc tỉnh Gia Lai.', 'Bãi biển yên bình và thơ mộng.'], '52_gia_lai', 0, [[13.96, 108.65]]],
    ['Gành Đá Đĩa', 13.35, 109.29, ['Gành Đá Đĩa nay thuộc tỉnh Đắk Lắk.', 'Những khối đá xếp chồng lên nhau kỳ lạ.'], '66_dak_lak', 0],
    ['Buôn Ma Thuột', 12.68, 108.04, ['Buôn Ma Thuột là thủ phủ cà phê.', 'Hương cà phê thơm lừng khắp phố núi.'], '66_dak_lak', 0, [[13.09, 109.30], [12.90, 108.45]]],
    ['Nha Trang', 12.25, 109.19, ['Nha Trang thuộc tỉnh Khánh Hòa.', 'Ngoài khơi có nhiều hòn đảo xinh đẹp.'], '56_khanh_hoa', 0, [[12.70, 108.75]]],
    ['Đà Lạt', 11.94, 108.44, ['Đà Lạt thuộc tỉnh Lâm Đồng.', 'Hoa nở khắp nơi giữa rừng thông.'], '68_lam_dong', 0, [[12.10, 108.75]]],
    ['Mũi Né', 10.95, 108.29, ['Mũi Né nay cũng thuộc tỉnh Lâm Đồng.', 'Đồi cát vàng trải dài bên bờ biển.'], '68_lam_dong', 0, [[11.60, 108.37]]],
    ['Cát Tiên', 11.43, 107.43, ['Vườn quốc gia Cát Tiên nằm ở Đồng Nai.', 'Rừng già là nhà của nhiều loài chim thú.'], '75_dong_nai', 0, [[11.20, 108.00]]],
    ['Vũng Tàu', 10.35, 107.08, ['Vũng Tàu nay thuộc Thành phố Hồ Chí Minh.', 'Ngọn hải đăng nhìn ra biển rộng.'], '79_ho_chi_minh', 1.2, [[10.95, 107.15]]],
    ['TP. Hồ Chí Minh', 10.78, 106.70, ['Thành phố Hồ Chí Minh luôn nhộn nhịp.', 'Chợ Bến Thành là nơi quen thuộc với du khách.'], '79_ho_chi_minh', 2, [[10.75, 107.05]]],
    ['Núi Bà Đen', 11.37, 106.17, ['Núi Bà Đen là nóc nhà của tỉnh Tây Ninh.', 'Cáp treo đưa du khách lên đỉnh núi.'], '80_tay_ninh', 0],
    ['Sa Đéc', 10.30, 105.76, ['Sa Đéc thuộc tỉnh Đồng Tháp.', 'Làng hoa rực rỡ đón mùa xuân về.'], '82_dong_thap', 0, [[10.95, 106.45], [10.54, 106.40], [10.45, 105.95]]],
    ['Bến Tre', 10.24, 106.38, ['Bến Tre nay thuộc tỉnh Vĩnh Long.', 'Xứ dừa xanh mát bên những con kênh.'], '86_vinh_long', 0, [[10.25, 105.97]]],
    ['Cần Thơ', 10.03, 105.77, ['Cần Thơ nằm bên dòng sông Hậu.', 'Chợ nổi Cái Răng họp từ sáng sớm.'], '92_can_tho', 0, [[10.25, 105.97]]],
    ['Đất Mũi', 8.63, 104.73, ['Đất Mũi Cà Mau ở cực nam Tổ quốc.', 'Rừng đước xanh ngát vươn ra biển.'], '96_ca_mau', 0, [[9.60, 105.60], [9.18, 105.15]]],
    ['Phú Quốc', 10.22, 103.96, ['Xe lên phà từ Hà Tiên ra Phú Quốc.', 'Đảo ngọc Phú Quốc nay thuộc tỉnh An Giang.'], '91_an_giang', 1.3, [[9.18, 105.15], [10.01, 105.08], [10.38, 104.49]]]
  ];
  // tuyến theo miền: điểm đầu không cần đường đi tới
  function part(a, b) { var c = ROAD.slice(a, b); c[0] = c[0].slice(0, 6); return c; }
  var ROUTES = [
    { id: 'map-oto-bac', t: 'Lái xe miền Bắc', icon: '⛰️', d: 'Mộc Châu đến Tràng An', c: part(0, 15), vn: true, car: true },
    { id: 'map-oto-trung', t: 'Lái xe miền Trung', icon: '🌊', d: 'Thành nhà Hồ đến Mũi Né', c: part(15, 30), vn: true, car: true },
    { id: 'map-oto-nam', t: 'Lái xe miền Nam', icon: '🛶', d: 'Cát Tiên đến Phú Quốc', c: part(30, 39), vn: true, car: true },
    { id: 'map-oto', t: 'Xuyên Việt bằng ô tô', icon: '🚗', d: 'Đi đủ 34 tỉnh, thành', c: ROAD, vn: true, car: true },
    { id: 'map-bac', t: 'Bay miền Bắc', icon: '🏔️', d: 'Điện Biên đến Vinh', c: AIR.slice(0, 6), vn: true },
    { id: 'map-trung', t: 'Bay miền Trung', icon: '🏖️', d: 'Đồng Hới đến Liên Khương', c: AIR.slice(6, 16), vn: true },
    { id: 'map-nam', t: 'Bay miền Nam', icon: '🌴', d: 'Tân Sơn Nhất đến Cà Mau', c: AIR.slice(16), vn: true },
    { id: 'map-vn', t: 'Bay Xuyên Việt', icon: '🇻🇳', d: 'Đủ 22 sân bay đang khai thác', c: AIR, vn: true },
    { id: 'map-tg', t: 'Vòng quanh thế giới', icon: '🌍', d: 'Cất cánh từ Hà Nội, đi một vòng Trái Đất', c: [
      ['Hà Nội', 21.03, 105.85, ['Chuyến bay vòng quanh thế giới bắt đầu.', 'Máy bay cất cánh từ thủ đô Hà Nội.'], 'Vietnam'],
      ['Bangkok', 13.76, 100.50, ['Bangkok là thủ đô của Thái Lan.', 'Chùa vàng lấp lánh bên dòng sông lớn.'], 'Thailand'],
      ['New Delhi', 28.61, 77.21, ['New Delhi là thủ đô của Ấn Độ.', 'Chợ gia vị thơm lừng khắp phố.'], 'India'],
      ['Dubai', 25.20, 55.27, ['Dubai mọc lên giữa sa mạc và biển.', 'Tháp Burj Khalifa cao chọc trời.'], 'United Arab Emirates'],
      ['Cairo', 30.04, 31.24, ['Cairo nằm bên dòng sông Nile.', 'Kim tự tháp Giza đứng cạnh thành phố.'], 'Egypt'],
      ['Rome', 41.90, 12.50, ['Rome là thủ đô của nước Ý.', 'Đấu trường La Mã đã gần hai nghìn năm tuổi.'], 'Italy'],
      ['Paris', 48.86, 2.35, ['Paris nổi tiếng với tháp Eiffel.', 'Dòng sông Seine chảy qua kinh đô ánh sáng.'], 'France'],
      ['London', 51.51, -0.13, ['London có đồng hồ Big Ben cổ kính.', 'Xe buýt đỏ hai tầng chạy khắp phố.'], 'United Kingdom'],
      ['New York', 40.71, -74.01, ['New York là thành phố không ngủ.', 'Tượng Nữ thần Tự do đứng giữa vịnh.'], 'United States of America'],
      ['San Francisco', 37.77, -122.42, ['San Francisco có cầu Cổng Vàng màu đỏ cam.', 'Xe điện leo lên những con dốc cao.'], 'United States of America'],
      ['Tokyo', 35.68, 139.69, ['Tokyo là thủ đô của Nhật Bản.', 'Mùa xuân hoa anh đào nở trắng hồng.'], 'Japan'],
      ['Sydney', -33.87, 151.21, ['Sydney có nhà hát hình vỏ sò.', 'Cầu cảng bắc ngang vịnh nước trong xanh.'], 'Australia'],
      ['Hà Nội', 21.03, 105.85, ['Máy bay quay về Hà Nội thân yêu.', 'Chuyến đi vòng quanh thế giới đã trọn vẹn.'], 'Vietnam']
    ] }
  ];
  // kinh độ "trải phẳng": mỗi chặng đi theo đường ngắn hơn
  ROUTES.forEach(function (r) {
    var prev = null;
    r.pts = r.c.map(function (c) {
      var x = c[2];
      if (prev !== null) { while (x - prev > 180) x -= 360; while (x - prev < -180) x += 360; }
      prev = x; return { n: c[0], x: x, y: -c[1] };
    });
  });

  ROUTES.forEach(function (r) { // mỗi chặng là một đường gấp khúc
    r.legs = r.pts.map(function (p, i) {
      if (!i) return [p];
      return [r.pts[i - 1]].concat((r.c[i][6] || []).map(function (v) { return { x: v[1], y: -v[0] }; }), [p]);
    });
  });
  // vị trí và hướng tại phần f của đường gấp khúc
  function along(leg, f) {
    var len = [], total = 0, j;
    for (j = 1; j < leg.length; j++) { len.push(Math.hypot(leg[j].x - leg[j - 1].x, leg[j].y - leg[j - 1].y)); total += len[j - 1]; }
    var d = total * f;
    for (j = 0; j < len.length - 1 && d > len[j]; j++) d -= len[j];
    var a = leg[j], z = leg[j + 1], t = len[j] ? Math.min(1, d / len[j]) : 1;
    return { x: a.x + (z.x - a.x) * t, y: a.y + (z.y - a.y) * t, k: j, ang: Math.atan2(z.y - a.y, z.x - a.x) * 180 / Math.PI };
  }
  function path(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p.x + ' ' + p.y; }).join(''); }

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }

  function make(box, route) {
    var P = route.pts, G = route.legs, L = window.LT_LAND, vn = route.vn, car = route.car;
    box.innerHTML = '';
    var svg = el('svg', { 'class': 'mapsvg', preserveAspectRatio: 'xMidYMid slice' }, box);
    var defs = el('defs', {}, svg), b = L.box;
    var cp = el('clipPath', { id: 'ltOutVn' }, defs);
    el('path', { d: 'M-600 -100H900V100H-600Z M' + b[0] + ' ' + -b[3] + 'V' + -b[2] + 'H' + b[1] + 'V' + -b[3] + 'Z', 'clip-rule': 'evenodd' }, cp);
    [-360, 0, 360].forEach(function (dx) {
      var g = el('g', { transform: 'translate(' + dx + ' 0)' }, svg);
      el('path', { d: L.w, 'class': 'land', 'clip-path': 'url(#ltOutVn)' }, g);
      el('path', { d: L.vn, 'class': 'land' }, g);
    });
    // tỉnh thành (tuyến trong nước) hoặc đường viền các nước đến (tuyến thế giới)
    var areas = {}, info = {};
    if (vn) window.LT_PROV.forEach(function (p) {
      areas[p[0]] = [el('path', { d: p[1], 'class': 'prov' }, svg)]; info[p[0]] = p[2];
    });
    else route.c.forEach(function (c) {
      var k = c[4]; if (areas[k] || !window.LT_CTRY[k]) return;
      areas[k] = [-360, 0, 360].map(function (dx) { return el('path', { d: window.LT_CTRY[k], 'class': 'prov ctry', transform: 'translate(' + dx + ' 0)' }, svg); });
    });
    var all = [P[0]]; G.forEach(function (g, i) { if (i) all = all.concat(g.slice(1)); });
    el('path', { d: path(all), 'class': car ? 'road' : 'plan' }, svg);
    var done = el('path', { d: '', 'class': 'flown' }, svg);
    var marks = [], names = [];
    function mark(x, y, cls, text, below) {
      var g = el('g', { 'class': cls }, svg);
      if (cls === 'isle') [[-9, 2], [-1, -4], [8, 3], [2, 8]].forEach(function (d) { el('circle', { cx: d[0], cy: d[1], r: 1.8 }, g); });
      else if (cls !== 'pname') el('circle', { r: 5 }, g);
      var t = el('text', { y: cls === 'pname' ? 4 : below ? 24 : -10, 'text-anchor': 'middle' }, g); t.textContent = text;
      var m = { g: g, t: t, x: x, y: y }; marks.push(m); return m;
    }
    if (vn) window.LT_PROV.forEach(function (p) {
      var bb = p[2], n = PNAME[p[0]] || p[0];
      var m = mark((bb[0] + bb[2]) / 2, -(bb[1] + bb[3]) / 2, 'pname', n); m.k = p[0]; m.wd = bb[2] - bb[0]; names.push(m);
    });
    [-360, 0, 360].forEach(function (dx) {
      mark(112 + dx, -16.5, 'isle', 'QĐ. Hoàng Sa (Việt Nam)', false);
      mark(114 + dx, -9.6, 'isle', 'QĐ. Trường Sa (Việt Nam)', true);
    });
    var cities = P.map(function (p) { return mark(p.x, p.y, 'city', p.n, true); });
    var plane = el('g', { 'class': 'plane' }, svg);
    if (car) { // ô tô nhìn từ trên, đầu xe hướng sang phải
      [[-11, -11], [6, -11], [-11, 7], [6, 7]].forEach(function (w) { el('rect', { x: w[0], y: w[1], width: 7, height: 4, rx: 1.5, 'class': 'wheel' }, plane); });
      el('rect', { x: -15, y: -9, width: 30, height: 18, rx: 6, 'class': 'body' }, plane);
      el('path', { d: 'M3 -6.5L8 -5Q9.5 0 8 5L3 6.5ZM-9 -6L-5 -6V6L-9 6Q-10.5 0 -9 -6Z', 'class': 'glass' }, plane);
    } else el('path', { d: 'M17 0C17 2 14 3 11 3H5L-4 16H-8L-4 3H-11L-15 8H-18L-16 0L-18 -8H-15L-11 -3H-4L-8 -16H-4L5 -3H11C14 -3 17 -2 17 0Z' }, plane);

    var view = null, cur = null, ang = 0, leg = -1, prog = 0;
    function size() { return { w: box.clientWidth || 360, h: box.clientHeight || 200 }; }
    function goal(i, zoom) {
      var s = size(), asp = s.w / s.h, c = route.c[i];
      if (zoom) { // phóng vào tỉnh / nước của điểm đến
        if (!vn) return { x: P[i].x, y: P[i].y, w: Math.max(14, 9 * asp) };
        if (c[5]) return { x: P[i].x, y: P[i].y, w: Math.max(c[5], c[5] * asp * .7) };
        var bb = info[c[4]];
        return { x: (bb[0] + bb[2]) / 2, y: -(bb[1] + bb[3]) / 2, w: Math.max((bb[2] - bb[0]) * 1.4, (bb[3] - bb[1]) * 1.3 * asp, .9) };
      }
      var g = G[i === 0 ? 1 : i], xs = g.map(function (p) { return p.x; }), ys = g.map(function (p) { return p.y; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var w = Math.max((x1 - x0) * 1.5, (y1 - y0) * 1.6 * asp, (vn ? 3 : 7) * Math.max(1, asp * .8));
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: w };
    }
    return {
      // i: điểm đang tới, f: phần đường đã bay (0..1), zoom: đã hạ cánh
      update: function (i, f, zoom, dt, snap) {
        var k = snap ? 1 : Math.min(1, dt * 5), kv = snap ? 1 : Math.min(1, dt * 2.5);
        // xe bám theo đường: nội suy phần đường đã đi, không cắt góc
        if (i !== leg) { leg = i; prog = 0; }
        prog += ((i ? f : 0) - prog) * k;
        var pos = i ? along(G[i], prog) : { x: P[0].x, y: P[0].y, k: 0, ang: along(G[1], 0).ang };
        cur = pos;
        var g = goal(i, zoom);
        if (!view || snap) view = g; else { view.x += (g.x - view.x) * kv; view.y += (g.y - view.y) * kv; view.w += (g.w - view.w) * kv; }
        var s = size(), h = view.w * s.h / s.w, u = view.w / s.w;
        svg.setAttribute('viewBox', (view.x - view.w / 2) + ' ' + (view.y - h / 2) + ' ' + view.w + ' ' + h);
        marks.forEach(function (m) { m.g.setAttribute('transform', 'translate(' + m.x + ' ' + m.y + ') scale(' + u + ')'); });
        var dest = route.c[i][4], seen = {};
        for (var q = 0; q < i; q++) seen[route.c[q][4]] = 1;
        Object.keys(areas).forEach(function (key) {
          var cls = 'prov' + (vn ? '' : ' ctry') + (key === dest ? ' dest' : seen[key] ? ' was' : '');
          areas[key].forEach(function (e) { e.setAttribute('class', cls); });
        });
        names.forEach(function (m) { var twin = P.some(function (c) { return c.n === PNAME[m.k]; }); m.g.style.display = !twin && m.wd / u > 62 && (m.k === dest || u < .03) ? '' : 'none'; m.g.setAttribute('class', 'pname' + (m.k === dest ? ' dest' : '')); });
        cities.forEach(function (m, j) {
          var near = j === i || j === i - 1 || (i === 0 && j === 1);
          m.g.setAttribute('class', 'city' + (j < i ? ' was' : '') + (j === i ? ' to' : '') + (near ? '' : ' far'));
        });
        var want = pos.ang;
        ang += (((want - ang + 540) % 360) - 180) * (snap ? 1 : Math.min(1, kv * 1.6));
        plane.setAttribute('transform', 'translate(' + cur.x + ' ' + cur.y + ') rotate(' + ang + ') scale(' + u * (s.w < 500 ? .8 : 1.05) + ')');
        var went = [P[0]];
        for (var j = 1; j < i; j++) went = went.concat(G[j].slice(1));
        if (i) went = went.concat(G[i].slice(1, pos.k + 1), [cur]);
        done.setAttribute('d', i ? path(went) : '');
      }
    };
  }
  var PNAME = { '01_ha_noi': 'Hà Nội', '04_cao_bang': 'Cao Bằng', '08_tuyen_quang': 'Tuyên Quang', '11_dien_bien': 'Điện Biên', '12_lai_chau': 'Lai Châu', '14_son_la': 'Sơn La', '15_lao_cai': 'Lào Cai', '19_thai_nguyen': 'Thái Nguyên', '20_lang_son': 'Lạng Sơn', '22_quang_ninh': 'Quảng Ninh', '24_bac_ninh': 'Bắc Ninh', '25_phu_tho': 'Phú Thọ', '31_hai_phong': 'Hải Phòng', '33_hung_yen': 'Hưng Yên', '37_ninh_binh': 'Ninh Bình', '38_thanh_hoa': 'Thanh Hóa', '40_nghe_an': 'Nghệ An', '42_ha_tinh': 'Hà Tĩnh', '44_quang_tri': 'Quảng Trị', '46_hue': 'Huế', '48_da_nang': 'Đà Nẵng', '51_quang_ngai': 'Quảng Ngãi', '52_gia_lai': 'Gia Lai', '56_khanh_hoa': 'Khánh Hòa', '66_dak_lak': 'Đắk Lắk', '68_lam_dong': 'Lâm Đồng', '75_dong_nai': 'Đồng Nai', '79_ho_chi_minh': 'TP. Hồ Chí Minh', '80_tay_ninh': 'Tây Ninh', '82_dong_thap': 'Đồng Tháp', '86_vinh_long': 'Vĩnh Long', '91_an_giang': 'An Giang', '92_can_tho': 'Cần Thơ', '96_ca_mau': 'Cà Mau' };
  window.LTMAP = { ROUTES: ROUTES, make: make, PNAME: PNAME };
})();
