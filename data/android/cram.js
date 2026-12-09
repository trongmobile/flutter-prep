// Bộ câu tủ Android cho chế độ Cấp tốc (js/views/cram.js): 15–20 câu hỏi phỏng vấn cốt lõi nhất mỗi rank,
// xếp theo mức hay được hỏi (câu đầu tiên hay gặp nhất). keys: 2–4 ý chính phải nhắc khi trả lời trong ~30 giây,
// ý đầu là câu trả lời cốt lõi. id phải là câu hỏi phỏng vấn của đúng rank đó (scripts/validate.mjs kiểm tra).
export default {
  fresher: [
    {
      id: "and-fre-q14",
      keys: [
        "`onCreate` → `onStart` → `onResume` → `onPause` → `onStop` → `onDestroy`; `onRestart` chạy trước `onStart` khi quay lại",
        "Mở B: A.`onPause` → B.`onCreate`/`onStart`/`onResume` → A.`onStop`, nên `onPause` phải thật nhanh",
        "Back: B.`onPause` → A.`onRestart`/`onStart`/`onResume` → B.`onStop` → B.`onDestroy`",
        "B trong suốt hoặc dạng dialog thì A chỉ dừng ở `onPause`",
      ],
    },
    {
      id: "and-fre-q12",
      keys: [
        "Activity là màn hình có UI; Service chạy tác vụ không cần UI như phát nhạc, đồng bộ dữ liệu",
        "BroadcastReceiver nhận sự kiện từ hệ thống hoặc app khác (`BOOT_COMPLETED`, pin yếu)",
        "ContentProvider chia sẻ dữ liệu có cấu trúc giữa các app qua URI `content://` (danh bạ, thư viện ảnh)",
        "Cả bốn là điểm hệ thống khởi động app, khai báo trong `AndroidManifest.xml`; Receiver còn đăng ký động được",
      ],
    },
    {
      id: "and-fre-q02",
      keys: [
        "Kotlin tách kiểu non-null (`String`) và nullable (`String?`), compiler chặn gọi thẳng method trên kiểu nullable",
        "`?.` chỉ gọi khi khác null, ngược lại trả `null`; `?:` (Elvis) đưa giá trị thay thế, hay kèm `return` để thoát sớm",
        "`!!` ép non-null, null thì ném `NullPointerException`; rải `!!` khắp code là dấu hiệu xử lý null kém",
      ],
    },
    {
      id: "and-fre-q40",
      keys: [
        "Xoay máy là configuration change: Activity bị huỷ rồi tạo instance mới, field thường mất hết",
        "View có `android:id` như `EditText` được tự lưu qua `onSaveInstanceState`; `ViewModel` được giữ nguyên",
        "Dữ liệu nhỏ cần sống qua process death thì dùng `onSaveInstanceState` hoặc `SavedStateHandle`",
        "`configChanges` chỉ là chữa cháy: đổi ngôn ngữ, dark mode vẫn có thể tạo lại Activity, phải tự xử lý layout",
      ],
    },
    {
      id: "and-fre-q16",
      keys: [
        "Fragment là phần UI có vòng đời riêng, luôn nằm trong Activity và do `FragmentManager` quản lý",
        "Dùng để tái sử dụng UI, chia màn hình lớn (list + chi tiết trên tablet), làm tab/bottom navigation trong một Activity",
        "Truyền dữ liệu qua `arguments` (`Bundle`): hệ thống tạo lại Fragment bằng constructor rỗng, chỉ khôi phục `arguments`",
      ],
    },
    {
      id: "and-fre-q15",
      keys: [
        "Explicit intent chỉ rõ class đích, dùng trong app: `Intent(this, DetailActivity::class.java)`; Service luôn dùng explicit",
        "Implicit intent chỉ mô tả action (`ACTION_VIEW`, `ACTION_SEND`) + data, hệ thống tìm app có `intent-filter` phù hợp",
        "Không app nào nhận thì ném `ActivityNotFoundException`, phải bắt; Android 11+ dùng `resolveActivity` cần khai `<queries>`",
      ],
    },
    {
      id: "and-fre-q20",
      keys: [
        "Gồm `LayoutManager` (xếp list/lưới), `Adapter` (số item, bind dữ liệu) và `ViewHolder` (giữ tham chiếu view con)",
        "Chỉ tạo đủ view lấp màn hình + vài view dự phòng, khi cuộn tái sử dụng view và gọi lại `onBindViewHolder`",
        "Bẫy: view bị tái sử dụng nên `onBindViewHolder` phải set lại mọi trạng thái ở cả nhánh `if` lẫn `else`",
      ],
    },
    {
      id: "and-fre-q01",
      keys: [
        "`var` gán lại được, `val` là tham chiếu chỉ gán một lần (read-only), giống `final` của Java",
        "`val` chỉ khoá tham chiếu, không khoá object: `list.add(3)` vẫn chạy, chỉ `list = ...` mới lỗi compile",
        "Muốn nội dung cũng read-only thì dùng `List` (`listOf`); thói quen tốt là mặc định `val`, cần mới dùng `var`",
      ],
    },
    {
      id: "and-fre-q29",
      keys: [
        "Đóng gói, kế thừa, đa hình, trừu tượng; nên kèm ví dụ Android thay vì đọc định nghĩa",
        "Đóng gói: `ViewModel` giữ `private val _state`, chỉ expose bản read-only; kế thừa: `MainActivity` kế thừa `AppCompatActivity`",
        "Đa hình: gọi `onDraw` trên list `View`, mỗi `TextView`/`Button` tự vẽ theo cách riêng",
        "Trừu tượng: ViewModel chỉ biết interface `UserRepository`, không biết dữ liệu từ Retrofit hay Room",
      ],
    },
    {
      id: "and-fre-q07",
      keys: [
        "Abstract class có state, constructor, method đã cài đặt lẫn abstract, nhưng chỉ `extends` được một class",
        "Interface là hợp đồng hành vi, `implements` được nhiều; từ Java 8 có `default`/`static` method nhưng không có field instance",
        "Abstract class khi các lớp con cùng loại, chia sẻ code/state (`BaseActivity`); interface khi class không liên quan cần cùng khả năng",
      ],
    },
    {
      id: "and-fre-q03",
      keys: [
        "Từ property trong primary constructor, tự sinh `equals()`/`hashCode()` theo giá trị, `toString()`, `copy()`, `componentN()`",
        "Hợp cho model API, item danh sách, UI state; nên dùng `val` cho bất biến, cần đổi thì gọi `copy()`",
        "Property khai báo trong thân class không tham gia `equals`/`toString`/`copy`; `copy()` chỉ là shallow copy",
      ],
    },
    {
      id: "and-fre-q35",
      keys: [
        "Main thread chạy lifecycle, xử lý chạm và vẽ UI, mỗi frame chỉ ~16ms; kẹt khoảng 5 giây là ANR",
        "Gọi mạng trên main ném `NetworkOnMainThreadException`, Room cũng từ chối query trên main",
        "View không thread-safe nên sửa UI từ thread khác ném `CalledFromWrongThreadException`",
        "Cách hiện nay: coroutine chạy trên main, đẩy việc nặng sang `withContext(Dispatchers.IO)` rồi quay lại cập nhật UI",
      ],
    },
    {
      id: "and-fre-q39",
      keys: [
        "UI chỉ hiển thị, bắt sự kiện; logic trong Activity mất theo vòng đời, khó test, thành God Activity",
        "MVC: Activity vừa View vừa Controller nên vẫn phình; MVP: Presenter gọi View qua interface, nhiều boilerplate",
        "MVVM: ViewModel giữ UI state dạng `StateFlow`/`LiveData`, không biết View nên không leak Activity",
        "`ViewModel` sống qua xoay máy nhưng không qua process death; không giữ `Context`/`View`",
      ],
    },
    {
      id: "and-fre-q38",
      keys: [
        "Coroutine là tác vụ bất đồng bộ nhẹ: viết tuần tự, suspend khi chờ mà không chặn thread",
        "Rẻ hơn `Thread` nhiều: hàng nghìn coroutine chia nhau vài thread vì coroutine đang chờ nhả thread",
        "`suspend` không tự chuyển thread, chỉ đổi khi dùng `withContext`; `viewModelScope` chạy trên `Dispatchers.Main.immediate`",
        "Bẫy: tưởng `launch` là chạy nền, gọi hàm blocking trong đó vẫn đứng UI",
      ],
    },
    {
      id: "and-fre-q27",
      keys: [
        "`object` là singleton: một instance, tạo ở lần truy cập đầu, thread-safe, gọi thẳng bằng tên",
        "`companion object` nằm trong class, thay `static` cho hằng số, factory `newInstance`, TAG; mỗi class tối đa một",
        "Từ Java phải gọi qua `Companion` trừ khi thêm `@JvmStatic`/`@JvmField`; hằng compile-time dùng `const val`",
        "Bẫy: singleton giữ state toàn cục khó test, dễ giữ nhầm `Context`/`Activity` gây leak",
      ],
    },
    {
      id: "and-fre-q41",
      keys: [
        "Chọn theo hình dạng dữ liệu: key-value nhỏ (theme, cờ onboarding) dùng Preferences DataStore thay SharedPreferences",
        "Ảnh, PDF ghi vào `filesDir`, thứ tải lại được thì `cacheDir`; danh sách đơn hàng cần lọc, offline thì dùng Room",
        "Bẫy: nhét list lớn thành JSON vào DataStore, hoặc dùng cả database chỉ để lưu một cờ; token không lưu plain text",
      ],
    },
    {
      id: "and-fre-q21",
      keys: [
        "`@Composable` là hàm mô tả UI theo dữ liệu hiện tại, dữ liệu đổi thì Compose tự recompose",
        "`Column` xếp dọc, `Row` xếp ngang, `Box` xếp chồng (badge, chữ đè lên ảnh)",
        "`Modifier` áp dụng theo thứ tự: `padding` rồi `background` thì nền nằm trong padding, đảo lại thì nền phủ cả padding",
        "Thứ tự `clickable` và `padding` quyết định vùng bấm có gồm padding hay không",
      ],
    },
    {
      id: "and-fre-q18",
      keys: [
        "`px` là pixel vật lý; `dp` quy đổi theo mật độ (1dp = 1px ở mdpi, 3px ở xxhdpi) nên hiển thị gần như nhau mọi máy",
        "`sp` giống `dp` nhưng co giãn theo cỡ chữ người dùng chọn, dùng cho text để tôn trọng accessibility",
        "Bẫy: View chứa text đặt chiều cao cố định bằng `dp` thì text bị cắt khi tăng cỡ chữ, nên dùng `wrap_content`/`minHeight`",
      ],
    },
  ],
  junior: [
    {
      id: "and-jun-q10",
      keys: [
        "ViewModel chỉ sống trong bộ nhớ: sau process death Activity khôi phục đúng màn nhưng ViewModel mới, trống trơn",
        "`onSaveInstanceState` lưu vào `Bundle` được giữ qua process death; `SavedStateHandle` đưa cơ chế đó vào ViewModel",
        "Chỉ lưu dữ liệu nhỏ (id, từ khoá, form); dữ liệu lớn để DB, Bundle lớn gây `TransactionTooLargeException`",
        "Giả lập bằng `adb shell am kill <package>` khi app ở background",
      ],
    },
    {
      id: "and-jun-q17",
      keys: [
        "Cả hai giữ giá trị hiện tại; `LiveData` lifecycle-aware (chỉ phát khi `STARTED`/`RESUMED`), `StateFlow` thì không",
        "`StateFlow` bắt buộc có giá trị đầu, bỏ qua giá trị trùng, Kotlin thuần nên test không cần Android",
        "Collect `StateFlow` phải bọc `repeatOnLifecycle(STARTED)` hoặc `collectAsStateWithLifecycle()`, kẻo chạy cả khi ở background",
      ],
    },
    {
      id: "and-jun-q16",
      keys: [
        "`viewModelScope` huỷ khi ViewModel bị clear (đóng màn thật, không phải xoay máy), hợp để gọi API",
        "`lifecycleScope` huỷ khi `DESTROYED` nên request bị gọi lại mỗi lần xoay; hợp việc thuần UI như collect state",
        "`GlobalScope` không gắn vòng đời: chạy tiếp sau khi đóng màn, giữ ViewModel/View gây leak",
        "Việc phải chạy tiếp khi rời màn (upload, sync) giao cho WorkManager hoặc scope tầng application",
      ],
    },
    {
      id: "and-jun-q14",
      keys: [
        "Dùng `async`: trả `Deferred<T>`, lấy kết quả bằng `await()`; `launch` trả `Job` cho việc không cần kết quả",
        "Tạo cả hai `async` trước rồi mới `await`; viết `async { }.await()` liền nhau vẫn là tuần tự",
        "Bọc trong `coroutineScope` để một request lỗi thì request kia bị huỷ và exception ném ra đúng chỗ gọi",
        "`async` không có nghĩa là chạy background, chuyển thread là việc của `withContext`",
      ],
    },
    {
      id: "and-jun-q01",
      keys: [
        "Chọn theo hai câu hỏi: tham chiếu object bằng `this` hay `it`, và block trả về object hay kết quả lambda",
        "`apply` (`this`, trả object) để cấu hình; `also` (`it`, trả object) cho việc phụ như log, validate",
        "`let` (`it`, trả kết quả) hay đi với `?.`; `run` (`this`, trả kết quả) khi vừa dùng member vừa tính giá trị",
        "Bẫy: lồng nhiều scope function làm `this`/`it` bị che, quá hai tầng thì tách biến",
      ],
    },
    {
      id: "and-jun-q15",
      keys: [
        "Không: `suspend` chỉ là tạm dừng không chặn thread, code vẫn chạy trên dispatcher của coroutine gọi nó",
        "Hàm suspend phải main-safe: lớp làm việc blocking (repository, data source) tự `withContext`",
        "`Dispatchers.IO` cho chờ I/O (file, DB), `Dispatchers.Default` cho tính toán nặng (sort list lớn, xử lý ảnh)",
        "Retrofit `suspend` và DAO `suspend` của Room đã main-safe sẵn, không cần bọc thêm",
      ],
    },
    {
      id: "and-jun-q02",
      keys: [
        "`lateinit` cho `var` non-null, không primitive, gán sau khi tạo object (binding trong `onCreate`, field inject)",
        "Đọc trước khi gán ném `UninitializedPropertyAccessException`; kiểm tra bằng `::binding.isInitialized`",
        "`by lazy` cho `val`: khởi tạo ở lần đọc đầu rồi cache, mặc định thread-safe (`SYNCHRONIZED`)",
        "Bẫy: `lazy` tham chiếu view trong Fragment giữ view cũ sau khi view được tạo lại",
      ],
    },
    {
      id: "and-jun-q03",
      keys: [
        "Mỗi hằng `enum` là một instance cố định, không gắn được dữ liệu riêng cho từng lần dùng",
        "`sealed` giới hạn tập kiểu con lúc compile, mỗi kiểu con là class thường: `data class` mang field riêng, `data object`",
        "`when` trên sealed phủ hết nhánh không cần `else`, thêm kiểu mới thì chỗ chưa xử lý báo lỗi compile",
        "`enum` vẫn hợp cho tập giá trị cố định không mang dữ liệu, như `SortOrder.ASC`/`DESC`",
      ],
    },
    {
      id: "and-jun-q31",
      keys: [
        "DI: nhận dependency từ ngoài qua constructor thay vì tự tạo, nên test truyền fake được",
        "Tối thiểu: `@HiltAndroidApp` trên `Application`, `@AndroidEntryPoint` cho Activity/Fragment, `@HiltViewModel` + `@Inject constructor`",
        "Quên `@HiltViewModel` thì crash; Fragment có annotation mà Activity thiếu cũng crash",
        "Thiếu `@Binds`/`@Provides` cho interface là lỗi build (Hilt sinh code lúc compile)",
      ],
    },
    {
      id: "and-jun-q19",
      keys: [
        "Ba thành phần: `@Entity` (bảng), `@Dao` (`@Query`, `@Insert`…), class abstract kế thừa `RoomDatabase` gắn `@Database`",
        "Room kiểm tra SQL lúc compile; database nên là một instance dùng chung vì khởi tạo tốn kém",
        "Query đồng bộ trên main ném `IllegalStateException` vì I/O đĩa có thể gây ANR; dùng DAO `suspend` hoặc trả `Flow`",
        "`allowMainThreadQueries()` chỉ dùng trong test",
      ],
    },
    {
      id: "and-jun-q18",
      keys: [
        "Hàm trả thẳng body thì status ngoài 2xx ném `HttpException`, mất mạng/timeout ném `IOException`",
        "Khai báo `Response<User>` thì không ném lỗi HTTP, tự kiểm tra `isSuccessful` và đọc `errorBody()`",
        "Bắt lỗi ở repository, map sang kiểu lỗi của app (sealed class hoặc `Result`) để ViewModel không phụ thuộc Retrofit",
        "Timeout, header, log đặt ở `OkHttpClient` qua interceptor; dùng chung một instance",
      ],
    },
    {
      id: "and-jun-q44",
      keys: [
        "Repository che nguồn dữ liệu khỏi ViewModel; SSOT là mỗi loại dữ liệu chỉ có một bản chuẩn, thường là Room",
        "Mạng chỉ ghi vào Room, UI quan sát Room qua `Flow`: offline vẫn có dữ liệu, sống qua xoay máy và process death",
        "Mọi màn cùng quan sát một bảng nên thích ở màn chi tiết thì danh sách tự cập nhật",
        "`refresh()` gọi API rồi `upsert` vào Room; lỗi mạng chỉ báo Snackbar, không xoá danh sách đang hiện",
      ],
    },
    {
      id: "and-jun-q27",
      keys: [
        "Fragment có hai vòng đời: nằm trong back stack thì Fragment vẫn sống nhưng view đã bị huỷ ở `onDestroyView`",
        "`binding` còn trỏ view cũ thì cả cây view và Context Activity không được GC, nên gán `_binding = null` trong `onDestroyView`",
        "Observe bằng `viewLifecycleOwner`: dùng `this` thì observer không bị gỡ, mỗi lần tạo lại view thêm observer, UI cập nhật trùng",
      ],
    },
    {
      id: "and-jun-q21",
      keys: [
        "`notifyDataSetChanged()` bind lại mọi item, mất animation; `ListAdapter` diff trên background thread, chỉ notify item đổi",
        "`areItemsTheSame` hỏi có cùng item không (so id); `areContentsTheSame` hỏi nội dung có đổi không (`==` data class)",
        "Bẫy: sửa trực tiếp list đã submit rồi `submitList` lại, phải submit list mới với item tạo bằng `copy`",
      ],
    },
    {
      id: "and-jun-q22",
      keys: [
        "State hoisting là đưa state ra ngoài, thay bằng giá trị (`query`) và callback (`onQueryChange`), composable thành stateless",
        "`SearchBar` tự giữ state thì cha không đọc được text để tìm, không xoá được từ ngoài, preview/test phải giả lập gõ",
        "Đẩy state lên tổ tiên chung thấp nhất cần đọc/ghi nó; luồng một chiều: state đi xuống, event đi lên",
      ],
    },
    {
      id: "and-jun-q24",
      keys: [
        "ANR là khi main thread bị chặn quá lâu, điển hình không phản hồi input trong khoảng 5 giây",
        "Nguyên nhân: I/O trên main (file, DB, `SharedPreferences.commit()`), `runBlocking`/`Future.get()`, tính toán nặng, chờ lock",
        "Điều tra stack trace main thread trên Android vitals; lúc dev bật `StrictMode` để bắt I/O trên main",
        "Sửa: đưa việc nặng sang `Dispatchers.IO`/`Default`, chỉ về main để cập nhật UI",
      ],
    },
    {
      id: "and-jun-q12",
      keys: [
        "Mặc định `standard` mỗi Intent tạo instance mới; `singleTop` tái dùng instance ở đỉnh stack qua `onNewIntent()`",
        "Activity nằm sâu trong stack thì kết hợp `FLAG_ACTIVITY_CLEAR_TOP` với `FLAG_ACTIVITY_SINGLE_TOP`",
        "`singleTask` chỉ có một instance nhưng đổi hành vi back stack, cần cân nhắc",
        "Bẫy: trong `onNewIntent()` quên `setIntent(intent)` và đọc dữ liệu mới nên vẫn hiện chat cũ",
      ],
    },
    {
      id: "and-jun-q05",
      keys: [
        "`hashCode()` của key chọn bucket, rồi `equals()` so với các key trong bucket đó",
        "Collision nối thành danh sách, từ Java 8 bucket quá dài chuyển thành cây",
        "Sửa field tham gia `hashCode` sau khi `put` thì `get` tìm sai bucket, trả `null` dù entry còn trong map",
        "Key nên immutable (`String`, data class chỉ có `val`); `HashMap` không thread-safe",
      ],
    },
  ],
  middle: [
    {
      id: "and-mid-q03",
      keys: [
        "Sự kiện một lần hợp với `Channel(Channel.BUFFERED)` + `receiveAsFlow()`: giữ tới khi có người nhận, mỗi sự kiện một collector",
        "`StateFlow` phát lại giá trị cuối nên xoay máy là Snackbar hiện hai lần",
        "`MutableSharedFlow()` mặc định `replay = 0`: emit lúc không có collector thì mất sự kiện",
        "Google gợi ý: biến sự kiện thành state (`userMessage` trong `UiState`), UI báo đã xử lý để xoá",
      ],
    },
    {
      id: "and-mid-q01",
      keys: [
        "Structured concurrency: trong `coroutineScope` một con lỗi huỷ cả scope, kéo theo mọi coroutine anh em",
        "Dùng `supervisorScope`: con lỗi không huỷ anh em và không huỷ scope",
        "`async` giữ lỗi trong `Deferred`, ném ở `await()`: bọc từng `await()` bằng `try/catch`, nhớ ném lại `CancellationException`",
        "`supervisorScope` vẫn chờ mọi con và bị huỷ theo cha nên không phá tính structured",
      ],
    },
    {
      id: "and-mid-q11",
      keys: [
        "Nhiều state rời rạc dễ rơi vào tổ hợp vô lý; chưa cần MVI, gom thành một `UiState` bất biến trước",
        "Một `StateFlow<UiState>` cập nhật bằng `_state.update { it.copy(...) }`, UI gửi sự kiện qua hàm ViewModel",
        "MVI: mọi thao tác thành `Intent`/`Action` qua reducer thuần `(State, Action) -> State`, dễ test, log, tái hiện lỗi",
        "Đổi lại nhiều boilerplate; chỉ dùng reducer kiểu MVI cho màn thật sự phức tạp",
      ],
    },
    {
      id: "and-mid-q07",
      keys: [
        "Compose chỉ skip composable khi tham số stable và bằng giá trị cũ",
        "`List`/`Map`, class có `var`, class từ module không chạy Compose compiler đều unstable",
        "Sửa: `ImmutableList`, map sang UI model, `@Immutable`/`@Stable` khi thật sự đảm bảo, hoặc stability configuration file",
        "Kể cả strong skipping, gọi `filter` tạo list mới trong body vẫn recompose; tính sẵn trong ViewModel hoặc `remember`",
      ],
    },
    {
      id: "and-mid-q06",
      keys: [
        "`lifecycleScope` chỉ huỷ ở `onDestroy` nên ở background collector vẫn chạy, upstream `WhileSubscribed` không dừng",
        "`launchWhenStarted` chỉ treo chứ không huỷ, vẫn giữ upstream, và đã deprecated",
        "`repeatOnLifecycle(STARTED)` huỷ block ở `onStop`, chạy lại mỗi lần về foreground",
        "Compose dùng `collectAsStateWithLifecycle()`, còn `collectAsState()` collect cả khi app ở background",
      ],
    },
    {
      id: "and-mid-q13",
      keys: [
        "`@Binds` nối interface với implementation đã có `@Inject constructor` (hàm abstract, ít code sinh ra)",
        "`@Provides` khi phải tự viết code tạo object: class thư viện (Retrofit, OkHttpClient, Room), cần builder",
        "Mặc định không scope (mỗi lần inject tạo mới); chỉ scope khi cần chia sẻ state hoặc object tốn kém",
        "Scope phải khớp component trong `@InstallIn`; lạm dụng scope giữ object quá lâu",
      ],
    },
    {
      id: "and-mid-q09",
      keys: [
        "`LaunchedEffect(userId)`: chạy khi vào composition, huỷ và chạy lại mỗi khi key đổi",
        "Việc do sự kiện kích hoạt (cuộn khi bấm nút) dùng `rememberCoroutineScope()` rồi `launch` trong `onClick`",
        "Listener cần dọn dẹp dùng `DisposableEffect(key)` với `onDispose { }`",
        "Bẫy: `launch` thẳng trong body composable, hoặc `LaunchedEffect(Unit)` khi effect phụ thuộc giá trị có thể đổi",
      ],
    },
    {
      id: "and-mid-q14",
      keys: [
        "Lưu ảnh và trạng thái chờ gửi xuống local, rồi enqueue `OneTimeWorkRequest` với `Constraints` yêu cầu mạng",
        "WorkManager lưu request vào DB riêng nên vẫn chạy sau khi app bị kill hoặc máy khởi động lại",
        "`enqueueUniqueWork` theo id ảnh tránh trùng; `Result.retry()` khi lỗi tạm, `Result.failure()` khi lỗi vĩnh viễn",
        "Chỉ truyền id qua `inputData`; WorkManager đảm bảo sẽ chạy, không đảm bảo đúng giờ",
      ],
    },
    {
      id: "and-mid-q02",
      keys: [
        "Cancellation là cooperative: `cancel()` chỉ chuyển Job sang cancelling, code dừng ở suspension point hoặc khi tự kiểm tra",
        "Nguyên nhân: vòng lặp nặng không có suspension point, gọi blocking như `Thread.sleep`, nuốt `CancellationException`",
        "Sửa: `ensureActive()` trong vòng lặp, luôn ném lại `CancellationException`, dọn dẹp suspend trong `withContext(NonCancellable)`",
      ],
    },
    {
      id: "and-mid-q27",
      keys: [
        "Giữ query trong `MutableStateFlow` rồi `debounce(300)` → `distinctUntilChanged()` → `flatMapLatest { repo.search(it) }`",
        "`flatMapLatest` huỷ flow của query trước nên kết quả cũ không đè kết quả mới",
        "`flatMapMerge` chạy song song, phát theo thứ tự xong; `flatMapConcat` chạy lần lượt, phải chờ hết từ khoá cũ",
        "`catch` ngay trên flow con trong `flatMapLatest`, không thì một lỗi kết thúc cả pipeline",
      ],
    },
    {
      id: "and-mid-q08",
      keys: [
        "`remember` chỉ sống khi còn trong composition, mất khi xoay máy hoặc rời composition",
        "`rememberSaveable` lưu vào Bundle nên sống qua config change và process death, chỉ hợp dữ liệu nhỏ",
        "ViewModel sống qua config change nhưng không qua process death, trừ phần trong `SavedStateHandle`",
        "Thực tế: state UI nhỏ (text đang gõ, tab) dùng `rememberSaveable`; dữ liệu nghiệp vụ, kết quả API để ViewModel",
      ],
    },
    {
      id: "and-mid-q12",
      keys: [
        "Không nên: UseCase chỉ chuyển tiếp một lời gọi repository là boilerplate; domain layer là tuỳ chọn",
        "Repository là SSOT cho một loại dữ liệu: che nguồn (API, Room, cache), trả domain model",
        "UseCase chứa logic nghiệp vụ kết hợp nhiều repository hoặc dùng lại ở nhiều ViewModel",
        "Quan trọng hơn là dependency rule: domain không phụ thuộc Android hay data, data implement interface của domain",
      ],
    },
    {
      id: "and-mid-q18",
      keys: [
        "`Interceptor` gắn `Authorization`; `Authenticator` chạy khi gặp 401, trả request mới hoặc `null`",
        "Refresh trong `synchronized`, so token của request với token hiện tại: đã khác thì chỉ retry với token mới",
        "Chặn lặp vô hạn bằng `response.priorResponse`; refresh thất bại trả `null` để về màn đăng nhập",
        "`authenticate()` chạy blocking: refresh đồng bộ, qua client không gắn chính Authenticator đó",
      ],
    },
    {
      id: "and-mid-q19",
      keys: [
        "Unit test JVM không có main looper nên `viewModelScope` chạy sai; cần `Dispatchers.setMain`/`resetMain`, gói thành JUnit rule",
        "`Dispatchers.IO` cứng làm test chạy thread thật, thứ tự không kiểm soát; inject `CoroutineDispatcher` qua constructor",
        "Bọc trong `runTest` (thời gian ảo); `StandardTestDispatcher` cần `advanceUntilIdle()`, `UnconfinedTestDispatcher` chạy ngay",
      ],
    },
    {
      id: "and-mid-q17",
      keys: [
        "Tăng version mà thiếu migration từ version cũ trên máy user thì Room ném `IllegalStateException` khi mở DB",
        "Viết `Migration(1, 2)` với `ALTER TABLE`, hoặc `@AutoMigration` cho thay đổi đơn giản (cần `exportSchema`)",
        "`fallbackToDestructiveMigration()` xoá sạch DB, chỉ chấp nhận khi dữ liệu là cache tải lại được",
        "Test bằng `MigrationTestHelper` để chắc đi được từ mọi version user có thể còn giữ",
      ],
    },
    {
      id: "and-mid-q22",
      keys: [
        "`List<out E>` covariant vì chỉ trả `E` ra, nên coi `List<Cat>` là `List<Animal>` là an toàn",
        "`MutableList<E>` invariant vì vừa đọc vừa ghi: nếu cho phép thì `add(Dog())` vào list mèo được",
        "`out` cho producer (chỉ đọc), `in` cho consumer (chỉ ghi), tương ứng PECS `? extends`/`? super` của Java",
        "Khai báo ở declaration site (`interface Source<out T>`) hoặc use-site (`MutableList<out Animal>`)",
      ],
    },
    {
      id: "and-mid-q23",
      keys: [
        "Không đúng: `volatile` chỉ đảm bảo visibility, còn `active++` gồm đọc, cộng, ghi nên có thể mất lần tăng",
        "`synchronized` đảm bảo cả mutual exclusion lẫn visibility, dùng khi bảo vệ nhiều biến hoặc check-then-act",
        "`AtomicInteger.incrementAndGet()` dùng CAS, không cần khoá, hợp nhất cho bộ đếm đơn lẻ",
        "`volatile` chỉ đủ khi một thread ghi, các thread khác chỉ đọc (cờ `running`)",
      ],
    },
    {
      id: "and-mid-q41",
      keys: [
        "Ưu tiên đúng đắn trước (logic, edge case, lifecycle, bảo mật), rồi kiến trúc, test, cuối cùng mới tới style",
        "PR quá lớn thì yêu cầu tách hoặc review theo commit; thứ máy bắt được (ktlint, detekt, lint) giao cho CI",
        "Phân biệt bắt buộc sửa với gợi ý (`nit:`), hỏi thay vì phán, nêu lý do và khen điều làm tốt",
        "Không viết lại hộ, đề nghị pair khi cần; mỗi lượt chọn 2–3 điểm quan trọng nhất",
      ],
    },
  ],
  senior: [
    {
      id: "and-sen-q03",
      keys: [
        "Activity đã `onDestroy` nhưng còn reachable từ GC root: singleton giữ listener, lambda capture Activity",
        "Sửa: unregister đối xứng với register (`onStart`/`onStop`), singleton chỉ giữ `applicationContext`",
        "Nguồn khác: `Handler.postDelayed`, binding Fragment sau `onDestroyView`, ViewModel giữ View/Context",
        "LeakCanary (`debugImplementation`) chỉ ra chuỗi tham chiếu ngắn nhất tới GC root",
      ],
    },
    {
      id: "and-sen-q01",
      keys: [
        "Đo trước: Macrobenchmark `StartupTimingMetric` trên máy thật, bản release, gọi `reportFullyDrawn()` để có cả TTFD",
        "Perfetto/System Trace xem main thread bận gì; SDK chưa cần cho frame đầu thì init lazy hoặc dời sau first frame",
        "Gom `ContentProvider` auto-init bằng App Startup, đưa I/O khỏi main thread",
        "Baseline Profile để ART AOT-compile sẵn đường startup; benchmark trong CI bắt regression",
      ],
    },
    {
      id: "and-sen-q12",
      keys: [
        "`:app` phụ thuộc mọi feature; feature chỉ phụ thuộc `:core:*`, không phụ thuộc feature khác; `:core` không biết feature",
        "Nhờ vậy feature build song song, sửa A không recompile B, không có vòng phụ thuộc",
        "Điều hướng chéo: A expose callback như `onOpenProfile`, `:app` nối callback tới route của B",
        "Cần chia sẻ contract thì tách `:feature:b:api`/`:feature:b:impl`, nối qua DI",
      ],
    },
    {
      id: "and-sen-q13",
      keys: [
        "Sau process death, back stack và `Bundle` đã lưu được khôi phục; singleton, cache, static, ViewModel cũ đều mất",
        "Tái hiện: đưa app xuống background rồi `adb shell am kill <package>`",
        "State UI tối thiểu (id, query, tab, form) lưu bằng `SavedStateHandle`/`rememberSaveable`; dữ liệu lớn để DB",
        "Không giả định singleton đã được màn trước khởi tạo; Bundle lớn gây `TransactionTooLargeException`",
      ],
    },
    {
      id: "and-sen-q02",
      keys: [
        "Tái hiện trên máy yếu với bản release; bản debug (nhất là Compose) chậm hơn nhiều nên số đo vô nghĩa",
        "Định lượng bằng Macrobenchmark `FrameTimingMetric`; production gắn JankStats kèm state để biết jank ở đâu",
        "Perfetto/System Trace: frame trễ deadline, main thread hay RenderThread bận",
        "Thủ phạm hay gặp: bind nặng, layout lồng sâu, decode ảnh trên main, cấp phát nhiều gây GC; sửa xong đo lại",
      ],
    },
    {
      id: "and-sen-q07",
      keys: [
        "Mỗi thread tối đa một `Looper`: `loop()` lấy `Message` từ `MessageQueue` giao cho `Handler` xử lý",
        "Lifecycle, input, frame của `Choreographer` đều là message trên cùng queue: message chạy lâu gây jank hoặc ANR",
        "Leak: chuỗi queue → message → Runnable → Activity tồn tại tới khi message chạy",
        "Sửa: `removeCallbacksAndMessages(null)` khi màn dừng, hoặc `lifecycleScope` + `delay`",
      ],
    },
    {
      id: "and-sen-q21",
      keys: [
        "Room là single source of truth: UI chỉ observe Flow từ DB, WebSocket, push, API sync đều ghi vào DB",
        "Foreground dùng WebSocket; background dựa vào FCM high-priority, không cố giữ socket vì Doze",
        "Gửi: bản ghi `PENDING` có `clientId`, WorkManager gửi khi có mạng, server idempotent theo `clientId` trả `serverSeq`",
        "Thứ tự theo sequence server cấp; reconnect lấy delta từ `serverSeq` lớn nhất",
      ],
    },
    {
      id: "and-sen-q09",
      keys: [
        "`implementation` chỉ vào compile classpath của chính module; `api` lộ dependency ra mọi module phía trên",
        "ABI của dependency `api` đổi thì mọi module tiêu thụ phải recompile; `implementation` cho compile avoidance",
        "`api` để feature dùng thẳng class Retrofit/Room đi qua `:core`, rò rỉ chi tiết implementation",
        "Chỉ dùng `api` khi kiểu của dependency nằm trong public API của module",
      ],
    },
    {
      id: "and-sen-q24",
      keys: [
        "Tách tranh luận kiến trúc khỏi PR: PR đánh giá theo chuẩn hiện hành, đúng chuẩn thì merge",
        "Mời hai người viết ADR ngắn: vấn đề, phương án, trade-off, chi phí chuyển đổi, ví dụ trong codebase",
        "Chưa ngã ngũ thì thử có time-box trên một feature; người quyết rõ ràng, disagree and commit",
        "Nói chuyện riêng với từng người; review góp ý vào code không vào người, phân biệt blocking với nit",
      ],
    },
    {
      id: "and-sen-q05",
      keys: [
        "Từ Android 7 ART chạy lai: mới cài dùng interpreter + JIT, ghi method nóng vào profile, máy rảnh, sạc thì AOT-compile",
        "Vài lần mở đầu sau cài/update chưa có code AOT nên chậm, dễ jank",
        "Baseline Profile là danh sách class/method quan trọng ship trong APK/AAB, cài qua Play thì ART AOT-compile ngay",
        "Cloud Profile chỉ có sau khi bản phát hành đủ người dùng, Baseline Profile phủ ngay từ ngày đầu",
      ],
    },
    {
      id: "and-sen-q10",
      keys: [
        "Đo trước bằng Build Scan (`--scan`)/Build Analyzer: chậm ở configuration hay execution, task nào không cacheable",
        "Bật configuration cache và build cache (CI đẩy remote cache, máy dev kéo về); chuyển kapt sang KSP",
        "Cấu hình chung vào convention plugin (`build-logic`) thay `subprojects {}`, dùng version catalog",
        "Module nhỏ, đồ thị nông, dùng `implementation`; CI chỉ build/test module bị ảnh hưởng",
      ],
    },
    {
      id: "and-sen-q16",
      keys: [
        "`EncryptedSharedPreferences` đã deprecated; tự mã hoá AES-GCM bằng key trong Android Keystore, lưu IV + ciphertext",
        "Keystore chặn copy key ra khỏi máy nhưng không chặn kẻ đã root gọi key qua chính process của app",
        "Access token ngắn hạn giữ trong memory, refresh token lưu bền và backend rotate; không log token, loại khỏi backup",
        "Xử lý `KeyPermanentlyInvalidatedException`: xoá key và cho đăng nhập lại",
      ],
    },
    {
      id: "and-sen-q11",
      keys: [
        "R8 shrink, obfuscate, optimize và chỉ thấy tham chiếu tĩnh; Gson đọc field qua reflection nên đổi tên là không map được",
        "Điều tra: build có `isMinifyEnabled`, retrace bằng `mapping.txt`, xem `usage.txt` biết R8 đã xoá gì",
        "Sửa: keep rule hẹp nhất hoặc `@Keep`; tốt hơn là kotlinx.serialization / Moshi codegen",
        "R8 full mode mặc định từ AGP 8.0 nên rule từng đủ với ProGuard có thể không còn đủ",
      ],
    },
    {
      id: "and-sen-q22",
      keys: [
        "Pipeline: request → memory cache (`LruCache`, key gồm url + size + transformation) → disk cache → network → decode",
        "Quan trọng nhất là downsample theo kích thước view: ảnh 4000×3000 `ARGB_8888` chiếm khoảng 48MB",
        "Decode trên dispatcher giới hạn song song, gộp request trùng key, huỷ khi view recycle",
        "Gắn request với view để không hiện nhầm ảnh khi tái sử dụng; `onTrimMemory` thì thu nhỏ cache",
      ],
    },
    {
      id: "and-sen-q19",
      keys: [
        "Kim tự tháp: đáy là unit test JVM với fake và `runTest`, Room in-memory, MockWebServer",
        "UI phần lớn dùng screenshot test trên JVM (Paparazzi, Roborazzi), Compose UI test cho tương tác quan trọng",
        "E2E trên emulator/thiết bị chỉ cho vài luồng sống còn (đăng nhập, thanh toán), chạy nightly hoặc trước release",
        "Chống flaky: không `Thread.sleep`, tắt animation, cách ly test flaky có owner",
      ],
    },
    {
      id: "and-sen-q29",
      keys: [
        "Tầng data map lỗi kỹ thuật (`IOException`, `HttpException`…) sang `sealed interface AppError`",
        "Lỗi dự kiến là giá trị trả về (`Success`/`Failure`); lỗi lập trình cứ ném lên và ghi lại, không nuốt",
        "Dùng sealed type riêng thay `kotlin.Result` vì lỗi trong đó chỉ là `Throwable`; nhớ ném lại `CancellationException`",
        "ViewModel map `AppError` sang thông báo kèm hành động (thử lại, đăng nhập lại)",
      ],
    },
    {
      id: "and-sen-q26",
      keys: [
        "Coroutine có thể resume ở thread khác sau suspend, nên đọc-sửa-ghi không đồng bộ vẫn race",
        "`Mutex.withLock { }` cho critical section có suspend; hoặc confinement qua `Dispatchers.IO.limitedParallelism(1)`",
        "State nhỏ dùng `MutableStateFlow.update { }` (CAS, lambda phải thuần) hoặc atomics",
        "Bẫy `Mutex`: không reentrant nên `withLock` lồng là deadlock, giữ lock qua gọi mạng dài chặn coroutine khác",
      ],
    },
    {
      id: "and-sen-q31",
      keys: [
        "Sync định kỳ: WorkManager `PeriodicWorkRequest` (tối thiểu 15 phút, constraint mạng), chấp nhận bị Doze dời lịch",
        "Nhắc đúng giờ: `setExactAndAllowWhileIdle` cần `SCHEDULE_EXACT_ALARM`, Android 14 từ chối mặc định",
        "Tải do user bấm (Android 14+): user-initiated data transfer job, vì foreground service bị siết",
        "Mọi worker phải idempotent và resume được vì hệ thống có thể dừng bất cứ lúc nào",
      ],
    },
  ],
};
