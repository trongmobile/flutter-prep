// Bộ câu tủ Flutter cho chế độ Cấp tốc (js/views/cram.js): 15–20 câu hỏi phỏng vấn cốt lõi nhất mỗi rank,
// xếp theo mức hay được hỏi (câu đầu tiên hay gặp nhất). keys: 2–4 ý chính phải nhắc khi trả lời trong ~30 giây,
// ý đầu là câu trả lời cốt lõi. id phải là câu hỏi phỏng vấn của đúng rank đó (scripts/validate.mjs kiểm tra).
export default {
  fresher: [
    {
      id: "fre-q14",
      keys: [
        "`StatelessWidget` chỉ hiển thị theo tham số từ widget cha; `StatefulWidget` có object `State` giữ dữ liệu thay đổi qua các lần rebuild",
        "Stateful cập nhật UI bằng `setState`, có `initState`/`dispose` để tạo và giải phóng controller",
        "Chọn Stateless khi UI chỉ phụ thuộc input (card sản phẩm); chọn Stateful cho bộ đếm, checkbox, form",
      ],
    },
    {
      id: "d01-1",
      keys: [
        "`const` là compile-time constant (giá trị phải biết lúc compile), `final` là runtime constant: gán một lần nhưng tính lúc chạy",
        "Ưu tiên `const` cho giá trị bất biến tuyệt đối để Flutter tái sử dụng widget",
        "Dùng `final` khi giá trị phụ thuộc runtime",
      ],
    },
    {
      id: "fre-q32",
      keys: [
        "`setState` chạy callback cập nhật dữ liệu rồi đánh dấu State cần rebuild, `build` được gọi lại ở frame kế tiếp",
        "Đổi biến mà không gọi `setState`: dữ liệu đã đổi nhưng UI vẫn hiện giá trị cũ cho tới khi có lý do khác để rebuild",
        "Callback phải đồng bộ: `await` lấy dữ liệu xong rồi mới `setState`, không truyền hàm `async` vào `setState`",
      ],
    },
    {
      id: "fre-q35",
      keys: [
        "Flutter dùng một codebase Dart và tự vẽ toàn bộ UI bằng engine riêng (Impeller/Skia) nên giao diện đồng nhất Android/iOS",
        "React Native viết JS/TS, hiển thị bằng component native; native thuần viết riêng Kotlin/Swift nhưng gọi API nền tảng trực tiếp nhất",
        "Bản release Flutter compile AOT ra mã máy; thiếu tính năng nền tảng thì gọi code native qua platform channel",
      ],
    },
    {
      id: "fre-q33",
      keys: [
        "Hot reload nạp code Dart mới và rebuild cây widget nhưng giữ nguyên state, rất nhanh khi chỉnh UI",
        "Hot restart chạy lại từ `main()`, mất toàn bộ state nhưng không build lại phần native",
        "Sửa `main()`, `initState()` hay giá trị khởi tạo biến global/static thì phải hot restart mới có hiệu lực",
        "Sửa code native, thêm plugin có code native hoặc cấu hình Android/iOS thì phải dừng app và chạy lại",
      ],
    },
    {
      id: "fre-q11",
      keys: [
        "Hàm `async` luôn trả về `Future`; tại mỗi `await` hàm tạm dừng, trả quyền cho event loop rồi chạy tiếp khi Future xong",
        "Vì vậy `await` gọi API hay đọc file không làm đứng UI, frame và sự kiện chạm vẫn được xử lý",
        "`async` không phải chạy song song: vòng lặp tính toán nặng vẫn chạy trên main isolate và vẫn gây giật",
      ],
    },
    {
      id: "fre-q13",
      keys: [
        "Widget là bản mô tả (cấu hình) của một phần UI; giao diện là cây widget lồng nhau",
        "Không chỉ nút hay chữ: `Padding`, `Center`, `Align`, theme, `GestureDetector` cũng là widget",
        "Không sửa trực tiếp view như native: mô tả UI theo state, state đổi thì Flutter gọi lại `build` để tạo cấu hình mới",
      ],
    },
    {
      id: "fre-q22",
      keys: [
        "`Expanded` ép con lấp đầy phần được chia (`FlexFit.tight`), `Flexible` mặc định `FlexFit.loose` nên con được nhỏ hơn phần đó",
        "Cả hai dùng trong `Row`/`Column`/`Flex` để chia không gian còn trống theo tỉ lệ `flex`",
        "`Expanded` chính là `Flexible` với `fit: FlexFit.tight`: dùng `Expanded` để chia đều, `Flexible` khi muốn con co lại lúc thiếu chỗ",
      ],
    },
    {
      id: "fre-q27",
      keys: [
        "`Navigator` quản lý route theo stack: `push` đẩy route mới lên đỉnh, `pop` gỡ route trên cùng để quay về màn trước",
        "Thường dùng `Navigator.push(context, MaterialPageRoute(...))`; nút back Android hay vuốt back iOS cũng dẫn tới pop",
        "`context` phải nằm dưới `MaterialApp` (nơi tạo `Navigator`), nếu không sẽ lỗi không tìm thấy Navigator",
      ],
    },
    {
      id: "fre-q06",
      keys: [
        "`!` khẳng định với compiler rằng giá trị nullable chắc chắn không null, ép `String?` thành `String`",
        "Nếu lúc chạy giá trị thật sự là null thì app crash: 'Null check operator used on a null value'",
        "Ưu tiên `if (x != null)` để Dart tự promote biến local, hoặc `x?.length ?? 0`; chỉ dùng `!` khi thật sự chắc chắn",
      ],
    },
    {
      id: "fre-q36",
      keys: [
        "`ListView(children: [...])` dựng sẵn toàn bộ con ngay lập tức, chỉ hợp danh sách ngắn và cố định",
        "`ListView.builder` dựng item theo yêu cầu qua `itemBuilder`, cần `itemCount`, hợp list dài hoặc dữ liệu từ API",
        "`ListView.separated` giống `builder` nhưng thêm `separatorBuilder` để chèn đường kẻ giữa các mục",
      ],
    },
    {
      id: "fre-q23",
      keys: [
        "Lỗi khi tổng kích thước con của `Row`/`Column` vượt không gian cha cho phép, hay gặp với `Text` dài hoặc khi bàn phím hiện",
        "Sửa: bọc `Expanded`/`Flexible`, `TextOverflow.ellipsis`, dùng `Wrap`, hoặc `SingleChildScrollView` nếu cần cuộn",
        "Dải vàng đen chỉ hiện ở debug; release không cảnh báo nhưng layout vẫn hỏng nên phải sửa tận gốc",
      ],
    },
    {
      id: "fre-q01",
      keys: [
        "`var` để compiler suy kiểu từ giá trị khởi tạo và kiểu đó cố định; `dynamic` tắt kiểm tra kiểu tĩnh",
        "`dynamic` gọi method nào cũng compile được nhưng sai thì crash runtime; `Object` vẫn check kiểu, phải `is` hoặc cast",
        "Pitfall: `var x;` không khởi tạo sẽ thành `dynamic`; hạn chế `dynamic`, chỉ dùng khi thật cần như JSON chưa parse",
      ],
    },
    {
      id: "fre-q07",
      keys: [
        "`extends` là kế thừa code của lớp cha, mỗi class chỉ `extends` được một lớp",
        "`implements` coi lớp kia là interface: phải tự override toàn bộ thành viên, implement được nhiều lớp cùng lúc",
        "`with` trộn mixin để tái sử dụng code giữa các lớp khác cây kế thừa, ví dụ `with SingleTickerProviderStateMixin`",
      ],
    },
    {
      id: "fre-q28",
      keys: [
        "Truyền dữ liệu qua constructor của màn đích, ví dụ `DetailPage(productId: 42)`",
        "Nhận kết quả: `await Navigator.push(...)` (trả về `Future`), màn đích gọi `Navigator.pop(context, value)`",
        "Người dùng bấm back mà không chọn gì thì kết quả là `null`, phải xử lý trường hợp này",
      ],
    },
    {
      id: "fre-q31",
      keys: [
        "Dùng `http` (hoặc `dio`): `await http.get(Uri.parse(url))`, kiểm tra `statusCode`, `jsonDecode` body rồi chuyển sang model",
        "Bọc `try`/`catch` để xử lý mất mạng, timeout, và hiển thị trạng thái loading/lỗi trên UI",
        "Android release phải khai báo quyền `INTERNET` trong manifest của `src/main`, nếu không sẽ 'debug gọi được, release thì không'",
      ],
    },
    {
      id: "fre-q24",
      keys: [
        "`Column` cho con chiều cao không giới hạn (unbounded) mà `ListView` muốn chiếm hết, gây lỗi 'unbounded height'",
        "Sửa bằng cách bọc `ListView` trong `Expanded` để nhận phần chiều cao còn lại, hoặc `SizedBox` có chiều cao cố định",
        "`shrinkWrap: true` cũng hết lỗi nhưng tốn chi phí vì phải tính theo toàn bộ nội dung, chỉ hợp list ngắn",
      ],
    },
    {
      id: "fre-q30",
      keys: [
        "`jsonDecode` (`dart:convert`) biến chuỗi thành `Map<String, dynamic>` (hoặc `List<dynamic>` nếu JSON là mảng)",
        "Viết factory `fromJson` map từng key sang field có kiểu rõ ràng để cả app dùng object type-safe",
        "Pitfall: số JSON có thể là `int` hoặc `double`, dùng `(json['price'] as num).toDouble()`; dự án lớn dùng `json_serializable`",
      ],
    },
  ],
  junior: [
    {
      id: "d05-1",
      keys: [
        "Lần đầu tạo StatefulWidget: `createState()` → `initState()` → `didChangeDependencies()` → `build()`",
        "`createState()` tạo object `State` trước; `didChangeDependencies()` chạy ngay sau `initState()`, trước lần `build()` đầu tiên",
      ],
    },
    {
      id: "d02-1",
      keys: [
        "`Future` trả về đúng một giá trị (hoặc lỗi) trong tương lai",
        "`Stream` trả về nhiều giá trị liên tiếp theo thời gian",
      ],
    },
    {
      id: "d01-3",
      keys: [
        "Compiler đảm bảo 100% biến non-nullable (`String`) không bao giờ null tại runtime",
        "Biến nullable phải khai báo rõ bằng `String?`",
        "Khác kiểu chỉ gợi ý như TypeScript: đây là đảm bảo thật của compiler",
      ],
    },
    {
      id: "jun-q20",
      keys: [
        "Ephemeral state chỉ một widget cần (tab đang chọn, card mở rộng, animation) thì để `setState` trong `StatefulWidget`",
        "App state nhiều màn hình cần hoặc cần giữ lâu (user đăng nhập, giỏ hàng) thì đưa lên Provider/`ChangeNotifier`",
        "Dấu hiệu cần nâng lên: phải truyền dữ liệu và callback qua nhiều tầng widget chỉ để hai nơi đồng bộ",
      ],
    },
    {
      id: "d01-2",
      keys: [
        "`late` cho phép khai báo biến non-nullable nhưng khởi tạo trễ (lazy hoặc gán sau)",
        "Rủi ro: truy cập trước khi gán giá trị sẽ ném `LateInitializationError`",
      ],
    },
    {
      id: "jun-q15",
      keys: [
        "Hàm `_buildX()` chỉ là cắt code cho dễ đọc: chạy lại mỗi khi cha build, dùng chung `context` của cha, không thể `const`",
        "Class widget riêng có `Element` và `BuildContext` riêng, khai báo `const` được để bỏ qua rebuild khi cha rebuild",
        "Là `StatefulWidget` thì `setState` chỉ rebuild riêng phần đó; UI lớn, tái sử dụng hoặc có state riêng nên tách widget",
      ],
    },
    {
      id: "d06-1",
      keys: [
        "Key giúp Flutter phân biệt các widget cùng type ở cùng cấp khi thứ tự thay đổi, ví dụ list bị reorder",
        "Nhờ đó tránh việc Flutter match nhầm state giữa các widget",
      ],
    },
    {
      id: "jun-q10",
      keys: [
        "Dựa vào `AsyncSnapshot`: `connectionState` (`waiting`/`done`), `hasError`/`error` cho lỗi, `hasData`/`data` cho kết quả",
        "Kiểm tra lỗi trước: chỉ viết `if (!snapshot.hasData) return loading` thì khi API lỗi màn hình quay loading mãi",
        "`hasData` chỉ là `data != null`, Future trả `null` hợp lệ cũng bị coi là chưa có dữ liệu",
        "`future` tạo một lần trong `initState`",
      ],
    },
    {
      id: "jun-q19",
      keys: [
        "`create` để Provider tự tạo object một lần và tự gọi `dispose()` khi provider bị gỡ khỏi cây",
        "`.value` chỉ đưa object đã có xuống cây và không dispose, hợp với item có sẵn trong list hoặc truyền sang route mới",
        "Sai: `.value(value: CartModel())` trong `build` tạo instance mới mỗi lần rebuild, mất state và không ai dispose",
        "Ngược lại dùng `create` cho object do nơi khác quản lý thì nó bị dispose sớm",
      ],
    },
    {
      id: "d09-3",
      keys: [
        "`context.watch()` đăng ký subscription trong quá trình build, gọi trong callback dễ gây lỗi hoặc không có tác dụng",
        "Trong callback như `onPressed` dùng `context.read()` thay thế",
      ],
    },
    {
      id: "jun-q26",
      keys: [
        "Không: `http` chỉ ném lỗi khi sự cố kết nối (mất mạng, không phân giải tên miền), mọi HTTP status đều trả `Response`",
        "Phải tự kiểm tra `statusCode` trước khi `jsonDecode`; gom vào API client: 2xx thì parse, còn lại ném `ApiException`",
        "Ngược lại `dio` mặc định ném `DioException` khi status ngoài 2xx, đổi được qua `validateStatus`",
      ],
    },
    {
      id: "jun-q31",
      keys: [
        "`shared_preferences` lưu key–value nhỏ, bền sau khi tắt app, hợp cài đặt như theme, ngôn ngữ, cờ đã xem onboarding",
        "`getInstance()` bất đồng bộ nên khởi tạo một lần rồi tái sử dụng; `getX` trả `null` nếu chưa có, kèm `??` mặc định",
        "Chỉ kiểu nguyên thuỷ và `List<String>`, không mã hoá: token dùng `flutter_secure_storage`, dữ liệu lớn dùng SQLite/Drift/Isar",
      ],
    },
    {
      id: "jun-q09",
      keys: [
        "Subscription vẫn sống sau khi widget bị gỡ: callback tiếp tục gọi `setState()` trên State đã dispose và gây memory leak",
        "Lưu subscription khi `listen` trong `initState`, gọi `cancel()` trong `dispose()` trước `super.dispose()`",
        "Chỉ cần hiển thị dữ liệu từ stream thì dùng `StreamBuilder`, nó tự quản lý subscription",
      ],
    },
    {
      id: "d03-2",
      keys: [
        "Dùng `compute()` cho tác vụ nặng CPU-bound như parse JSON lớn, xử lý ảnh để không block UI thread",
        "`compute()` chạy việc đó trên một isolate riêng rồi trả kết quả về",
      ],
    },
    {
      id: "jun-q14",
      keys: [
        "`X.of(context)` tìm ngược lên tổ tiên; `context` của `build` nằm phía trên `Scaffold` mà nó tạo ra nên không tìm thấy",
        "Sửa: bọc phần cần dùng bằng `Builder` để có `context` nằm dưới Scaffold, hoặc tách thành widget con riêng",
        "SnackBar thì dùng `ScaffoldMessenger.of(context)` vì `MaterialApp` đã tạo sẵn `ScaffoldMessenger` phía trên",
      ],
    },
    {
      id: "jun-q05",
      keys: [
        "Generative constructor luôn tạo instance mới; `factory` có thể trả instance đã cache (singleton), subclass, hoặc chạy logic trước",
        "Trong `factory` không dùng được `this` và initializer list vì chưa có object nào được tạo",
        "Ví dụ hay gặp nhất: `factory User.fromJson(...)`",
      ],
    },
    {
      id: "jun-q25",
      keys: [
        "Vài model nhỏ thì tự viết ổn; model nhiều, lồng nhau dễ gõ sai key, cast sai kiểu nên dùng `json_serializable` sinh code",
        "Thêm `json_annotation` vào dependencies, `json_serializable` và `build_runner` vào dev_dependencies",
        "Đánh dấu `@JsonSerializable()`, khai báo `part 'user.g.dart';`, chạy `dart run build_runner build`; key khác tên dùng `@JsonKey`",
      ],
    },
    {
      id: "jun-q23",
      keys: [
        "`context.go()` chuyển tới location và dựng lại stack theo cấu trúc route lồng nhau, bất kể trước đó đang ở đâu",
        "`context.push()` thêm trang lên trên stack hiện tại và trả về `Future` để nhận kết quả khi trang đó pop",
        "Dùng `go` khi đổi vị trí (sau login, chuyển tab, deep link), `push` cho luồng chi tiết cần quay lại hoặc cần kết quả",
      ],
    },
  ],
  middle: [
    {
      id: "d04-1",
      keys: [
        "Widget tree là cấu hình bất biến (blueprint)",
        "Element tree là instance quản lý lifecycle, giữ liên kết giữa Widget và RenderObject",
        "RenderObject tree chịu trách nhiệm layout và paint thực tế",
      ],
    },
    {
      id: "d07-3",
      keys: [
        "Parent truyền constraint (min/max width/height) xuống con",
        "Con tự quyết định size trong giới hạn đó rồi trả size ngược lên",
        "Parent dùng size đó để định vị con",
      ],
    },
    {
      id: "d04-5",
      keys: [
        "`BuildContext` thực chất chính là Element",
        "Là interface để Element expose vị trí trong tree, tìm ancestor như `Theme`, `MediaQuery` mà không lộ implementation nội bộ",
      ],
    },
    {
      id: "d10-2",
      keys: [
        "`ref.watch` subscribe và rebuild khi giá trị đổi, dùng trong `build`",
        "`ref.read` đọc một lần, không subscribe, dùng trong callback",
        "`ref.listen` subscribe để chạy side-effect như show SnackBar mà không rebuild UI",
      ],
    },
    {
      id: "d11-1",
      keys: [
        "Cubit gọi method trực tiếp để emit state mới, đơn giản hơn",
        "Bloc nhận Event qua `add()` rồi xử lý bất đồng bộ qua Stream để emit state",
        "Bloc tách biệt rõ input và output nên dễ trace hơn",
      ],
    },
    {
      id: "d12-1",
      keys: [
        "3 layer: Presentation (UI và state management) → Domain → Data",
        "Domain gồm Entity, UseCase, abstract Repository, viết bằng Dart thuần",
        "Data implement Repository, chứa DataSource và Model/DTO",
      ],
    },
    {
      id: "d03-1",
      keys: [
        "Isolate là luồng thực thi độc lập có bộ nhớ riêng, giao tiếp qua message-passing, không share memory",
        "Nhờ vậy tránh race condition tự nhiên mà không cần lock/mutex như thread truyền thống",
      ],
    },
    {
      id: "d06-2",
      keys: [
        "`ValueKey` so sánh bằng giá trị (String, int)",
        "`ObjectKey` so sánh bằng identity của object cụ thể",
        "`UniqueKey` luôn khác nhau mỗi lần tạo, ép Flutter luôn coi là widget mới",
      ],
    },
    {
      id: "d02-2",
      keys: [
        "Microtask queue luôn được xử lý hết trước khi Dart quay lại Event queue, nên microtask ưu tiên hơn",
        "Microtask sinh ra từ `Future.then`, `async`/`await`; Event queue chứa I/O, timer, sự kiện UI",
      ],
    },
    {
      id: "d11-3",
      keys: [
        "`BlocBuilder` rebuild UI theo state",
        "`BlocListener` chạy side-effect như navigation hay dialog mà không rebuild UI",
        "Cần cả hai thì dùng `BlocConsumer`",
      ],
    },
    {
      id: "d10-1",
      keys: [
        "Riverpod không phụ thuộc `BuildContext` nên đọc được provider ngoài widget tree",
        "Compile-time safe: lỗi thiếu provider bị bắt lúc compile thay vì runtime, tránh `ProviderNotFoundException`",
      ],
    },
    {
      id: "mid-q16",
      keys: [
        "Bắt và chuyển đổi ở data layer (repository impl hoặc data source) vì `DioException` là chi tiết hạ tầng",
        "Map sang `Failure` của domain (`NetworkFailure`, `ServerFailure`…), trả `Result` dạng sealed hoặc `Either` để `switch` exhaustive",
        "Presentation chỉ map `Failure` sang thông điệp thân thiện; đổi Dio hay thêm cache không chạm UI, test dễ hơn",
      ],
    },
    {
      id: "mid-q17",
      keys: [
        "Inject repository qua constructor hoặc DI (override Riverpod, `BlocProvider`) để thay bằng mock của mocktail",
        "Stub `when(...).thenAnswer(...)`, `pumpWidget` bọc `MaterialApp`, `enterText`/`tap`, `pump()` rồi `expect`, cuối cùng `verify`",
        "`pumpAndSettle` sẽ timeout nếu có animation chạy vô hạn như `CircularProgressIndicator`",
      ],
    },
    {
      id: "d13-4",
      keys: [
        "DI cho phép inject Fake/Mock repository thay vì instance thật khi test UseCase hoặc Bloc",
        "Nhờ đó test nhanh, ổn định, không phụ thuộc network thật",
      ],
    },
    {
      id: "d21-1",
      keys: [
        "Flutter nhận biết widget `const` không đổi giữa các lần build nên tái sử dụng cùng instance",
        "Nhờ đó bỏ qua việc rebuild và so sánh lại toàn bộ subtree đó",
      ],
    },
    {
      id: "mid-q01",
      keys: [
        "`sealed class` cho compiler biết toàn bộ subtype (cùng library) nên `switch` được kiểm tra exhaustiveness",
        "Thiếu case là lỗi compile chứ không phải bug runtime; thêm state mới thì mọi `switch` chưa xử lý báo lỗi ngay",
        "Destructure bằng pattern `Authenticated(:final user)`; đừng thêm case `_` vì nó tắt luôn lợi ích này",
      ],
    },
    {
      id: "d23-3",
      keys: [
        "Dùng package `bloc_test`",
        "`build` khởi tạo bloc, `act` bắn event vào",
        "`expect` liệt kê danh sách state mong đợi phát ra theo đúng thứ tự",
      ],
    },
    {
      id: "d15-1",
      keys: [
        "`MethodChannel` gọi một method và nhận kết quả kiểu request-response",
        "`EventChannel` nhận luồng sự kiện liên tục từ native như Stream",
        "`BasicMessageChannel` gửi message hai chiều tự do",
      ],
    },
  ],
  senior: [
    {
      id: "d07-1",
      keys: [
        "4 giai đoạn: Build → Layout → Paint → Composite",
        "Build tạo Widget tree; Layout để RenderObject tính size/position",
        "Paint vẽ lên Layer; Composite để GPU ghép các Layer thành frame cuối cùng",
      ],
    },
    {
      id: "d20-1",
      keys: [
        "Timeline cho xem chi tiết mỗi frame tốn thời gian ở giai đoạn nào",
        "UI thread chạy Dart code (build/layout/paint) tạo layer tree; Raster thread nhận layer tree và ra lệnh GPU vẽ pixel",
        "Chậm ở UI thread thường do build/logic nặng; chậm ở Raster do effect tốn kém (`saveLayer`, clip, shadow, shader)",
      ],
    },
    {
      id: "sen-q04",
      keys: [
        "Lặp lại flow mở/đóng màn, chụp heap snapshot DevTools Memory trước/sau, diff tìm class không giảm và lần retaining path",
        "Hay gặp: quên `dispose` controller, quên `cancel` subscription, closure giữ `BuildContext` bị lưu vào singleton/cache static",
        "Phòng ngừa: `leak_tracker_flutter_testing` cho widget test trên CI, lint `cancel_subscriptions`, quy tắc 'ai tạo thì người đó dispose'",
      ],
    },
    {
      id: "d14-1",
      keys: [
        "Team nhỏ, MVP: thường chọn Provider hoặc Riverpod vì ít boilerplate, tốc độ phát triển nhanh",
        "Bloc phù hợp hơn khi team lớn cần convention chặt và logic phức tạp cần test kỹ",
      ],
    },
    {
      id: "d07-2",
      keys: [
        "`RepaintBoundary` cô lập một vùng thành Layer riêng",
        "Khi vùng đó repaint thì không kéo theo paint lại cha/con không liên quan, giảm chi phí paint thừa",
      ],
    },
    {
      id: "d12-2",
      keys: [
        "Dependency chỉ được trỏ vào trong: layer trong (Domain) không biết gì về layer ngoài",
        "Thường đạt được qua abstract interface kết hợp Dependency Inversion",
      ],
    },
    {
      id: "d28-3",
      keys: [
        "Làm rõ phạm vi trước khi đi vào chi tiết kỹ thuật, đây là điểm cộng lớn ở vòng senior",
        "Ví dụ app đặt xe: quy mô người dùng và khu vực, yêu cầu real-time tracking tài xế ở mức nào",
        "Hành vi offline ra sao, có cần app riêng cho tài xế không",
      ],
    },
    {
      id: "d27-2",
      keys: [
        "Dùng một `Completer` dùng chung để các request bị 401 chờ kết quả của lần refresh đầu tiên rồi mới retry",
        "Tránh nhiều request cùng gọi refresh song song",
        "Thường implement trong `onError` của Interceptor",
      ],
    },
    {
      id: "sen-q16",
      keys: [
        "Debug chạy JIT: nạp kernel và thay code ngay khi app đang chạy, đó là cơ chế hot reload; release compile AOT ra mã máy lúc build",
        "AOT tree shaking toàn cục loại code không gọi tới: binary nhỏ hơn, nhưng reflection (`dart:mirrors`) không dùng được nên phải sinh code",
        "iOS bắt buộc AOT; AOT khởi động nhanh, hiệu năng ổn định; chỉ profile mode phản ánh hiệu năng thật",
      ],
    },
    {
      id: "d17-4",
      keys: [
        "Ưu tiên FFI khi cần hiệu năng cực cao và gọi liên tục, ví dụ xử lý ảnh hoặc audio real-time",
        "Hoặc khi tái sử dụng thư viện C/C++ có sẵn mà overhead của Platform Channel gây bottleneck rõ rệt",
      ],
    },
    {
      id: "sen-q15",
      keys: [
        "Cầm máu trước: dừng staged rollout/phased release; lỗi nằm sau feature flag thì tắt flag từ xa",
        "Một người điều phối, một kênh liên lạc; khoanh vùng bằng stack trace đã symbolicate, breadcrumb, thiết bị/OS",
        "Store không rollback được binary: hotfix build number cao hơn, test đúng nhóm máy lỗi rồi rollout lại từ từ",
        "Kết thúc bằng postmortem không đổ lỗi, action item có người chịu trách nhiệm",
      ],
    },
    {
      id: "d20-3",
      keys: [
        "Giật do shader được compile lúc runtime ở lần đầu chạy một hiệu ứng",
        "Với Skia cũ, khắc phục bằng SkSL warm-up",
        "Impeller (mặc định iOS và Android API 29+) biên dịch shader sẵn lúc build nên loại jank này gần như biến mất",
        "Nếu vẫn gặp thì kiểm tra app có đang chạy Impeller không",
      ],
    },
    {
      id: "d26-1",
      keys: [
        "Feature-based gom code theo tính năng (`feature/login/`, `feature/checkout/`), layer-based gom theo loại file kỹ thuật",
        "Feature-based dễ scale hơn với team lớn vì giảm xung đột code và rõ ràng ownership",
      ],
    },
    {
      id: "d31-1",
      keys: [
        "Trả lời theo STAR: Situation là bối cảnh và mâu thuẫn cụ thể, Task là vai trò của bạn",
        "Action: dữ liệu hoặc demo bạn dùng để thuyết phục, và cách lắng nghe phản biện",
        "Result: kết quả đo lường được và bài học rút ra",
      ],
    },
    {
      id: "d25-1",
      keys: [
        "App hoạt động đầy đủ dựa trên local database trước, coi network là đồng bộ nền",
        "Khác cách coi network là nguồn dữ liệu chính và local chỉ là cache tạm",
      ],
    },
    {
      id: "sen-q11",
      keys: [
        "Không: obfuscation chỉ đổi tên class/hàm trong bản AOT, không mã hoá string hay asset nên key vẫn trích xuất được",
        "Coi mọi thứ trong binary là public: secret thật để ở backend, app chỉ giữ token ngắn hạn trong Keychain/Keystore",
        "Key buộc nằm ở client (Maps SDK) thì giới hạn theo package name/bundle id/chữ ký và quota",
      ],
    },
    {
      id: "d16-1",
      keys: [
        "Pigeon sinh code type-safe tự động cho cả Dart và Native (Kotlin/Swift) từ một file định nghĩa chung",
        "Tránh lỗi type mismatch và việc tự parse Map/String thủ công dễ typo như khi viết MethodChannel tay",
      ],
    },
    {
      id: "d28-1",
      keys: [
        "Thường ưu tiên WebSocket hoặc Firebase Realtime vì độ trễ thấp, hai chiều liên tục",
        "Polling chỉ phù hợp khi update không cần tức thời, vì tốn tài nguyên hơn nếu cần gần real-time",
      ],
    },
  ],
};
