// Bộ câu tủ iOS cho chế độ Cấp tốc (js/views/cram.js): 15–20 câu hỏi phỏng vấn cốt lõi nhất mỗi rank,
// xếp theo mức hay được hỏi (câu đầu tiên hay gặp nhất). keys: 2–4 ý chính phải nhắc khi trả lời trong ~30 giây,
// ý đầu là câu trả lời cốt lõi. id phải là câu hỏi phỏng vấn của đúng rank đó (scripts/validate.mjs kiểm tra).
export default {
  fresher: [
    {
      id: "ios-fre-q03",
      keys: [
        "Struct là value type: gán hay truyền vào hàm là tạo bản sao; class là reference type, nhiều biến cùng trỏ một object",
        "Class có thêm kế thừa, `deinit` và được quản lý bằng ARC",
        "`let` với struct đóng băng cả giá trị; với class `let` chỉ cố định tham chiếu, property `var` vẫn sửa được",
        "Mặc định dùng struct cho model, class khi cần chia sẻ trạng thái, kế thừa hoặc API như `UIViewController`",
      ],
    },
    {
      id: "ios-fre-q01",
      keys: [
        "Optional `T?` chứa giá trị kiểu `T` hoặc `nil` (enum `.some`/`.none`), compiler buộc xử lý trường hợp thiếu",
        "Unwrap an toàn: `if let`/`guard let`, `??` cho giá trị mặc định, optional chaining `user?.address?.city`",
        "Force unwrap `!` crash ngay nếu giá trị là `nil`, chỉ dùng khi chắc chắn tuyệt đối",
      ],
    },
    {
      id: "ios-fre-q08",
      keys: [
        "ARC đếm strong reference tới instance của class; bộ đếm về 0 thì object được giải phóng và `deinit` chạy",
        "Khác garbage collector: compiler chèn sẵn retain/release lúc build, không có tiến trình quét chạy nền",
        "Struct, enum là value type nên không được đếm tham chiếu theo cách này",
        "Điểm yếu: không tự xử lý retain cycle khi hai object giữ strong reference lẫn nhau",
      ],
    },
    {
      id: "ios-fre-q10",
      keys: [
        "`viewDidLoad` (một lần) → `viewWillAppear` → `viewDidAppear`; rời đi thì `viewWillDisappear` → `viewDidDisappear`",
        "Gọi API lần đầu trong `viewDidLoad`; `viewWillAppear` chạy lại mỗi lần quay về, hợp làm mới dữ liệu có thể đã đổi",
        "Override nhớ gọi `super`; bẫy: từ iOS 13 modal dạng sheet đóng lại thì màn bên dưới không được gọi lại `viewWillAppear`",
      ],
    },
    {
      id: "ios-fre-q09",
      keys: [
        "Strong reference (mặc định) giữ object sống; weak reference trỏ tới object nhưng không tăng bộ đếm",
        "Object bị giải phóng thì ARC tự đặt mọi weak reference về `nil`, vì thế biến `weak` bắt buộc là Optional",
        "Dùng `weak` phá vòng tham chiếu cha – con: cha giữ con bằng strong, con trỏ ngược về cha bằng weak như `delegate`",
      ],
    },
    {
      id: "ios-fre-q15",
      keys: [
        "UIKit imperative: tự tạo view rồi tự cập nhật (`label.text = ...`); SwiftUI declarative: UI là hàm của state",
        "State đổi thì SwiftUI tính lại `body` và chỉ cập nhật phần khác biệt lên màn hình",
        "View là struct nhẹ, chỉ là bản mô tả, tạo lại liên tục nên đừng giữ dữ liệu lâu trong property thường",
        "`UIHostingController` nhúng SwiftUI vào UIKit, `UIViewRepresentable` làm chiều ngược lại",
      ],
    },
    {
      id: "ios-fre-q38",
      keys: [
        "Main thread là thread duy nhất vẽ UI và nhận thao tác chạm; UIKit, SwiftUI chỉ an toàn khi đụng từ đây",
        "Mỗi khung hình chỉ ~16ms (60Hz): main bận đọc file, parse JSON, chờ mạng là giật, treo UI",
        "Việc nặng đẩy sang `DispatchQueue.global(qos:).async`, xong thì `DispatchQueue.main.async` để cập nhật UI",
        "Completion của `URLSession` chạy ở queue nền; bật Main Thread Checker, đừng `main.sync` từ main",
      ],
    },
    {
      id: "ios-fre-q16",
      keys: [
        "View là struct, `body` không `mutating` nên property thường không sửa được từ trong view",
        "`@State` lưu giá trị ở vùng nhớ SwiftUI quản lý, không mất khi struct tạo lại; giá trị đổi thì `body` chạy lại",
        "Dành cho state đơn giản thuộc riêng view, khai báo `private`; view con cần sửa thì truyền binding `$count`",
      ],
    },
    {
      id: "ios-fre-q05",
      keys: [
        "Closure là khối code gán vào biến, truyền làm tham số hay trả về từ hàm, và capture được biến ở phạm vi bao quanh",
        "Trailing closure: closure là tham số cuối thì viết ra ngoài ngoặc tròn, như `prices.map { $0 * 2 }`",
        "Kiểu suy ra được thì bỏ kiểu và `return` (một biểu thức), dùng `$0`, `$1`; closure dài nên đặt tên tham số rõ ràng",
      ],
    },
    {
      id: "ios-fre-q06",
      keys: [
        "Protocol là hợp đồng method/property mà struct, class, enum phải cài đặt, như `UITableViewDataSource`",
        "Extension thêm method, computed property, init hoặc conformance cho kiểu có sẵn, kể cả `String`, `Int`",
        "Extension không thêm được stored property và không override được method đã có",
        "Hay tách mỗi conformance ra một extension riêng, như `extension ProfileViewController: UITableViewDataSource`",
      ],
    },
    {
      id: "ios-fre-q11",
      keys: [
        "Auto Layout tính frame từ constraint giữa các anchor; mỗi view cần đủ vị trí và kích thước, không thiếu, không mâu thuẫn",
        "View tạo bằng code phải đặt `translatesAutoresizingMaskIntoConstraints = false`, quên là constraint tự sinh gây xung đột",
        "`addSubview` trước khi activate; `UILabel`, `UIButton` có intrinsic content size; neo vào `safeAreaLayoutGuide`",
      ],
    },
    {
      id: "ios-fre-q30",
      keys: [
        "Table view chỉ tạo đủ cell đang hiện; cell cuộn khỏi màn hình được `dequeueReusableCell` trao lại cho row mới",
        "Cell nhận về còn giữ trạng thái row trước: chỉ gán ở một nhánh `if` là màu, ảnh cũ hiện sai chỗ",
        "Luôn gán lại mọi thuộc tính, dọn trong `prepareForReuse()`, lưu trạng thái chọn/mở rộng trong model",
        "Cell phải được `register` hoặc là prototype cell trong storyboard, nếu không `dequeue` crash",
      ],
    },
    {
      id: "ios-fre-q20",
      keys: [
        "Truyền đi: gán vào property hoặc init của VC đích trước khi push/present; segue thì trong `prepare(for:sender:)`",
        "Đừng gán thẳng vào outlet lúc này vì view chưa load, outlet còn `nil` và crash; đổ lên UI trong `viewDidLoad`",
        "Truyền ngược: delegate (protocol) hoặc closure callback, nhớ `[weak self]` khi closure tham chiếu màn trước",
      ],
    },
    {
      id: "ios-fre-q39",
      keys: [
        "Completion handler lồng nhiều tầng, dễ sót gọi `completion`; `async` đọc từ trên xuống như code đồng bộ",
        "`await` tạm dừng (suspend) mà không chặn thread, lỗi dùng `throws`/`try`/`do-catch` quen thuộc",
        "`async` không tự chạy ở thread nền; sau `await` có thể đổi thread nên ViewModel chạm UI dùng `@MainActor`",
        "Từ code đồng bộ gọi qua `Task { }`; SwiftUI có `.task { }` tự huỷ khi view biến mất",
      ],
    },
    {
      id: "ios-fre-q43",
      keys: [
        "`frame` là vị trí, kích thước trong hệ toạ độ view cha; `bounds` là kích thước trong hệ toạ độ riêng, origin thường `(0, 0)`",
        "Lệch nhau khi view bị transform (xoay, scale) hoặc dịch `bounds.origin`, chính là cách `UIScrollView` cuộn",
        "`viewDidLoad` chưa qua layout nên kích thước sai, đọc ở `viewDidLayoutSubviews`; neo nội dung vào `safeAreaLayoutGuide`",
      ],
    },
    {
      id: "ios-fre-q37",
      keys: [
        "Model (dữ liệu, nghiệp vụ), View (`UIView`, cell), Controller (`UIViewController`) nối hai bên; là mặc định của UIKit",
        "VC ôm vòng đời, data source, gọi mạng, parse JSON, điều hướng nên phình to, khó test: Massive View Controller",
        "Giảm nhẹ: tách networking sang service, data source ra object riêng, chia child VC; tiếp theo là MVVM + Coordinator",
      ],
    },
    {
      id: "ios-fre-q23",
      keys: [
        "`AppDelegate` xử lý sự kiện cả tiến trình: khởi động, cấu hình thư viện bên thứ ba, đăng ký push",
        "Từ iOS 13 UI tách sang `SceneDelegate`: app (nhất là iPad) có nhiều cửa sổ, mỗi scene có `UIWindow` và vòng đời riêng",
        "Dùng scene thì `applicationDidEnterBackground` không được gọi; app SwiftUI gắn AppDelegate qua `@UIApplicationDelegateAdaptor`",
      ],
    },
    {
      id: "ios-fre-q21",
      keys: [
        "`UserDefaults` chỉ hợp cho key–value nhỏ: cài đặt người dùng, cờ đã xem onboarding",
        "Ghi thành file plist và nạp vào bộ nhớ khi dùng, nên không hợp dữ liệu lớn như danh sách sản phẩm hay ảnh",
        "Không được bảo vệ như Keychain (lộ qua backup, máy jailbreak), nên token và mật khẩu phải lưu Keychain",
        "Không cần gọi `synchronize()`, Apple ghi rõ method này không cần thiết",
      ],
    },
  ],
  junior: [
    {
      id: "ios-jun-q04",
      keys: [
        "Retain cycle: VC giữ strong `viewModel`, ViewModel giữ closure `onUpdate`, closure lại capture strong `self` là VC",
        "Reference count không bao giờ về 0 nên cả VC lẫn ViewModel bị leak, `deinit` không chạy",
        "Sửa bằng `[weak self]` rồi `guard let self else { return }`; kiểm tra bằng log trong `deinit` hoặc Memory Graph",
      ],
    },
    {
      id: "ios-jun-q06",
      keys: [
        "Cả hai không tăng strong count; `weak` luôn optional, tự về `nil` nên an toàn",
        "`unowned` giả định object còn sống, truy cập sau khi bị huỷ là crash; chỉ dùng khi chắc nó sống ít nhất lâu bằng bên giữ",
        "Không phải closure nào cũng cần `[weak self]`: non-escaping (`map`), `UIView.animate` chỉ giữ `self` tạm thời",
        "Cần weak khi `self` giữ closure đó, hoặc không muốn màn hình sống thêm chờ request chậm",
      ],
    },
    {
      id: "ios-jun-q08",
      keys: [
        "Serial chạy từng task một theo FIFO, concurrent cho nhiều task chạy song song; đó là tính chất của queue",
        "`sync` chặn thread hiện tại tới khi task xong, `async` đưa vào queue rồi đi tiếp; `main` là serial, `global()` là concurrent",
        "Logger dùng chung: một serial queue riêng, ghi bằng `async`, đọc bằng `sync`, nên không data race và giữ đúng thứ tự",
      ],
    },
    {
      id: "ios-jun-q05",
      keys: [
        "VC giữ strong object con, object con gọi ngược qua delegate; delegate cũng strong thì hai bên giữ nhau, không giải phóng",
        "Nên `delegate` là `weak` và Optional vì ARC tự gán `nil` khi object bị huỷ",
        "`weak` chỉ cho reference type nên protocol phải giới hạn `protocol PickerDelegate: AnyObject`",
        "UIKit cũng vậy: `delegate` và `dataSource` của `UITableView` đều là weak",
      ],
    },
    {
      id: "ios-jun-q17",
      keys: [
        "View struct được tạo lại mỗi khi cha tính lại `body`; `@ObservedObject` khởi tạo tại chỗ sẽ tạo object mới, mất state",
        "`@StateObject` chỉ tạo object một lần cho mỗi identity của view và giữ suốt vòng đời view",
        "Quy tắc: view tạo và sở hữu object dùng `@StateObject`, view nhận object từ ngoài truyền vào dùng `@ObservedObject`",
      ],
    },
    {
      id: "ios-jun-q01",
      keys: [
        "Closure tham số mặc định non-escaping: chỉ được gọi trong lúc hàm chạy, không bị giữ lại sau khi hàm return",
        "Lưu vào property, đưa vào `DispatchQueue.main.async` hay completion của `URLSession` thì sống lâu hơn hàm nên cần `@escaping`",
        "Escaping dễ giữ `self` lâu và gây retain cycle nên bắt viết rõ `self.`; non-escaping không cần `[weak self]`, tối ưu tốt hơn",
      ],
    },
    {
      id: "ios-jun-q09",
      keys: [
        "`viewDidLoad` đã chạy trên main; `main.sync` chặn main chờ block, mà block xếp vào main queue serial: chờ nhau mãi, deadlock",
        "`sync` lên đúng serial queue đang chạy thì libdispatch phát hiện và crash `EXC_BREAKPOINT` thay vì để treo",
        "Ở background cần cập nhật UI thì `DispatchQueue.main.async`; đang ở main thread thì gọi thẳng",
      ],
    },
    {
      id: "ios-jun-q36",
      keys: [
        "ViewModel nhận input (action, service qua protocol) và xuất state sẵn hiển thị; không `import UIKit`, không biết VC",
        "VC chỉ chuyển sự kiện xuống và bind thay đổi lên UI qua closure, Combine `@Published` hay `@Observable`",
        "ViewModel giữ VC thì chỉ là Massive View Controller đổi chỗ, dễ retain cycle; điều hướng báo ra ngoài cho Coordinator",
        "Mục tiêu: test ViewModel bằng service giả mà không cần dựng UI",
      ],
    },
    {
      id: "ios-jun-q11",
      keys: [
        "Tên key: `keyDecodingStrategy = .convertFromSnakeCase` hoặc `CodingKeys`, đừng trộn vì strategy đổi key trước khi so",
        "Field có thể thiếu hoặc `null` thì khai báo optional; để non-optional là vỡ cả object lẫn mảng chứa nó",
        "Đừng nuốt lỗi bằng `try?`: bắt `DecodingError` và log để biết chính xác key nào sai",
      ],
    },
    {
      id: "ios-jun-q22",
      keys: [
        "Vào background app chỉ chạy thêm một lúc rồi suspended; cần memory thì hệ thống kill mà không gọi `applicationWillTerminate`",
        "Lưu trạng thái khi rời foreground: `sceneWillResignActive`/`sceneDidEnterBackground`, SwiftUI theo dõi `scenePhase`",
        "Tốt hơn là lưu nháp ngay khi user nhập; khôi phục màn hình bằng `@SceneStorage` hoặc `NSUserActivity`",
      ],
    },
    {
      id: "ios-jun-q10",
      keys: [
        "Dùng `DispatchGroup`: `enter()` trước mỗi request, `leave()` khi xong, `notify(queue: .main)` để tắt loading",
        "Quên `leave()` ở nhánh lỗi là loading quay mãi, nên đặt `defer { group.leave() }`; `leave()` thừa sẽ crash",
        "Không `group.wait()` trên main thread, tránh nhiều completion cùng ghi vào một mảng chung từ các thread khác nhau",
      ],
    },
    {
      id: "ios-jun-q39",
      keys: [
        "`map` biến đổi giữ số lượng, `filter` giữ phần tử thoả điều kiện, `compactMap` biến đổi rồi bỏ `nil`",
        "`flatMap` biến mỗi phần tử thành sequence rồi làm phẳng `[[Item]]` thành `[Item]`; bỏ `nil` thì dùng `compactMap`",
        "`reduce(into:)` khi gom vào Array/Dictionary để khỏi copy mỗi vòng; `lazy` không sinh mảng trung gian",
        "Lọc, sắp xếp nặng tính một lần ở ViewModel, không để trong `body`",
      ],
    },
    {
      id: "ios-jun-q18",
      keys: [
        "`@Binding` không sở hữu dữ liệu mà tham chiếu hai chiều tới state ở nơi khác: cha giữ `@State`, truyền `$isFavorite` xuống",
        "`@State` ở view con là nguồn riêng, giá trị cha truyền vào chỉ là giá trị khởi tạo rồi hai bên tách rời",
        "Single source of truth: mỗi dữ liệu một chủ sở hữu, view khác nhận binding; Preview dùng `.constant(true)`",
      ],
    },
    {
      id: "ios-jun-q29",
      keys: [
        "GCD cho việc đơn giản; `OperationQueue` quản lý nhóm việc: `addDependency`, `maxConcurrentOperationCount`, huỷ cả queue",
        "`cancel()` chỉ đặt `isCancelled = true`, không dừng cưỡng bức; operation đang chạy phải tự kiểm tra trong `main()`",
        "Bẫy: huỷ một operation không huỷ các operation phụ thuộc nó; code mới với async/await thì `Task` thường gọn hơn",
      ],
    },
    {
      id: "ios-jun-q24",
      keys: [
        "Keychain được hệ thống mã hoá, quản lý ngoài sandbox, là nơi đúng cho token và mật khẩu",
        "Item thường còn lại sau khi xoá app cài lại: dùng cờ trong `UserDefaults` để dọn Keychain ở lần chạy đầu",
        "Mặc định `kSecAttrAccessibleWhenUnlocked` nên task nền lúc máy khoá không đọc được; khi đó dùng `AfterFirstUnlock`",
        "API `SecItem...` thô, bọc trong một `TokenStore` dùng chung",
      ],
    },
    {
      id: "ios-jun-q23",
      keys: [
        "`requestAuthorization` xin quyền hiển thị, `registerForRemoteNotifications()` đăng ký với APNs",
        "Token về qua `didRegisterForRemoteNotificationsWithDeviceToken`, đổi `Data` sang hex rồi gửi backend gắn với user",
        "Backend gọi APNs (key `.p8` hoặc certificate) kèm token và payload",
        "Token có thể đổi, sandbox khác production: mỗi lần khởi động đăng ký lại và gửi token mới, không cache cứng",
      ],
    },
    {
      id: "ios-jun-q16",
      keys: [
        "Crash vì số row sau cập nhật không khớp số row cũ cộng trừ thay đổi đã khai báo, thường do quên hoặc sai thứ tự sửa mảng",
        "Diffable: dựng `NSDiffableDataSourceSnapshot` mô tả toàn bộ section, item rồi `apply`, nó tự tính khác biệt và animate",
        "Identifier phải `Hashable`, duy nhất; dùng id ổn định của model, dùng cả struct thì sửa nội dung bị coi là xoá rồi chèn",
      ],
    },
    {
      id: "ios-jun-q13",
      keys: [
        "`error` chỉ khác `nil` khi lỗi transport (mất mạng, timeout, SSL, bị cancel); 4xx/5xx vẫn là response HTTP hợp lệ",
        "Ép sang `HTTPURLResponse`, kiểm `statusCode` trước khi decode: 2xx mới decode, 401 đưa về đăng nhập, mã khác là lỗi server",
        "Gom vào một API client dùng chung trả `Result<T, APIError>` để mọi màn xử lý giống nhau",
      ],
    },
  ],
  middle: [
    {
      id: "ios-mid-q02",
      keys: [
        "Actor chỉ đảm bảo mỗi lúc tối đa một đoạn code chạy trên nó, nhưng actor là reentrant",
        "Tại mỗi `await` actor nhận lời gọi khác: request thứ hai cũng thấy token hết hạn và gọi refresh lần nữa",
        "Sửa: lưu `Task` refresh đang chạy vào property, lời gọi đến sau chỉ `await` chính task đó",
        "Sau `await` đừng giả định state còn như cũ; gom đọc rồi sửa state vào đoạn đồng bộ không có `await`",
      ],
    },
    {
      id: "ios-mid-q01",
      keys: [
        "`async let` cho số task cố định, kiểu khác nhau; TaskGroup cho số task động, cùng kiểu, về theo thứ tự hoàn thành",
        "Cả hai là structured concurrency: child không sống lâu hơn scope, cha bị cancel thì child cũng bị cancel",
        "Lỗi thoát khỏi scope: child còn chạy bị cancel và được chờ xong rồi mới throw ra ngoài",
        "Bẫy: `try await` liên tiếp là chạy tuần tự; `async let` chỉ lộ lỗi khi `await` đúng biến đó",
      ],
    },
    {
      id: "ios-mid-q10",
      keys: [
        "`ObservableObject`: `@Published` nào đổi cũng làm mọi view observe tính lại `body`",
        "`@Observable` (iOS 17+) theo dõi từng property `body` đọc, chỉ cập nhật khi đúng property đó đổi",
        "`@StateObject` → `@State`, `@ObservedObject` → property thường hoặc `@Bindable`, `@EnvironmentObject` → `@Environment`",
        "`@ObservationIgnored` cho property không cần theo dõi; tránh việc nặng trong `init` của model",
      ],
    },
    {
      id: "ios-mid-q03",
      keys: [
        "Đánh dấu cả ViewModel `@MainActor`: state cô lập trên main actor, compiler buộc ngữ cảnh khác phải `await`",
        "Dùng API async như `URLSession.data(for:)`: `await` chỉ suspend không block main, xong quay lại main actor gán state",
        "`DispatchQueue.main.async` phải nhớ từng chỗ, compiler không kiểm tra",
        "Bẫy: `@MainActor` không làm việc nặng nhẹ đi; parse JSON lớn, xử lý ảnh tách sang type hoặc actor khác",
      ],
    },
    {
      id: "ios-mid-q16",
      keys: [
        "Protocol mô tả đúng thứ ViewModel cần, `APIClient` conform, truyền qua `init`; test truyền stub/fake",
        "Refactor dần: default value `APIClient.shared` trong `init` để không sửa mọi chỗ gọi",
        "Lắp ráp ở composition root (`App`, `SceneDelegate`, coordinator) thay vì mỗi class tự lấy singleton",
        "Container/service locator che dependency, thiếu đăng ký lộ lúc runtime; constructor injection được compiler kiểm",
      ],
    },
    {
      id: "ios-mid-q15",
      keys: [
        "Coordinator tách điều hướng khỏi VC: VC chỉ báo sự kiện, coordinator quyết định tạo màn nào, push hay present",
        "VC tái dùng ở nhiều flow, deep link gọi vào coordinator, flow test được không cần UI",
        "Bẫy bộ nhớ: cha giữ con trong `childCoordinators`, xoá khi flow xong; VC giữ coordinator bằng `weak`",
        "Nút Back, vuốt về: bắt qua `UINavigationControllerDelegate` để dọn child coordinator",
      ],
    },
    {
      id: "ios-mid-q12",
      keys: [
        "`some P` là opaque type: một kiểu cụ thể duy nhất compiler biết lúc compile, chỉ bị che với người gọi",
        "`any P` là existential: hộp chứa bất kỳ kiểu conform nào lúc runtime, tốn box, dynamic dispatch, hạn chế với `associatedtype`",
        "Mặc định dùng `some`/generic; `any` khi cần tập dị chủng như `[any Shape]` hoặc kiểu chỉ được chọn lúc runtime",
      ],
    },
    {
      id: "ios-mid-q07",
      keys: [
        "Combine push-based, sẵn operator theo thời gian (`debounce`, `combineLatest`), sống theo `AnyCancellable`",
        "`AsyncSequence` pull-based (`for await`), gắn cancellation của task; operator thời gian cần `swift-async-algorithms`",
        "Chuyển dần qua `.values`; pipeline nhiều nguồn chạy ổn giữ Combine, gọi API một lần dùng async/await",
        "Search: `flatMap` không huỷ request cũ, dùng `map` + `switchToLatest`",
      ],
    },
    {
      id: "ios-mid-q18",
      keys: [
        "`newBackgroundContext()`/`performBackgroundTask`, mọi thao tác trong `perform`; `viewContext` chỉ cho UI trên main",
        "`automaticallyMergesChangesFromParent = true` trên `viewContext` để thấy thay đổi sau `save()`",
        "Truyền `objectID` chứ không truyền `NSManagedObject` giữa context; đặt `mergePolicy` tránh conflict",
        "Rất nhiều record: `NSBatchInsertRequest` nhanh hơn nhưng bỏ qua context, phải tự merge",
      ],
    },
    {
      id: "ios-mid-q09",
      keys: [
        "`@State` gắn với identity của view chứ không với struct: structural (vị trí, nhánh `if`) và explicit (`.id`, `ForEach`)",
        "Rẽ nhánh `if isLoading` với hai `FormView` là hai view khác nhau, đổi nhánh thì state cũ bị huỷ",
        "Sửa: giữ một view, đổi bằng modifier `.disabled(isLoading)`, `.opacity`, `.overlay`",
        "Muốn reset chủ động thì `.id(product.id)`, đừng `.id(UUID())` vì view bị tạo lại mỗi lần render",
      ],
    },
    {
      id: "ios-mid-q23",
      keys: [
        "Inject dependency qua protocol, test truyền stub trả dữ liệu cố định hoặc throw, có thể đếm số lần được gọi",
        "Test `async throws` rồi `await viewModel.load()` và assert, không `sleep`; ViewModel `@MainActor` thì test cũng `@MainActor`",
        "Bẫy: `Task {}` tự tạo trong hàm đồng bộ thì test không có gì để chờ; dùng `await fulfillment(of:)` thay `wait(for:)`",
      ],
    },
    {
      id: "ios-mid-q13",
      keys: [
        "COW: các bản copy chia sẻ chung buffer, chỉ copy thật khi một bản ghi lúc buffer đang được chia sẻ",
        "Struct tự viết bọc class mặc định không có COW: copy chỉ copy tham chiếu, sửa bản này bản kia đổi theo",
        "Trước mọi thao tác ghi gọi `isKnownUniquelyReferenced(&storage)`, đang bị chia sẻ thì clone rồi mới ghi",
      ],
    },
    {
      id: "ios-mid-q30",
      keys: [
        "Requirement của protocol đi qua witness table (dynamic); method chỉ có trong extension dispatch tĩnh theo kiểu khai báo",
        "Nên biến kiểu `any Greeter` gọi bản trong extension, biến kiểu `Person` mới gọi bản của struct",
        "Sửa: khai báo method trong protocol làm requirement, extension chỉ cấp bản mặc định",
        "Class: `final`/`private` tĩnh, method thường qua vtable, `@objc dynamic` qua ObjC runtime",
      ],
    },
    {
      id: "ios-mid-q46",
      keys: [
        "Ba property độc lập cho phép tổ hợp vô nghĩa; mô hình hoá bằng enum `idle`, `loading`, `loaded(items)`, `failed(message)`",
        "Compiler loại tổ hợp sai, view chỉ `switch` một lần, mọi chuyển trạng thái nằm ở ViewModel",
        "Cần giữ danh sách cũ khi refresh hay lỗi thì dùng struct `{ items, phase }`",
        "Sự kiện một lần: state có vòng đời như `alert: AlertInfo?` + `.alert(item:)`, hoặc `AsyncStream`",
      ],
    },
    {
      id: "ios-mid-q19",
      keys: [
        "SwiftData xây trên Core Data, API thuần Swift: `@Model`, `@Query` tự cập nhật, ít boilerplate",
        "Còn mới: thiếu tương đương `NSFetchedResultsController`, batch insert; hành vi đổi giữa các bản iOS",
        "Background dùng `@ModelActor`, giữa các context chỉ truyền `PersistentIdentifier`",
        "App SwiftUI, schema vừa phải chọn SwiftData; UIKit lớn hay đã đầu tư Core Data thì giữ, dùng chung store để chuyển dần",
      ],
    },
    {
      id: "ios-mid-q21",
      keys: [
        "Đổi constraint chỉ đánh dấu cần layout, tới lần cập nhật kế tiếp của run loop mới chạy `layoutSubviews`",
        "`setNeedsLayout()` đánh dấu rồi trả về; `layoutIfNeeded()` ép layout đồng bộ ngay nếu có đánh dấu",
        "Animate: đổi `constant` trước, trong block animation gọi `layoutIfNeeded()` trên view cha chung",
        "Gọi `layoutIfNeeded()` trước khi đổi để thay đổi đang chờ không bị cuốn vào animation",
      ],
    },
    {
      id: "ios-mid-q40",
      keys: [
        "Lớp UI: chuyển state `submitting` và `guard` chặn gọi lại ngay trong ViewModel, không chỉ disable nút",
        "Timeout, mất mạng hay 5xx là kết quả chưa rõ: hiện đang xác nhận đơn, đừng báo thất bại",
        "Idempotency key: client sinh UUID cho mỗi ý định đặt hàng, gửi qua header; server gặp lại key thì trả đơn cũ",
        "Retry dùng lại key, chỉ sinh mới khi giỏ hay thông tin thanh toán đổi; lưu key cục bộ để đối soát",
      ],
    },
    {
      id: "ios-mid-q42",
      keys: [
        "Đọc mô tả PR và chạy thử trước khi đọc diff; PR quá lớn thì đề nghị tách",
        "Phân loại comment: blocking (bug, crash, sai kiến trúc) và `nit:`; style để SwiftLint/SwiftFormat bắt",
        "Sai kiến trúc: nêu ở mức nguyên tắc kèm ví dụ nhỏ, lớn thì pair 15–20 phút, không viết lại hộ",
        "Hỏi thay vì ra lệnh, khen cụ thể, phản hồi trong ngày; lỗi lặp lại thì đưa vào checklist của team",
      ],
    },
  ],
  senior: [
    {
      id: "ios-sen-q01",
      keys: [
        "Profile bản Release trên đúng máy yếu, không tin số đo từ Debug hay Simulator",
        "Animation Hitches tìm frame trễ, Time Profiler (Invert Call Tree, Hide System Libraries) xem main làm gì",
        "Thủ phạm: decode ảnh, parse JSON, tạo `DateFormatter`, tính chiều cao text trong `cellForRowAt`, Auto Layout lồng sâu",
        "Main nhàn mà vẫn hitch thì nghi render: offscreen rendering, blending, ảnh quá lớn; sửa xong đo lại",
      ],
    },
    {
      id: "ios-sen-q26",
      keys: [
        "Swift Concurrency chạy trên cooperative thread pool cỡ số core, giả định task không chặn thread",
        "`DispatchSemaphore.wait()`, `Thread.sleep` trong hàm async chiếm thread của pool; chiếm hết là treo dù CPU rảnh",
        "Sửa bằng `withCheckedContinuation`; dò bằng `LIBDISPATCH_COOPERATIVE_POOL_STRICT=1`",
        "`Task { }` thừa hưởng actor, priority, task-local; `Task.detached` không thừa hưởng, không huỷ theo cha",
      ],
    },
    {
      id: "ios-sen-q22",
      keys: [
        "WebSocket có heartbeat, reconnect exponential backoff, nối lại thì kéo phần thiếu theo sequence cuối đã nhận",
        "Database local là nguồn cho UI; gửi optimistic với `clientId`, sending → sent khi server xác nhận",
        "Mất mạng thì nằm outbox chờ retry, server chống trùng theo `clientId`; thứ tự theo sequence server",
        "App không chạy: APNs + Notification Service Extension giải mã, hiện preview",
      ],
    },
    {
      id: "ios-sen-q10",
      keys: [
        "Bắt đầu bằng số liệu: clean build, incremental build, số conflict theo thư mục để có baseline",
        "Tách dần từ dưới lên, không big bang: module lá (`Networking`, `DesignSystem`) trước rồi feature, mỗi bước một PR nhỏ",
        "Quy tắc phụ thuộc (feature không import feature) kiểm tự động trên CI; owner qua CODEOWNERS, demo app riêng",
        "Sau mỗi giai đoạn so với baseline, build không giảm thì xem lại ranh giới module",
      ],
    },
    {
      id: "ios-sen-q02",
      keys: [
        "Tách hai đoạn: trước `main` (dyld load dynamic framework, static initializer, `+load`) và từ `main` tới frame đầu",
        "Trước `main`: gộp hoặc chuyển sang link static, bỏ `+load`",
        "Sau `main`: chỉ giữ thứ cần cho frame đầu, SDK, database, singleton nặng thì lazy hoặc dời ra sau",
        "Đo bằng App Launch của Instruments trên máy thật lúc cold launch; số liệu thật qua Organizer hoặc MetricKit",
      ],
    },
    {
      id: "ios-sen-q08",
      keys: [
        "Memory Graph chỉ báo leak khi object không còn đường từ root; còn bị singleton, cache, observer giữ là abandoned memory",
        "Allocations + Mark Generation: mở đóng màn hình vài lần, xem object nào sống sót qua các generation",
        "Mở Memory Graph tại object đó xem chuỗi tham chiếu, bật Malloc Stack Logging để biết chỗ cấp phát",
        "Kiểm tra rẻ: log trong `deinit` của VC và ViewModel",
      ],
    },
    {
      id: "ios-sen-q05",
      keys: [
        "Actor an toàn nhất nhờ compiler kiểm isolation, nhưng phải `await` nên `cellForRowAt` không đọc đồng bộ được",
        "`@MainActor` đọc đồng bộ trên main, hợp khi truy cập chủ yếu từ UI và rất nhẹ; ghi từ background phải về main",
        "Lock + `@unchecked Sendable`: đọc đồng bộ mọi thread, rẻ, nhưng dựa vào kỷ luật, không giữ lock qua `await`",
        "Cache nóng như ảnh chọn lock; state nghiệp vụ nhiều bước async để actor",
      ],
    },
    {
      id: "ios-sen-q40",
      keys: [
        "Chỉ composition root ở app target biết kiểu cụ thể, tầng dưới nhận protocol qua `init`",
        "Thủ công: thiếu dependency là lỗi compile, đổi lại boilerplate; container gọi trong class thành service locator",
        "Compile-time (Needle) an toàn lúc build nhưng thêm codegen; chọn theo số team, nhu cầu override test",
        "Chia scope app, phiên đăng nhập, màn hình; container chỉ resolve ở root, test dựng cả graph trên CI",
      ],
    },
    {
      id: "ios-sen-q24",
      keys: [
        "Đưa tranh luận về tiêu chí chung trước: vấn đề thật cần giải, quy mô team, deadline, chi phí học",
        "Cùng viết ADR ngắn so sánh phương án, kèm thử nghiệm có giới hạn: một feature thật bằng TCA trong một hai sprint rồi đo",
        "Dữ liệu ủng hộ đồng nghiệp thì theo; bế tắc thì để tech lead/EM quyết và disagree and commit",
        "Tránh cãi trong comment PR hay để hai kiến trúc chạy song song không ai chịu trách nhiệm",
      ],
    },
    {
      id: "ios-sen-q04",
      keys: [
        "Xác định `body` nào chạy lại bằng `Self._printChanges()` hoặc template SwiftUI trong Instruments",
        "Hay do cả màn observe một `ObservableObject` lớn: `@Published` nào đổi cũng tính lại mọi view",
        "Chuyển `@Observable`, tách phần hay đổi thành view con, `List`/`LazyVStack` với `id` ổn định, đưa sort/filter khỏi `body`",
        "Tránh `AnyView` tràn lan và `id` sinh mới mỗi lần render vì phá identity",
      ],
    },
    {
      id: "ios-sen-q07",
      keys: [
        "Migrate từng module: giữ Swift 5 mode, bật strict concurrency `complete` để thấy cảnh báo, đi từ module lá lên",
        "Rõ isolation: VC, ViewModel `@MainActor`, value type `Sendable`, state chung vào actor; SDK cũ `@preconcurrency import`",
        "`@unchecked Sendable`, `nonisolated(unsafe)` chỉ khi có lock bảo vệ, kèm comment",
        "Module sạch thì bật Swift 6 riêng module đó, CI chặn cảnh báo mới",
      ],
    },
    {
      id: "ios-sen-q13",
      keys: [
        "Database local là nguồn cho UI; mỗi thao tác ghi cập nhật local và thêm vào outbox trong cùng transaction",
        "Mỗi mutation mang idempotency key (UUID sinh một lần), server bỏ qua request lặp nên retry không tạo trùng",
        "Outbox xử lý theo thứ tự, exponential backoff, chạy khi foreground hoặc `NWPathMonitor` báo có mạng",
        "Kéo về bằng delta sync theo cursor hoặc version, xung đột có chính sách rõ ràng",
      ],
    },
    {
      id: "ios-sen-q03",
      keys: [
        "Memory tính theo bitmap đã decode (`width × height × 4`): ảnh 12MP chiếm gần 50MB dù chỉ hiện trong ô 100×100",
        "Downsample bằng ImageIO tới kích thước ô × scale màn hình, không decode ảnh gốc, làm trên background queue",
        "Cache kết quả bằng `NSCache` với cost là số byte đã decode; iOS 15+ có `preparingThumbnail(of:)`",
      ],
    },
    {
      id: "ios-sen-q17",
      keys: [
        "Refresh token trong Keychain, accessibility vừa đủ: `AfterFirstUnlockThisDeviceOnly` nếu cần refresh nền",
        "Khoá ký sinh trong Secure Enclave, private key không rời chip; server giữ public key để verify",
        "`SecAccessControl` với `.biometryCurrentSet` để mỗi lần ký qua Face ID; đổi sinh trắc thì khoá mất hiệu lực",
        "Hậu tố `ThisDeviceOnly` chặn theo backup sang máy khác; cài lại app cần dọn Keychain cũ",
      ],
    },
    {
      id: "ios-sen-q19",
      keys: [
        "Đẩy phần lớn kiểm thử xuống unit test cho ViewModel, use case với fake qua protocol, chạy vài giây, không mạng",
        "Snapshot test cho component, màn hình ở dark mode, Dynamic Type lớn; cố định simulator và iOS trên CI",
        "XCUITest chỉ cho vài luồng sống còn (đăng nhập, thanh toán) với server giả qua launch argument",
        "Test flaky cách ly khỏi pipeline chặn merge, có owner sửa, không chấp nhận văn hoá retry",
      ],
    },
    {
      id: "ios-sen-q23",
      keys: [
        "Memory cache `NSCache` lưu ảnh đã decode và downsample, `cost` là số byte bitmap, tự xả khi thiếu memory",
        "Disk cache lưu dữ liệu gốc, key là hash URL, giới hạn dung lượng, dọn LRU, tôn trọng thời hạn cache",
        "Tầng tải gộp request trùng URL, huỷ khi không còn ai cần, prefetch qua `UITableViewDataSourcePrefetching`",
        "Decode ngoài main thread; gán ảnh thì kiểm tra cell vẫn hiển thị đúng URL",
      ],
    },
    {
      id: "ios-sen-q11",
      keys: [
        "Static: copy vào binary lúc link, launch nhanh, loại code chết, nhưng đổi gì cũng link lại binary lớn",
        "Dynamic: load lúc chạy, build incremental nhanh, dùng chung với extension, nhưng launch chậm hơn",
        "Bẫy: module static link vào cả app lẫn dynamic framework thành hai bản, singleton hai instance",
        "SPM `.automatic` thường link static; Xcode 15 mergeable libraries: Debug dynamic, Release gộp lại",
      ],
    },
    {
      id: "ios-sen-q25",
      keys: [
        "Coi đây là vấn đề của quy trình chứ không chỉ của một người",
        "Pair cùng tìm retain cycle bằng Memory Graph, giải thích vì sao; khuyến khích mở draft PR sớm",
        "Để máy bắt lỗi: SwiftLint `force_unwrapping`, `weak_delegate`, helper test kiểm VC được giải phóng sau khi đóng",
        "Comment ghi rõ mức độ, nói về code không nói về người; sau vài tuần xem lại số vòng review",
      ],
    },
  ],
};
