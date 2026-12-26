/* Sách khai cuộc cờ tướng: soạn tay các đường tiêu biểu (không phải toàn bộ lý thuyết).
   Mỗi mục: [tên, chuỗi nước dạng toạ độ, giải thích]. Mục có giải thích hiện trong bài "Khai cuộc". */
(function(root){
'use strict';
var LINES=[
["Pháo đầu","h2e2"],
["Pháo đầu đối Bình phong mã","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7","Đen đưa hai Mã lên che Tốt giữa (bình phong mã), cách chống Pháo đầu chắc chắn và được chơi nhiều."],
["Bình phong mã đối Tiến Binh 7","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 c3c4 g6g5"],
["Pháo đầu Xe quá hà","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 c3c4 g6g5 h0h6","Đỏ đưa Xe qua sông sớm để ép Đen. Đường này giằng co nhiều."],
["Tả mã bàn hà","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 c3c4 g6g5 h0h6 g7f5 b0c2 c9e7","Đen nhảy Mã bên trái lên bờ sông để phản công."],
["Bình pháo đổi Xe","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 c3c4 g6g5 h0h6 h7i7 h6g6 i7i8 b0c2 d9e8 b2a2 i8g8 g6f6 g7h5","Đen đưa Pháo ra biên mời đổi Xe, rồi lùi Pháo đuổi Xe đỏ."],
["Ngũ thất pháo","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 g3g4 c6c5 b0a2 g9e7 b2c2","Đỏ đặt hai Pháo ở cột 5 và cột 7, gây sức ép lên cánh trái của Đen."],
["Ngũ lục pháo","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 g3g4 c6c5 b2d2"],
["Ngũ bát pháo","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 g3g4 c6c5 b0a2 a6a5 b2b6"],
["Ngũ cửu pháo","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 c3c4 g6g5 b0c2 b7b6 b2a2"],
["Pháo đầu Xe tuần hà","h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 h0h4"],
["Tam bộ hổ","h2e2 h9g7 h0g2 i9h9 i0h0 h7i7","Đen ra Mã, Xe và Pháo nhanh ở một cánh chỉ trong ba nước."],
["Đơn đề mã","h2e2 h9g7 h0g2 i9h9 i0h0 b9a7","Đen để một Mã ra biên, linh hoạt nhưng Tốt giữa hơi yếu."],
["Tả pháo phong xa","h2e2 h9g7 h0g2 i9h9 i0h0 h7h3 g3g4","Đen đưa Pháo sang bờ sông đối phương để khoá Xe đỏ."],
["Bán đồ liệt pháo","h2e2 h9g7 h0g2 i9h9 c3c4 b7e7"],
["Thuận pháo","h2e2 h7e7"],
["Thuận pháo: trực Xe đối hoành Xe","h2e2 h7e7 h0g2 h9g7 i0h0 i9i8 b0c2 i8d8","Đỏ ra Xe thẳng, Đen nhấc Xe lên rồi bình ngang."],
["Thuận pháo: hoành Xe đối trực Xe","h2e2 h7e7 h0g2 h9g7 i0i1 i9h9 i1d1"],
["Nghịch pháo (Liệt pháo)","h2e2 b7e7"],
["Liệt pháo ra Xe nhanh","h2e2 b7e7 h0g2 h9g7 i0h0 i9h9","Đen đưa Pháo phía ngược lại vào giữa, hai bên tấn công hai cánh khác nhau."],
["Phản cung mã","h2e2 b9c7 h0g2 h7f7 i0h0 h9g7","Đen đặt Pháo giữa hai Mã (cột 6), phòng thủ kèm phản công."],
["Phản cung mã đối Ngũ lục pháo","h2e2 b9c7 h0g2 h7f7 i0h0 h9g7 g3g4 c6c5 b2d2"],
["Phi tượng cục","g0e2"],
["Phi tượng đối Pháo đầu","g0e2 h7e7 h0g2 h9g7 i0h0","Đỏ lên Tượng vào giữa trước, giữ thế vững rồi mới tính tiếp."],
["Phi tượng đối Tiến Tốt 7","g0e2 g6g5 b0a2 h9g7"],
["Phi tượng cục (tượng trái)","c0e2"],
["Tiên nhân chỉ lộ","c3c4"],
["Tiên nhân chỉ lộ đối Tốt để pháo","c3c4 b7c7 h2e2 c9e7","Đen đưa Pháo ra sau Tốt 3 để tranh cánh, Đỏ vào Pháo đầu."],
["Đối binh cục","c3c4 g6g5 b0c2 h9g7"],
["Tiên nhân chỉ lộ (Binh 3)","g3g4"],
["Tiến Binh 3 đối Tốt để pháo","g3g4 h7g7 h2e2"],
["Khởi mã cục","h0g2"],
["Khởi mã đối Tiến Tốt 7","h0g2 g6g5 c3c4 h9g7","Đỏ nhảy Mã trước, linh hoạt, chờ xem Đen chơi gì."],
["Khởi mã cục (mã trái)","b0c2 c6c5"],
["Quá cung pháo","h2d2"],
["Quá cung pháo triển khai","h2d2 h9g7 h0g2 i9h9 i0h0","Đỏ đưa Pháo sang hẳn bên kia cung (cột 6), vừa canh Tướng vừa chừa đường cho Xe."],
["Sĩ giác pháo","h2f2"],
["Sĩ giác pháo đối Pháo đầu","h2f2 h7e7 h0g2 h9g7","Đỏ đặt Pháo ở góc Sĩ, thiên về chờ đợi và phản đòn."]
];
var tree=null;
function build(){
  var X=root.XQ;tree={};
  LINES.forEach(function(L){
    var p=X.fromFEN(X.START_FEN),mv=L[1].split(' ');
    mv.forEach(function(s,i){
      var k=X.toFEN(p),node=tree[k]||(tree[k]={next:{}}),nx=node.next[s]||(node.next[s]={count:0,name:'',len:99});
      nx.count++;
      /* tên gợi ý cho nước đi: đường ngắn nhất đi qua nó */
      if(mv.length-i<nx.len){nx.len=mv.length-i;nx.name=L[0];}
      X.make(p,X.parseMove(s));
    });
    var k=X.toFEN(p),end=tree[k]||(tree[k]={next:{}});if(!end.name)end.name=L[0];
  });
}
/* moves: mảng số của engine, tính từ thế ban đầu */
function look(moves){
  if(!tree)build();
  var X=root.XQ,p=X.fromFEN(X.START_FEN),name='',i,n;
  for(i=0;i<moves.length;i++){X.make(p,moves[i]);n=tree[X.toFEN(p)];if(n&&n.name)name=n.name;}
  n=tree[X.toFEN(p)];
  var next=n?Object.keys(n.next).map(function(u){return{uci:u,count:n.next[u].count,name:n.next[u].name};}):[];
  next.sort(function(a,b){return b.count-a.count;});
  return{name:name,next:next,inBook:!!n};
}
root.XQBOOK={lines:LINES,look:look};
})(typeof self!=='undefined'?self:this);
