// Checklist trước giờ G của chế độ Cấp tốc (js/views/cram.js): việc nên chuẩn bị và tình huống dễ bị khớp khi phỏng vấn.
// Mỗi mục: id (cố định — dùng để lưu trạng thái đã tick, đừng đổi), text; tuỳ chọn:
//   say: câu mẫu để nói, [phần trong ngoặc vuông] là chỗ tự điền; tip: lưu ý thêm;
//   examples: { trackId: "ví dụ riêng cho nền tảng" };
//   ranks: chỉ hiện ở các rank này (bỏ trống = mọi rank).
// {track} trong text / say được thay bằng tên nền tảng đang chọn. scripts/validate.mjs kiểm tra cấu trúc.

export const CHECKLIST = [
  {
    id: "story",
    title: "Câu chuyện của bạn",
    desc: "Chuẩn bị trước để nói trôi chảy, không cần nhìn giấy.",
    items: [
      {
        id: "intro",
        text: "Giới thiệu bản thân trong 60 giây: bạn là ai, đang làm gì với {track}, thế mạnh nổi bật và vì sao ứng tuyển vị trí này",
        say: "Em là [tên], [số năm] làm {track}, gần nhất phụ trách [app / tính năng]. Em mạnh về [2 điểm], và muốn ứng tuyển vì [lý do gắn với sản phẩm / công ty].",
      },
      {
        id: "project",
        text: "Một dự án tâm đắc, kể theo thứ tự: bài toán → kiến trúc → phần bạn trực tiếp làm → kết quả đo được (số người dùng, crash-free, thời gian tải…)",
        tip: "Người phỏng vấn sẽ hỏi sâu vào đúng dự án này — chọn dự án bạn nắm từng chi tiết, kể cả phần chưa làm tốt.",
      },
      {
        id: "bug",
        text: "Một bug hoặc sự cố khó bạn đã xử lý, kể theo STAR: Situation → Task → Action → Result",
      },
      {
        id: "cv",
        text: "Đọc lại CV từng dòng: mọi công nghệ và con số trong đó đều có thể bị hỏi vặn, chuẩn bị một câu giải thích cho mỗi thứ",
      },
      {
        id: "side-project",
        text: "Đồ án / project cá nhân: mở sẵn GitHub, nhớ vì sao chọn thư viện đó và phần nào bạn tự viết",
        ranks: ["fresher", "junior"],
      },
      {
        id: "ownership",
        text: "Một quyết định kỹ thuật bạn chịu trách nhiệm chính và một lần dẫn dắt / mentor người khác, kể cả lúc mọi chuyện không suôn sẻ",
        ranks: ["middle", "senior"],
      },
    ],
  },
  {
    id: "situations",
    title: "Tình huống dễ bị khớp",
    desc: "Đọc to câu mẫu vài lần để lúc gặp thật bật ra được ngay.",
    items: [
      {
        id: "tradeoff",
        text: "Giải thích trade-off của kiến trúc / thư viện đã chọn: không có lựa chọn “tốt nhất”, chỉ có lựa chọn hợp bối cảnh",
        say: "Bọn em chọn [X] vì [bối cảnh: quy mô team, deadline, độ phức tạp]. Đổi lại phải chấp nhận [nhược điểm]. Nếu [bối cảnh khác] thì em sẽ cân nhắc [Y].",
        examples: {
          flutter: "Bloc tách event / state rõ ràng, dễ trace và test nhưng nhiều boilerplate; Riverpod gọn hơn, không phụ thuộc `BuildContext` nhưng team cần thống nhất cách tổ chức provider.",
          android: "MVVM đơn giản, cả team đã quen; MVI dồn màn hình về một state duy nhất nên dễ debug, tái hiện lỗi nhưng tốn thêm code cho màn hình nhỏ.",
          ios: "MVVM nhẹ, áp dụng dần được; TCA quản lý state và side effect chặt chẽ, dễ test nhưng khó học hơn và phụ thuộc thư viện bên thứ ba.",
          "react-native": "Redux Toolkit có quy ước rõ và devtools mạnh cho app lớn; Zustand gọn nhẹ hơn; còn dữ liệu từ server thì React Query lo cache, refetch tốt hơn tự viết.",
        },
      },
      {
        id: "not-deep",
        text: "Bị hỏi phần mình chưa làm sâu: thừa nhận thẳng, nói phần mình biết, rồi nói cách mình sẽ tiếp cận — đừng bịa",
        say: "Phần này em chưa dùng trong dự án thật. Theo em hiểu thì [điều bạn biết]. Nếu cần làm, em sẽ bắt đầu từ [tài liệu chính thức / một POC nhỏ] và kiểm chứng bằng [test / đo đạc].",
      },
      {
        id: "blank",
        text: "Bí hoàn toàn: xin vài giây suy nghĩ rồi nói to cách suy luận từ kiến thức gần nhất, thay vì im lặng",
        say: "Cho em vài giây suy nghĩ… Em chưa gặp trường hợp này, nhưng nếu suy từ [khái niệm gần nhất] thì em đoán là [giả thuyết], và em sẽ kiểm chứng bằng cách [cách thử].",
      },
      {
        id: "clarify",
        text: "Câu hỏi mơ hồ hoặc system design: hỏi lại để chốt yêu cầu trước (số người dùng, offline, realtime, nền tảng), rồi mới đề xuất giải pháp",
        say: "Để chắc em hiểu đúng: app cần chạy offline không, khoảng bao nhiêu người dùng, và dữ liệu có cần realtime không ạ?",
      },
      {
        id: "pushback",
        text: "Bị phản biện / hỏi vặn: không cãi cố, công nhận điểm đúng, giải thích ràng buộc khiến bạn chọn cách của mình",
        say: "Đúng là cách đó [ưu điểm]. Lúc đó bọn em chọn cách này vì [ràng buộc]; nếu không có ràng buộc đó thì cách anh / chị nói hợp lý hơn.",
      },
      {
        id: "live-coding",
        text: "Live coding: nói to suy nghĩ, làm bản chạy được trước rồi mới tối ưu, tự thử edge case (list rỗng, null, mạng lỗi)",
      },
      {
        id: "sensitive",
        text: "Câu hỏi nhạy cảm (lý do nghỉ việc, lương mong muốn): trả lời tích cực, hướng về tương lai, không nói xấu chỗ cũ; có sẵn một khoảng lương theo mặt bằng thị trường",
      },
      {
        id: "ask-back",
        text: "Chuẩn bị 2–3 câu hỏi ngược: team bao nhiêu người, quy trình review / release, thách thức kỹ thuật lớn nhất hiện tại, kỳ vọng với vị trí trong 3 tháng đầu",
      },
    ],
  },
  {
    id: "logistics",
    title: "Hậu cần trước giờ G",
    desc: "Loại bỏ những thứ có thể làm bạn mất bình tĩnh ngoài chuyện chuyên môn.",
    items: [
      {
        id: "research",
        text: "Đọc lại JD và tìm hiểu sản phẩm của công ty; nếu app có trên store thì cài thử và chuẩn bị 1–2 nhận xét",
      },
      {
        id: "setup",
        text: "Online: thử camera, micro, mạng và link họp trước 15 phút, sạc pin, tắt thông báo · Trực tiếp: kiểm tra đường đi, đến sớm 10–15 phút",
      },
      {
        id: "ide",
        text: "Nếu có live coding: mở sẵn IDE với một project trống chạy được, hoặc làm quen trước công cụ code online họ dùng",
      },
      {
        id: "contact",
        text: "Lưu sẵn số điện thoại / email của HR để báo ngay nếu có sự cố (rớt mạng, đến muộn)",
      },
      {
        id: "rest",
        text: "Ngủ đủ đêm trước; 2 giờ cuối chỉ lướt lại ý chính các câu chưa chắc, không học thêm kiến thức mới",
      },
    ],
  },
];
