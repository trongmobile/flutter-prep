// Bộ câu tủ React Native cho chế độ Cấp tốc (js/views/cram.js): 15–20 câu hỏi phỏng vấn cốt lõi nhất mỗi rank,
// xếp theo mức hay được hỏi (câu đầu tiên hay gặp nhất). keys: 2–4 ý chính phải nhắc khi trả lời trong ~30 giây,
// ý đầu là câu trả lời cốt lõi. id phải là câu hỏi phỏng vấn của đúng rank đó (scripts/validate.mjs kiểm tra).
export default {
  fresher: [
    {
      id: "rn-fre-q08",
      keys: [
        "Props do cha truyền xuống và read-only với con; state do component tự sở hữu, tạo bằng `useState`, chỉ đổi qua setter",
        "Props hoặc state đổi thì component render lại để UI khớp dữ liệu mới",
        "Con không được sửa props: muốn đổi dữ liệu của cha thì cha truyền callback như `onChange` để con gọi",
        "Luồng dữ liệu một chiều: dữ liệu chảy xuống qua props, sự kiện đi ngược lên qua callback",
      ],
    },
    {
      id: "rn-fre-q31",
      keys: [
        "Viết app bằng JS/TS với React nhưng UI là view native thật: `<View>` thành `UIView` (iOS), `ViewGroup` (Android)",
        "JS chạy trên JS thread (Hermes) tính ra cây UI, native lo vẽ và cuộn nên cảm giác gần app native",
        "Khác hybrid (Ionic, Cordova): chạy HTML/CSS trong WebView, không có component native",
        "Khác Flutter: dùng Dart, tự vẽ mọi pixel (Skia/Impeller); RN dùng component của nền tảng",
      ],
    },
    {
      id: "rn-fre-q29",
      keys: [
        "`useEffect` chạy side effect sau khi render: gọi API, đăng ký listener, đặt timer",
        "Không truyền mảng: chạy sau mọi render (dễ lặp vô hạn); `[]`: chỉ khi mount; `[id]`: mount và mỗi khi `id` đổi",
        "Hàm return là cleanup, chạy trước lần effect kế tiếp và khi unmount; khai đủ deps theo `exhaustive-deps`",
        "Callback không được `async` trực tiếp: khai báo hàm `async` bên trong rồi gọi",
      ],
    },
    {
      id: "rn-fre-q15",
      keys: [
        "`ScrollView` render toàn bộ con một lần, hợp nội dung ngắn, biết trước như form, trang chi tiết",
        "`FlatList` ảo hoá: chỉ render item trong và gần vùng nhìn thấy, bộ nhớ ổn định khi list dài",
        "`FlatList` nhận `data` + `renderItem`, có sẵn `ListEmptyComponent`, `refreshing`/`onRefresh`",
        "Bẫy: `FlatList` trong `ScrollView` cùng chiều làm mất ảo hoá; phần phía trên đưa vào `ListHeaderComponent`",
      ],
    },
    {
      id: "rn-fre-q11",
      keys: [
        "`key` giúp React nhận ra item nào giữ nguyên, được thêm, bị xoá hay đổi chỗ để tái sử dụng đúng component và state",
        "Key phải ổn định và duy nhất trong list, tốt nhất là id từ dữ liệu",
        "Index chỉ an toàn khi list không thêm/xoá/sắp xếp, nếu không state (nội dung `TextInput`, checkbox) gắn nhầm item",
        "Không dùng `Math.random()`: mỗi render ra key mới nên React huỷ và tạo lại toàn bộ item",
      ],
    },
    {
      id: "rn-fre-q01",
      keys: [
        "`var` phạm vi function, hoist sẵn `undefined`, khai báo lại được; `let`/`const` phạm vi block `{}`",
        "`let`/`const` vẫn hoist nhưng nằm trong TDZ: truy cập trước dòng khai báo ném `ReferenceError`",
        "`const` chỉ cấm gán lại biến, không làm object bất biến: `user.name = 'Bình'` vẫn được, `user = {}` mới lỗi",
        "Quy ước: mặc định `const`, cần gán lại thì `let`, không dùng `var`",
      ],
    },
    {
      id: "rn-fre-q39",
      keys: [
        "React so state theo tham chiếu (`Object.is`): `push` rồi `setTodos(todos)` vẫn là mảng cũ nên bỏ qua render",
        "Coi state là chỉ đọc, luôn tạo bản sao: thêm `[...todos, t]`, xoá bằng `filter`, sửa một phần tử bằng `map`",
        "Object: `{ ...user, name }`; lồng nhau phải spread từng tầng vì spread chỉ là shallow copy",
        "Giá trị mới phụ thuộc giá trị cũ thì dùng dạng hàm `setTodos((prev) => ...)`",
      ],
    },
    {
      id: "rn-fre-q06",
      keys: [
        "Promise là kết quả trong tương lai (pending/fulfilled/rejected); `async`/`await` là cú pháp viết Promise dễ đọc hơn",
        "`await` chỉ tạm dừng riêng hàm đó, không chặn JS thread nên UI vẫn render và nhận thao tác",
        "Bắt lỗi bằng `try/catch` quanh `await`, `finally` để tắt loading dù thành công hay thất bại",
        "Bẫy: quên `await` thì nhận về Promise thay vì dữ liệu và lỗi không rơi vào `catch`",
      ],
    },
    {
      id: "rn-fre-q17",
      keys: [
        "Mọi `View` là flex container (engine Yoga), không cần khai báo `display: 'flex'`",
        "Mặc định khác web: `flexDirection: 'column'`, `flexShrink: 0`, `alignContent: 'flex-start'`, `flex` chỉ nhận số",
        "`flex: 1` chiếm phần còn lại theo tỉ lệ; `justifyContent` theo trục chính, `alignItems` theo trục phụ",
        "Lỗi hay gặp: `View` gốc thiếu `flex: 1` nên co theo nội dung, hoặc tưởng phần tử tự xếp ngang như web",
      ],
    },
    {
      id: "rn-fre-q16",
      keys: [
        "Style là object JS: tên camelCase, số không đơn vị (dp/point), không có selector hay cascade",
        "Style không kế thừa từ `View` cha, ngoại lệ là `Text` lồng trong `Text`",
        "`StyleSheet.create` gom style ra ngoài render, đặt tên theo ý nghĩa, có kiểm tra kiểu; inline tạo object mới mỗi render",
        "Prop `style` nhận mảng: phần tử sau ghi đè, giá trị falsy bị bỏ qua, tiện cho style có điều kiện",
      ],
    },
    {
      id: "rn-fre-q34",
      keys: [
        "Bắt đầu bằng `useState` cục bộ; hai component anh em dùng chung thì lifting state lên cha gần nhất",
        "Context cho dữ liệu toàn app ít đổi (theme, user) hoặc tránh props drilling; đổi liên tục là mọi consumer render lại",
        "State toàn cục lớn, đổi thường xuyên thì dùng Redux Toolkit/Zustand: component chỉ đăng ký đúng phần cần",
        "Dữ liệu từ server để TanStack Query lo; chọn công cụ nhỏ nhất đủ dùng",
      ],
    },
    {
      id: "rn-fre-q02",
      keys: [
        "Closure là hàm ghi nhớ và truy cập biến của scope nơi nó được tạo, kể cả khi hàm bên ngoài đã chạy xong",
        "Ví dụ `createCounter` trả về hàm giữ biến `count` riêng; ứng dụng: dữ liệu private, factory, debounce",
        "Trong React, mỗi handler là closure thấy props/state của đúng lần render đã tạo ra nó",
        "Bẫy: `var` trong vòng `for` với callback chạy sau thì mọi callback dùng chung một biến, nên dùng `let`",
      ],
    },
    {
      id: "rn-fre-q24",
      keys: [
        "RN CLI tạo project bare có sẵn `android/`, `ios/`: tự cài Xcode, Android Studio, tự quản lý native",
        "Expo là framework trên RN: nhiều module dựng sẵn, chạy thử bằng Expo Go, build và phát hành bằng EAS",
        "Expo vẫn dùng được thư viện native qua development build; chỉ Expo Go giới hạn ở module có sẵn",
        "Dự án mới nên chọn Expo (docs RN khuyên dùng framework); CLI khi cần tích hợp sâu vào native sẵn có",
      ],
    },
    {
      id: "rn-fre-q22",
      keys: [
        "Promise của `fetch` chỉ reject khi lỗi mạng (mất kết nối, DNS); 404/500 vẫn là response hợp lệ nên vẫn resolve",
        "Phải tự kiểm tra `res.ok` (200–299) hoặc `res.status` rồi `throw` để tầng trên xử lý",
        "POST cần `method`, header `Content-Type: application/json`, `body: JSON.stringify(data)`; đọc bằng `res.json()`",
        "Bản release mặc định chặn `http://` không mã hoá, API thật nên dùng HTTPS",
      ],
    },
    {
      id: "rn-fre-q23",
      keys: [
        "Kho key–value bất đồng bộ, lưu bền trên máy, hợp dữ liệu nhỏ: cài đặt, theme, cờ đã xem onboarding",
        "Key, value đều là string, hàm trả Promise: object phải `JSON.stringify`/`JSON.parse`, `getItem` trả `null` khi chưa có",
        "Không mã hoá nên không lưu token, mật khẩu; không thay được database khi dữ liệu lớn hoặc cần truy vấn",
        "Đã tách khỏi core, nay dùng `@react-native-async-storage/async-storage`",
      ],
    },
    {
      id: "rn-fre-q18",
      keys: [
        "Nút theo thiết kế riêng dùng `Pressable` + `Text`; `Button` core không nhận `style` nên hiếm khi khớp thiết kế",
        "`TouchableOpacity` tự mờ khi nhấn, API cũ vẫn chạy tốt; `Pressable` là API mới được khuyến nghị",
        "`Pressable` có `onLongPress`, `style` dạng hàm nhận `{ pressed }`, `hitSlop`, `android_ripple`",
        "Vùng chạm đủ lớn (khoảng 44pt iOS, 48dp Android), `disabled` khi đang gửi request",
      ],
    },
    {
      id: "rn-fre-q20",
      keys: [
        "`navigate` tới màn theo tên; nếu đang ở đúng màn đó thì không tạo màn mới mà chỉ cập nhật params",
        "`push` luôn đẩy thêm màn mới kể cả cùng tên, hợp luồng chi tiết → chi tiết sản phẩm liên quan",
        "`goBack` bỏ màn hiện tại về màn trước; `popToTop` về thẳng màn đầu stack, ví dụ sau khi đặt hàng xong",
        "Screen nhận `navigation` qua props; component con nằm sâu hơn dùng `useNavigation()`",
      ],
    },
  ],
  junior: [
    {
      id: "rn-jun-q04",
      keys: [
        "`useMemo` nhớ giá trị tính ra, chỉ tính lại khi deps đổi; `useCallback(fn, deps)` nhớ chính hàm `fn`",
        "Ví dụ: bọc `filter` 2.000 sản phẩm bằng `useMemo` deps `[products, minPrice]`, mở modal không lọc lại",
        "`useCallback` có ích khi truyền hàm cho con bọc `React.memo` hoặc hàm nằm trong deps của effect",
        "Deps phải khai đủ; chỉ memo phép tính thật sự tốn kém vì memo cũng có chi phí",
      ],
    },
    {
      id: "rn-jun-q01",
      keys: [
        "Mỗi lần mount đăng ký thêm listener nhưng không gỡ khi unmount, nên chồng lên nhau, giữ state cũ và gây memory leak",
        "Effect phải return cleanup: React gọi khi unmount và trước mỗi lần chạy lại effect do deps đổi",
        "`AppState.addEventListener`, `Keyboard.addListener` trả về subscription, gọi `sub.remove()` trong cleanup",
        "`StrictMode` ở dev chạy mount → cleanup → mount để lộ sớm effect thiếu cleanup",
      ],
    },
    {
      id: "rn-jun-q06",
      keys: [
        "React định danh hook theo thứ tự gọi, không theo tên; số hook lệch giữa hai lần render là lỗi",
        "Chỉ gọi hook ở cấp cao nhất của component/custom hook, trước mọi `return` sớm, không trong `if`, vòng lặp, callback",
        "Sửa: đưa hook lên trên `if` hoặc tách phần sau đăng nhập thành component con; `eslint-plugin-react-hooks` bắt lỗi này",
      ],
    },
    {
      id: "rn-jun-q21",
      keys: [
        "Bridge serialize lời gọi thành JSON, gom batch, gửi bất đồng bộ: tốn chi phí, không gọi đồng bộ được, dễ nghẽn",
        "JSI là lớp C++ cho JS giữ tham chiếu object native và gọi method trực tiếp, kể cả đồng bộ, không cần JSON",
        "Trên JSI có TurboModules và Fabric (renderer mới); New Architecture bật mặc định từ RN 0.76",
        "Thêm thư viện native: kiểm tra đã hỗ trợ New Architecture chưa, còn bảo trì không",
      ],
    },
    {
      id: "rn-jun-q07",
      keys: [
        "Vài component gần nhau thì lifting state + props là đủ; prop drilling qua nhiều tầng thì dùng Context",
        "Context hợp dữ liệu ít đổi mà nhiều nơi cần: user, theme, ngôn ngữ",
        "Bẫy: `value` đổi tham chiếu thì mọi consumer render lại; object inline nên bọc `useMemo`, tách Context",
        "Thiếu Provider thì nhận giá trị mặc định, nên viết hook `useAuth` kiểm tra và báo lỗi rõ ràng",
      ],
    },
    {
      id: "rn-jun-q03",
      keys: [
        "`useRef` trả object `{ current }` sống suốt vòng đời; đổi `current` không gây re-render, luôn đọc được giá trị mới nhất",
        "Hợp dữ liệu không hiện lên UI: id timer, cờ đang xử lý, giá trị lần render trước",
        "Ref còn giữ tham chiếu native component, ví dụ `passwordRef.current?.focus()`",
        "Giá trị cần hiển thị phải để state; không đọc/ghi `ref.current` trong lúc render",
      ],
    },
    {
      id: "rn-jun-q18",
      keys: [
        "Đủ ba trạng thái loading/error/data; `fetch` không reject với 4xx/5xx nên tự kiểm tra `res.ok`",
        "Cleanup gọi `abort()` của `AbortController` khi unmount hoặc `id` đổi để huỷ request cũ",
        "Tránh race condition: kết quả của `id` cũ về muộn đè lên `id` mới",
        "Request bị abort cũng reject: kiểm tra `signal.aborted` để không set state hay hiện lỗi",
      ],
    },
    {
      id: "rn-jun-q08",
      keys: [
        "JS đơn luồng: chạy xong code đồng bộ thì xả hết microtask (Promise) rồi mới lấy một macrotask (timer, I/O)",
        "Vì vậy `.then` luôn chạy trước `setTimeout(fn, 0)`",
        "Trong RN logic, `onPress`, render đều chạy trên JS thread: vòng lặp nặng chặn nó, nút không phản hồi, animation JS giật",
        "Việc nặng nên chia nhỏ, đẩy về server hoặc xuống native",
      ],
    },
    {
      id: "rn-jun-q20",
      keys: [
        "Sandbox chỉ chặn app khác; AsyncStorage lưu plain text, bị đọc trên máy root/jailbreak hoặc qua backup",
        "Lưu token bằng `react-native-keychain`/`expo-secure-store`: Keychain (iOS), mã hoá bằng Android Keystore",
        "Chỉ lưu thứ thật cần (thường là refresh token, access token giữ trong bộ nhớ), xoá sạch khi logout",
        "Keychain iOS có thể còn sau khi gỡ app: lần mở đầu sau khi cài lại nên xoá token cũ",
      ],
    },
    {
      id: "rn-jun-q15",
      keys: [
        "Đặt Tab navigator làm một màn (`Main`) trong Stack gốc; màn cần ẩn tab bar (Chi tiết, Thanh toán) đặt ngang hàng `Main`",
        "Navigate tới Chi tiết thì màn được đẩy lên trên toàn bộ Tab, tab bar tự biến mất, không cần ẩn bằng `tabBarStyle`",
        "Màn cần giữ tab bar thì để trong stack riêng của từng tab",
        "Mở màn trong navigator lồng: `navigation.navigate('Main', { screen: 'Orders' })`",
      ],
    },
    {
      id: "rn-jun-q11",
      keys: [
        "`onEndReached` có thể bắn nhiều lần quanh vùng cuối, và ngay sau render đầu nếu trang đầu chưa lấp đầy màn hình",
        "Cần cờ chặn khi đang tải hoặc đã hết dữ liệu; để cờ trong `useRef` vì đổi ngay, không chờ re-render",
        "`onEndReachedThreshold` tính theo chiều dài vùng hiển thị: 0.5 là còn khoảng nửa vùng hiển thị thì gọi",
        "`keyExtractor` trả id ổn định, duy nhất; item trùng giữa các trang gây trùng key",
      ],
    },
    {
      id: "rn-jun-q09",
      keys: [
        "Dùng `Promise.allSettled`: chờ tất cả xong, trả kết quả `fulfilled`/`rejected` để từng khu vực tự hiện dữ liệu hoặc lỗi",
        "`Promise.all` fail-fast: một cái reject là mất cả kết quả, hợp khi các kết quả phụ thuộc nhau",
        "Cả hai chạy song song, khác `await` lần lượt; `Promise.all` reject sớm không huỷ các request còn lại",
      ],
    },
    {
      id: "rn-jun-q27",
      keys: [
        "`ScrollView` cho con cao theo nội dung nên `FlatList` bên trong render gần hết item: mất ảo hoá, chậm, tốn RAM",
        "Chỉ để một list cuộn: banner, danh mục đưa vào `ListHeaderComponent` (phần cuối vào `ListFooterComponent`)",
        "Nhiều khu vực khác loại thì `SectionList` hoặc `FlatList` nhiều kiểu item; list ngang trong `ScrollView` dọc vẫn ổn",
      ],
    },
    {
      id: "rn-jun-q16",
      keys: [
        "Native đăng ký scheme: Android `intent-filter`, iOS URL type trong `Info.plist`; Expo chỉ cần khai `scheme`",
        "JS: prop `linking` của `NavigationContainer` gồm `prefixes`, `config.screens`; `:id` thành `route.params.id` (string)",
        "Bẫy: mở từ link thì stack chỉ có màn chi tiết, back là thoát app; khai `initialRouteName` để Home nằm dưới",
        "Test bằng `npx uri-scheme open myshop://product/42 --android`",
      ],
    },
    {
      id: "rn-jun-q13",
      keys: [
        "Khác biệt nhỏ (vài style, giá trị mặc định) dùng `Platform.OS`/`Platform.select` ngay trong file",
        "UI/logic khác nhiều thì tách `.ios.tsx`/`.android.tsx`, vẫn import `./DatePicker`; Metro chọn file lúc bundle",
        "Hai file phải export cùng API, dùng chung type props; TypeScript cần `DatePicker.d.ts` hoặc `moduleSuffixes`",
      ],
    },
    {
      id: "rn-jun-q33",
      keys: [
        "Xin quyền (Android 13+ cần `POST_NOTIFICATIONS`), lấy device token FCM/Expo gửi lên backend gắn với user",
        "Backend gửi qua FCM, iOS đi tiếp qua APNs (cần khoá APNs); token có thể đổi, xoá token khi logout",
        "App ở nền/đã đóng: OS tự hiện; app đang mở chỉ gọi listener (`onMessage`), phải tự hiện banner/local notification",
        "Bấm thông báo thì đọc payload để điều hướng, kết hợp deep link",
      ],
    },
    {
      id: "rn-jun-q23",
      keys: [
        "Công cụ chính là React Native DevTools (Dev Menu hoặc `j` ở Metro): Console, Sources để đặt breakpoint",
        "Re-render: tab Components và Profiler xem props/state, component nào render lại, mất bao lâu",
        "Flipper bị bỏ khỏi template; Remote JS Debugging chạy JS trên V8 của Chrome nên hành vi khác và đã deprecated",
        "Lỗi native xem Logcat hoặc console Xcode; network dùng Proxyman, Charles",
      ],
    },
    {
      id: "rn-jun-q25",
      keys: [
        "RNTL render component trong Jest, tìm phần tử như người dùng thấy (`getByText`, `getByRole`), tương tác qua `fireEvent`",
        "`getBy` ném lỗi khi không thấy; `queryBy` trả `null` để khẳng định không tồn tại; `findBy` trả Promise, chờ UI async",
        "Mock API bằng `jest.mock`; kiểm tra hành vi người dùng thấy thay vì state nội bộ hay snapshot cả màn hình",
      ],
    },
  ],
  middle: [
    {
      id: "rn-mid-q11",
      keys: [
        "Render lại khi state của nó đổi, khi cha render lại (mặc định kéo cả cây con), hoặc khi context nó đọc đổi",
        "`React.memo` chỉ chặn trường hợp cha render: so shallow props bằng `Object.is`, không chặn state hay context",
        "Object, hàm, style inline tạo mới mỗi render làm memo vô dụng: dùng `StyleSheet.create`, `useCallback`",
        "Đo bằng React DevTools Profiler trước khi tối ưu",
      ],
    },
    {
      id: "rn-mid-q13",
      keys: [
        "Làm item rẻ: bọc `React.memo`, không object/hàm inline, ảnh kích thước cố định có cache, `keyExtractor` ổn định",
        "Item cao cố định thì cung cấp `getItemLayout` để khỏi phải đo",
        "Chỉnh `windowSize` (nhỏ giảm RAM nhưng dễ thấy vùng trắng), `initialNumToRender`, `maxToRenderPerBatch`",
        "Chưa đạt thì chuyển FlashList: recycle view, nhưng state cục bộ trong item phải reset theo dữ liệu mới",
      ],
    },
    {
      id: "rn-mid-q04",
      keys: [
        "Client state do app sở hữu (tab, form, theme); server state là bản sao dữ liệu server, có thể cũ, cần cache, refetch",
        "TanStack Query lo server state, Redux/Zustand chỉ giữ client state, khỏi tự viết cache, dedupe, retry",
        "`staleTime` (mặc định 0): còn tươi thì không refetch; `gcTime` (5 phút): giữ cache khi hết observer",
        "Trên RN nối `focusManager` với `AppState`, `onlineManager` với NetInfo",
      ],
    },
    {
      id: "rn-mid-q01",
      keys: [
        "RTK dùng Immer: `state` trong reducer là draft (Proxy), 'mutate' draft thì Immer tạo ra state mới bất biến",
        "Chỉ copy nhánh bị đổi, phần còn lại giữ reference nên selector và `React.memo` vẫn so `===` được",
        "Bẫy: vừa sửa draft vừa `return` (arrow một dòng `state.push(...)` trả độ dài mảng) làm Immer ném lỗi",
        "Thay toàn bộ state thì chỉ `return` object mới; log draft dùng `current(state)`",
      ],
    },
    {
      id: "rn-mid-q16",
      keys: [
        "Reanimated tạo JS runtime thứ hai chạy trên UI thread; worklet là hàm chạy trên runtime đó",
        "Shared value đọc/ghi từ cả hai runtime qua `.value`, không gây re-render; `useAnimatedStyle` tính lại trên UI thread",
        "Nhờ vậy animation vẫn mượt khi JS thread đang bận",
        "Bẫy: worklet không gọi trực tiếp `setState`/navigation mà phải `runOnJS`; không đọc/ghi `.value` khi render",
      ],
    },
    {
      id: "rn-mid-q14",
      keys: [
        "Hermes biên dịch JS thành bytecode lúc build nên mở app không phải parse/compile source: TTI ngắn hơn, ít RAM hơn",
        "Engine Meta viết riêng cho RN, mặc định hiện nay; không JIT, tối ưu cho interpreter, GC có thời gian dừng ngắn",
        "Đổi lại code chạy nóng lâu có thể chậm hơn engine có JIT",
        "Kiểm tra bằng `typeof HermesInternal === 'object'`, debug qua React Native DevTools",
      ],
    },
    {
      id: "rn-mid-q15",
      keys: [
        "`true`: mô tả animation gửi sang native một lần khi `start()`, native tự chạy từng frame trên UI thread",
        "`false`: mỗi frame JS thread tính giá trị rồi gửi sang native, JS bận là animation giật",
        "Chỉ hỗ trợ thuộc tính không ảnh hưởng layout (`transform`, `opacity`); `height` cần tính layout nên báo lỗi",
        "Thay bằng `transform: [{ scaleY }]`, hoặc Reanimated nếu thật sự cần animate layout",
      ],
    },
    {
      id: "rn-mid-q18",
      keys: [
        "Viết spec `NativeBattery.ts`: `Spec extends TurboModule`, export `TurboModuleRegistry.getEnforcing<Spec>(...)`",
        "Khai `codegenConfig` trong `package.json`; Codegen chạy khi build Android/`pod install`, sinh code native để implement",
        "Lợi: gọi qua JSI không serialize JSON, khai được hàm đồng bộ, khởi tạo lazy, kiểu JS–native kiểm tra lúc build",
      ],
    },
    {
      id: "rn-mid-q03",
      keys: [
        "Gọi `useStore()` không selector là subscribe toàn bộ state, mọi `set` đều làm re-render",
        "Chọn đúng phần cần: `useStore((s) => s.user.name)`; Zustand so kết quả bằng `Object.is`, chỉ render khi nó đổi",
        "Bẫy: selector trả object/array mới mỗi lần luôn 'khác' (v5 có thể lặp render); dùng `useShallow` hoặc nhiều hook riêng",
      ],
    },
    {
      id: "rn-mid-q09",
      keys: [
        "Khai báo màn có điều kiện theo auth: chưa đăng nhập chỉ có nhóm màn auth, đã đăng nhập chỉ có nhóm màn chính",
        "Auth đổi thì navigator tự chuyển nhóm, màn cũ bị gỡ khỏi lịch sử nên không back lại được, không cần `reset` tay",
        "Lỗi gốc: Login và Home chung một stack, `navigate` chỉ đẩy thêm màn nên Login vẫn còn",
        "Đang đọc token thì hiện splash; deep link tới màn cần đăng nhập xử lý sau khi auth sẵn sàng",
      ],
    },
    {
      id: "rn-mid-q22",
      keys: [
        "OTA chỉ thay JS bundle và asset (ảnh, font); thứ thuộc binary native đều cần build mới và nộp store",
        "Ví dụ: thêm/nâng thư viện native, nâng RN/Expo SDK, đổi quyền `Info.plist`/`AndroidManifest`, icon, splash",
        "JS gọi native module mà binary cũ không có sẽ crash: đổi `runtimeVersion` khi native đổi (policy `fingerprint`)",
        "Update mặc định áp dụng ở lần mở sau; store chỉ cho OTA sửa lỗi, thay đổi nhỏ",
      ],
    },
    {
      id: "rn-mid-q08",
      keys: [
        "Error boundary là class component: `getDerivedStateFromError` render UI dự phòng, `componentDidCatch` log lỗi",
        "Bắt lỗi khi render, lifecycle, constructor của con: chỉ một phần cây bị thay, không trắng cả app",
        "Không bắt: event handler, code async (`setTimeout`, promise reject), lỗi của chính nó, crash native",
        "Dùng `react-error-boundary`, đặt boundary theo màn/khối tính năng chứ không chỉ ở root",
      ],
    },
    {
      id: "rn-mid-q05",
      keys: [
        "`onMutate`: `cancelQueries`, lưu snapshot (`getQueryData`), `setQueryData` cập nhật ngay, trả snapshot làm context",
        "`onError` dùng context rollback về dữ liệu cũ và báo lỗi; `onSettled` gọi `invalidateQueries` để đồng bộ với server",
        "Bẫy: sửa trực tiếp object trong cache thay vì tạo mới; quên `cancelQueries` để response cũ về muộn ghi đè",
      ],
    },
    {
      id: "rn-mid-q07",
      keys: [
        "Dùng `useLayoutEffect`: chạy đồng bộ sau commit, trước khi frame hiển thị, setState bên trong xử lý trước khi vẽ",
        "`useEffect` chạy sau khi đã vẽ nên có thể lộ một frame tooltip sai vị trí",
        "Fabric đọc layout đồng bộ trong `useLayoutEffect` (`measureInWindow`); kiến trúc cũ đo bất đồng bộ qua bridge",
        "Nó chặn việc vẽ nên chỉ dùng để đo, định vị; gọi API, subscribe vẫn để `useEffect`",
      ],
    },
    {
      id: "rn-mid-q23",
      keys: [
        "Jest chạy trong Node, không có runtime native nên `NativeModules`/Turbo Module không tồn tại",
        "Nhiều thư viện có mock sẵn (như mock của AsyncStorage), chỉ cần `jest.mock` trong `setupFiles`",
        "Module tự viết: mock file spec/wrapper JS trả giá trị cố định, dùng `jest.fn()` để kiểm tra lời gọi",
        "Bọc native module sau hook/service để test logic; hành vi native thật để E2E (Detox, Maestro)",
      ],
    },
    {
      id: "rn-mid-q21",
      keys: [
        "Với CNG, `android`/`ios` sinh từ `app.json`/`app.config.ts` + config plugin; `prebuild --clean` xoá mọi sửa tay",
        "Thư viện có config plugin sẵn thì thêm vào mảng `plugins` kèm option",
        "Không có thì tự viết config plugin bằng mod như `withAndroidManifest`, `withInfoPlist`: lặp lại được, review được",
        "Có native code tuỳ biến thì không chạy trong Expo Go, cần development build",
      ],
    },
    {
      id: "rn-mid-q38",
      keys: [
        "Idempotency key: UUID cho mỗi ý định đặt hàng, gửi header `Idempotency-Key`, server trả đơn cũ khi trùng key",
        "Key giữ nguyên qua mọi lần retry, chỉ đổi khi sửa giỏ; sinh key mới mỗi lần bấm là sai",
        "UI: disable nút + `useRef` làm khoá đồng bộ vì `setState` chưa kịp render thì lần bấm hai vẫn lọt",
        "Timeout là 'chưa rõ' chứ không phải thất bại: hỏi trạng thái theo key, chỉ retry lỗi mạng và 5xx",
      ],
    },
    {
      id: "rn-mid-q40",
      keys: [
        "Đọc mô tả PR, chạy thử trên cả iOS lẫn Android; PR quá lớn thì đề nghị tách",
        "Checklist RN: deps, cleanup của effect, re-render và `key`, list dài dùng `FlatList`, khác biệt nền tảng, secret",
        "Sai kiến trúc thì pair giải thích 'vì sao' thay vì 30 comment lẻ; phân loại comment, nêu cả điểm làm tốt",
        "Tự động hoá điều lặp lại (ESLint `exhaustive-deps`, template PR) để review tập trung vào thiết kế",
      ],
    },
  ],
  senior: [
    {
      id: "rn-sen-q01",
      keys: [
        "Bridge serialize lời gọi thành JSON, gom batch, gửi bất đồng bộ: tốn serialize, không chia sẻ bộ nhớ, khó lấy kết quả ngay",
        "JSI là API C++ cho Hermes giữ tham chiếu host object, gọi trực tiếp (đồng bộ hoặc async), không qua JSON",
        "TurboModules, Fabric, Reanimated, MMKV đều dựa trên JSI",
        "Bẫy: gọi đồng bộ chặn JS thread; `jsi::Runtime` không thread-safe, gọi lại JS phải qua `CallInvoker`",
      ],
    },
    {
      id: "rn-sen-q02",
      keys: [
        "Fabric đưa renderer về C++ dùng chung: shadow tree bất biến, layout bằng Yoga, commit rồi mount lên UI thread",
        "Shadow tree bất biến, đọc an toàn từ nhiều thread nên hỗ trợ concurrent features React 18 (`startTransition`)",
        "Đọc layout đồng bộ trong `useLayoutEffect`, hết tooltip nháy sai vị trí; hai nền tảng ít lệch nhau",
        "Migrate: component dùng `requireNativeComponent` chỉ chạy nhờ interop layer",
      ],
    },
    {
      id: "rn-sen-q06",
      keys: [
        "UI FPS ổn, JS FPS tụt: scroll native vẫn mượt nhưng JS không kịp render item mới, lộ vùng trắng, bấm trễ",
        "Tái hiện trên build release, máy yếu; Profiler của React DevTools và Hermes sampling profiler tìm chỗ nặng",
        "Thủ phạm: `renderItem` tạo object/closure mới làm `memo` vô dụng, item nặng, state đặt quá cao",
        "Nếu UI FPS tụt thì xem Perfetto/Instruments: layout phức tạp, overdraw, decode ảnh lớn",
      ],
    },
    {
      id: "rn-sen-q07",
      keys: [
        "Đo trên build release, tách đoạn: init native, load bundle, chạy module JS, render màn đầu, chờ dữ liệu",
        "Hermes bytecode, inline requires, tránh side effect nặng ở top-level, lazy-load màn và thư viện lớn",
        "Chỉ init SDK cần cho màn đầu, còn lại dời sau first render; hiện cache/skeleton thay vì chờ API",
        "Đặt ngân sách startup, theo dõi Android vitals, Xcode Organizer để chặn thoái lui",
      ],
    },
    {
      id: "rn-sen-q09",
      keys: [
        "Lặp flow vào/ra trên build release, theo dõi memory, tách JS heap hay bộ nhớ native",
        "JS heap: heap snapshot (tab Memory của React Native DevTools) trước/sau, lần theo retaining path",
        "Thủ phạm: subscription không gỡ (`AppState`, WebSocket), timer không clear, closure bị store toàn cục giữ, cache vô hạn",
        "Phòng: cleanup huỷ mọi đăng ký (`.remove()`), giới hạn cache, E2E lặp flow bắt hồi quy",
      ],
    },
    {
      id: "rn-sen-q04",
      keys: [
        "Kiểm kê thư viện với React Native Directory: đã hỗ trợ, chạy qua interop layer, hay phải thay/fork",
        "Interop layer cứu phần lớn module cũ, nhưng thư viện chạm API nội bộ của bridge/renderer cũ thường hỏng",
        "Nâng RN trên nhánh riêng, chạy E2E và QA tay màn nhạy cảm (map, camera, WebView) trên cả hai nền tảng",
        "Staged rollout, so crash-free và startup với bản cũ, giữ binary trước làm đường lùi",
      ],
    },
    {
      id: "rn-sen-q21",
      keys: [
        "DB local (SQLite, WatermelonDB) là nguồn sự thật, UI chỉ subscribe DB",
        "Gửi: tạo tin có `clientId` (UUID), trạng thái `pending`, hiện ngay, vào outbox; gửi khi có mạng, retry backoff",
        "Server dùng `clientId` làm idempotency key nên không trùng; ack trả `serverId` thì sang `sent`, lỗi thì `failed`",
        "Nhận: WebSocket ở foreground, reconnect thì lấy tin sau cursor cuối, nền dựa push; list `inverted`",
      ],
    },
    {
      id: "rn-sen-q13",
      keys: [
        "`runtimeVersion` là hợp đồng giữa binary native và update: app chỉ nhận update có cùng `runtimeVersion`",
        "OTA chỉ thay JS và asset; thêm thư viện native mà quên đổi runtime thì update tới binary cũ và crash khi gọi tới",
        "Dùng policy `fingerprint` (hash phần native) hoặc `appVersion` nếu team kỷ luật tăng version",
        "Kèm channel theo môi trường, rollout theo %, thử update trên build production thật",
      ],
    },
    {
      id: "rn-sen-q16",
      keys: [
        "Sai: biến `.env` (`react-native-config`, `EXPO_PUBLIC_*`) nhúng nguyên văn vào app; bytecode Hermes không phải mã hoá",
        "String vẫn nằm trong file, decompile hay `strings` là thấy; proxy xem được request lúc chạy",
        "Mọi thứ trong app coi như public: secret thật để ở backend, app gọi bằng token của user",
        "Key buộc ở client (Maps) giới hạn theo bundle id, quota; App Check/App Attest chỉ là lớp bổ sung",
      ],
    },
    {
      id: "rn-sen-q23",
      keys: [
        "Cầm máu trước: dừng rollout, rollback bằng publish lại update ổn định trước, đúng channel và runtime version",
        "Máy đã tải bản lỗi chỉ nhận bản sửa ở lần mở sau; crash lúc khởi động thì phải dựa vào error recovery",
        "Một người điều phối, một kênh liên lạc; Sentry + source map khoanh vùng lỗi",
        "Postmortem không đổ lỗi: thử update qua channel preview, rollout theo %, runtime `fingerprint`",
      ],
    },
    {
      id: "rn-sen-q17",
      keys: [
        "`fetch` đi qua stack mạng native nên pin ở native: `CertificatePinner` của OkHttp (Android), TrustKit (iOS)",
        "Pin public key (hash SPKI) thay vì cả certificate, luôn có ít nhất một pin dự phòng",
        "Xoay key: phát hành app chứa pin mới trước, đợi đa số cập nhật rồi mới đổi chứng chỉ; OTA không đổi được pin",
        "SDK có HTTP client riêng, WebView không được bao phủ; Frida trên máy root vẫn bypass được",
      ],
    },
    {
      id: "rn-sen-q19",
      keys: [
        "Workspace (pnpm/Yarn) + Turborepo/Nx; `apps/*` cho từng app, `packages/*` cho design system, API client",
        "Chỉ một bản `react`/`react-native` (hai bản gây Invalid hook call): package chung khai `peerDependencies`",
        "Metro phải thấy code ngoài app (`watchFolders`, `nodeModulesPaths`); thư viện native khai trong app để autolinking",
        "Các app đi cùng phiên bản RN, có lịch nâng cấp chung",
      ],
    },
    {
      id: "rn-sen-q22",
      keys: [
        "Bắt đầu từ bài toán: lý do muốn đổi, loại app, kỹ năng team, có web React để chia sẻ không",
        "RN hợp team React/TS, chia sẻ code web, cần OTA; Flutter khi cần UI tuỳ biến đồng nhất; native khi cần API mới nhất",
        "Không viết lại một lần: brownfield, nhúng RN vào app hiện có, màn mới bằng RN, chuyển dần màn ít rủi ro",
        "Kèm tiêu chí đo được (tốc độ ra tính năng, crash-free, startup) và mốc đánh giá lại",
      ],
    },
    {
      id: "rn-sen-q37",
      keys: [
        "Phân loại state trước: server state chuyển sang RTK Query/TanStack Query, client state vào store nhỏ",
        "Đang dùng Redux thì RTK + RTK Query rẻ hơn (chung store); muốn bỏ Redux thì TanStack Query + Zustand",
        "Lộ trình strangler: feature mới dùng kiến trúc mới, cũ chuyển khi phải sửa lớn; thay `connect` bằng hook trước",
        "Lint cấm import module cũ, đếm file còn dùng kiến trúc cũ làm chỉ số tiến độ",
      ],
    },
    {
      id: "rn-sen-q12",
      keys: [
        "Nhìn dữ liệu trước: bug lọt thuộc loại gì, CI tốn thời gian ở đâu (build native, E2E, test flaky)",
        "Nền là Jest + RNTL theo hành vi, chỉ chạy package bị ảnh hưởng và cache; lỗi API bắt bằng contract test",
        "E2E chỉ cho vài luồng sống còn trên build release; chỉ build lại native khi fingerprint đổi",
        "Cách ly test flaky; staged rollout, feature flag, giám sát crash là lớp an toàn cuối",
      ],
    },
    {
      id: "rn-sen-q14",
      keys: [
        "Bundle đã minify và biên dịch Hermes bytecode nên chỉ còn offset; cần source map để về file, dòng gốc",
        "Hermes phải dùng source map đã ghép (Metro + `hermesc`), map Metro đứng riêng cho kết quả sai",
        "CI upload source map lên Sentry mỗi build, khớp release/dist hoặc debug ID; mỗi bản OTA cũng phải upload",
        "Native cần dSYM (iOS), mapping R8 (Android); tự động hoá trong pipeline, không làm tay",
      ],
    },
    {
      id: "rn-sen-q27",
      keys: [
        "Compiler là plugin Babel tự thêm memoization chi tiết lúc build, kể cả sau nhánh điều kiện",
        "Đòi hỏi tuân thủ Rules of React (render thuần, hook đúng quy tắc); không phát hiện hết vi phạm nên vẫn cần test",
        "Bật dần: healthcheck, lint, `compilationMode: 'annotation'` + `'use memo'`, hoặc `'use no memo'` để loại trừ",
        "Đừng vội xoá `useMemo`/`useCallback` cũ; đo bằng Profiler trước và sau",
      ],
    },
    {
      id: "rn-sen-q24",
      keys: [
        "Thuyết phục bằng rủi ro: target API Google Play, SDK Apple, thư viện ngừng hỗ trợ, lỗ hổng không vá, chi phí tăng dần",
        "Dành tỷ lệ capacity cố định mỗi sprint hoặc nhóm nhỏ luân phiên, không dừng cả team",
        "Upgrade Helper, nâng vài phiên bản một bước, mỗi bước có checklist (thư viện native, E2E, startup, crash)",
        "Biến nâng cấp thành nhịp đều đặn để không tích luỹ thành dự án lớn",
      ],
    },
  ],
};
