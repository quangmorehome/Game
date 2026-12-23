/* Bay du lịch: các tuyến bay, lời giới thiệu (tự viết) và bản đồ */
(function () {
  // [tên, vĩ độ, kinh độ, [câu 1, câu 2]]
  var ROUTES = [
    { id: 'map-vn', t: 'Xuyên Việt', icon: '🇻🇳', d: 'Từ núi rừng Sa Pa đến đảo Phú Quốc', c: [
      ['Sa Pa', 22.34, 103.84, ['Sa Pa mờ sương bên dãy Hoàng Liên Sơn.', 'Ruộng bậc thang uốn lượn quanh sườn núi.']],
      ['Hà Nội', 21.03, 105.85, ['Hà Nội là thủ đô của Việt Nam.', 'Hồ Gươm nằm giữa lòng phố cổ.']],
      ['Hạ Long', 20.95, 107.08, ['Vịnh Hạ Long có hàng nghìn đảo đá.', 'Thuyền buồm lướt trên làn nước xanh.']],
      ['Ninh Bình', 20.25, 105.97, ['Ninh Bình có núi đá vôi và sông nước.', 'Du khách ngồi đò ngắm cảnh Tràng An.']],
      ['Phong Nha', 17.59, 106.28, ['Phong Nha nổi tiếng với nhiều hang động.', 'Sơn Đoòng là hang động rất lớn trên thế giới.']],
      ['Huế', 16.46, 107.59, ['Huế từng là kinh đô của triều Nguyễn.', 'Sông Hương chảy êm đềm qua thành phố.']],
      ['Đà Nẵng', 16.05, 108.21, ['Đà Nẵng có bãi biển dài và cát mịn.', 'Cầu Rồng phun lửa vào tối cuối tuần.']],
      ['Hội An', 15.88, 108.33, ['Phố cổ Hội An rực rỡ đèn lồng.', 'Chùa Cầu là biểu tượng của phố Hội.']],
      ['Nha Trang', 12.25, 109.19, ['Nha Trang đón nắng gió miền biển.', 'Ngoài khơi có nhiều hòn đảo xinh đẹp.']],
      ['Đà Lạt', 11.94, 108.44, ['Đà Lạt mát mẻ giữa rừng thông.', 'Hoa nở khắp nơi trên cao nguyên.']],
      ['Thành phố Hồ Chí Minh', 10.78, 106.70, ['Thành phố Hồ Chí Minh luôn nhộn nhịp.', 'Chợ Bến Thành là nơi quen thuộc với du khách.']],
      ['Cần Thơ', 10.03, 105.77, ['Cần Thơ nằm bên dòng sông Hậu.', 'Chợ nổi Cái Răng họp từ sáng sớm.']],
      ['Phú Quốc', 10.22, 103.96, ['Phú Quốc là hòn đảo lớn nhất Việt Nam.', 'Hoàng hôn trên biển đẹp đến ngỡ ngàng.']]
    ] },
    { id: 'map-tg', t: 'Vòng quanh thế giới', icon: '🌍', d: 'Cất cánh từ Hà Nội, đi một vòng Trái Đất', c: [
      ['Hà Nội', 21.03, 105.85, ['Chuyến bay vòng quanh thế giới bắt đầu.', 'Máy bay cất cánh từ thủ đô Hà Nội.']],
      ['Bangkok', 13.76, 100.50, ['Bangkok là thủ đô của Thái Lan.', 'Chùa vàng lấp lánh bên dòng sông lớn.']],
      ['New Delhi', 28.61, 77.21, ['New Delhi là thủ đô của Ấn Độ.', 'Chợ gia vị thơm lừng khắp phố.']],
      ['Dubai', 25.20, 55.27, ['Dubai mọc lên giữa sa mạc và biển.', 'Tháp Burj Khalifa cao chọc trời.']],
      ['Cairo', 30.04, 31.24, ['Cairo nằm bên dòng sông Nile.', 'Kim tự tháp Giza đứng cạnh thành phố.']],
      ['Rome', 41.90, 12.50, ['Rome là thủ đô của nước Ý.', 'Đấu trường La Mã đã gần hai nghìn năm tuổi.']],
      ['Paris', 48.86, 2.35, ['Paris nổi tiếng với tháp Eiffel.', 'Dòng sông Seine chảy qua kinh đô ánh sáng.']],
      ['London', 51.51, -0.13, ['London có đồng hồ Big Ben cổ kính.', 'Xe buýt đỏ hai tầng chạy khắp phố.']],
      ['New York', 40.71, -74.01, ['New York là thành phố không ngủ.', 'Tượng Nữ thần Tự do đứng giữa vịnh.']],
      ['San Francisco', 37.77, -122.42, ['San Francisco có cầu Cổng Vàng màu đỏ cam.', 'Xe điện leo lên những con dốc cao.']],
      ['Tokyo', 35.68, 139.69, ['Tokyo là thủ đô của Nhật Bản.', 'Mùa xuân hoa anh đào nở trắng hồng.']],
      ['Sydney', -33.87, 151.21, ['Sydney có nhà hát hình vỏ sò.', 'Cầu cảng bắc ngang vịnh nước trong xanh.']],
      ['Hà Nội', 21.03, 105.85, ['Máy bay quay về Hà Nội thân yêu.', 'Chuyến đi vòng quanh thế giới đã trọn vẹn.']]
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

  var NS = 'http://www.w3.org/2000/svg';
  function el(tag, at, parent) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }

  function make(box, route) {
    var P = route.pts, L = window.LT_LAND;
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
    var line = P.map(function (p, i) { return (i ? 'L' : 'M') + p.x + ' ' + p.y; }).join('');
    el('path', { d: line, 'class': 'plan' }, svg);
    var done = el('path', { d: '', 'class': 'flown' }, svg);
    var marks = [];
    function mark(x, y, cls, text, below) {
      var g = el('g', { 'class': cls }, svg);
      if (cls !== 'isle') el('circle', { r: 5 }, g);
      else [[-9, 2], [-1, -4], [8, 3], [2, 8]].forEach(function (d) { el('circle', { cx: d[0], cy: d[1], r: 1.8 }, g); });
      var t = el('text', { y: below ? 22 : -10, 'text-anchor': 'middle' }, g); t.textContent = text;
      marks.push({ g: g, x: x, y: y }); return g;
    }
    [-360, 0, 360].forEach(function (dx) {
      mark(112 + dx, -16.5, 'isle', 'QĐ. Hoàng Sa (Việt Nam)', false);
      mark(114 + dx, -9.6, 'isle', 'QĐ. Trường Sa (Việt Nam)', true);
    });
    var cities = P.map(function (p) { return mark(p.x, p.y, 'city', p.n, false); });
    var plane = el('g', { 'class': 'plane' }, svg);
    el('path', { d: 'M17 0C17 2 14 3 11 3H5L-4 16H-8L-4 3H-11L-15 8H-18L-16 0L-18 -8H-15L-11 -3H-4L-8 -16H-4L5 -3H11C14 -3 17 -2 17 0Z' }, plane);

    var view = null, cur = null, ang = 0;
    function size() { return { w: box.clientWidth || 360, h: box.clientHeight || 200 }; }
    // khung nhìn chứa trọn chặng đang bay
    function goal(i) {
      var a = P[Math.max(0, i - 1)], z = P[i === 0 ? 1 : i], s = size(), asp = s.w / s.h;
      var w = Math.max(Math.abs(z.x - a.x) * 1.5, Math.abs(z.y - a.y) * 1.6 * asp, 7 * Math.max(1, asp * .8));
      return { x: (a.x + z.x) / 2, y: (a.y + z.y) / 2, w: w };
    }
    return {
      // i: thành phố đang bay tới, f: phần đã gõ của chặng (0..1)
      update: function (i, f, dt, snap) {
        var a = P[Math.max(0, i - 1)], z = P[i], tx = a.x + (z.x - a.x) * f, ty = a.y + (z.y - a.y) * f;
        var k = snap ? 1 : Math.min(1, dt * 5), kv = snap ? 1 : Math.min(1, dt * 2.5);
        if (!cur) cur = { x: tx, y: ty };
        cur.x += (tx - cur.x) * k; cur.y += (ty - cur.y) * k;
        var g = goal(i);
        if (!view || snap) view = g; else { view.x += (g.x - view.x) * kv; view.y += (g.y - view.y) * kv; view.w += (g.w - view.w) * kv; }
        var s = size(), h = view.w * s.h / s.w, u = view.w / s.w;
        svg.setAttribute('viewBox', (view.x - view.w / 2) + ' ' + (view.y - h / 2) + ' ' + view.w + ' ' + h);
        marks.forEach(function (m) { m.g.setAttribute('transform', 'translate(' + m.x + ' ' + m.y + ') scale(' + u + ')'); });
        cities.forEach(function (c, j) {
          var near = j === i || j === i - 1 || (i === 0 && j === 1);
          c.setAttribute('class', 'city' + (j < i ? ' was' : '') + (j === i ? ' to' : '') + (near ? '' : ' far'));
        });
        // hướng máy bay theo chặng hiện tại
        var p0 = i === 0 ? P[0] : a, p1 = i === 0 ? P[1] : z, want = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI;
        ang += (((want - ang + 540) % 360) - 180) * (snap ? 1 : kv * 1.6);
        plane.setAttribute('transform', 'translate(' + cur.x + ' ' + cur.y + ') rotate(' + ang + ') scale(' + u * (s.w < 500 ? .8 : 1.05) + ')');
        var d = ''; for (var j = 0; j < i; j++) d += (j ? 'L' : 'M') + P[j].x + ' ' + P[j].y;
        done.setAttribute('d', i ? d + 'L' + cur.x + ' ' + cur.y : '');
      }
    };
  }
  window.LTMAP = { ROUTES: ROUTES, make: make };
})();
