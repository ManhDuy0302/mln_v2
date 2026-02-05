// ==========================================
// 1. CONFIGURATION
// ==========================================
const CONFIG = {
    particleCount: 1000,
    nodeParticleCount: 25,  // Giảm từ 50 → 25 (giảm thêm 50% tính toán)
    timelineLength: 300,
    branchSpacing: 40,
    nodeRadius: 50,
    zoomMin: 0.3,
    zoomMax: 3.0,

    // === PHYSICS ENGINE ===
    ZOOM_SMOOTHING: 0.1,      // Độ mượt phóng to (0.05-0.2)
    PAN_SMOOTHING: 0.12,      // Độ mượt kéo (0.08-0.15)
    SCROLL_FRICTION: 0.96,    // Ma sát cuộn (0.9-0.98)
    SCROLL_DEADZONE: 0.0015,  // Vùng chết lọc nhiễu
    CURSOR_SMOOTHING: 0.15,   // LERP cho cursor (lọc rung)

    // === GESTURE COOLDOWNS ===
    SWIPE_COOLDOWN: 800,      // ms giữa các lần vuốt
    BACK_COOLDOWN: 1000,      // ms giữa các lần back
    SWIPE_THRESHOLD: 0.08,    // Ngưỡng vuốt (normalized)

    // === ZOOM SENSITIVITY ===
    ZOOM_IN_SPEED: 0.02,      // Tốc độ phóng to (thumb/pinch)
    ZOOM_OUT_SPEED: 0.015,    // Tốc độ thu nhỏ (fist)

    // === CAMERA ZONE MAPPING ===
    // Dùng vùng giữa camera để map ra toàn màn hình
    // Giúp tay không cần đưa sát mép camera mà vẫn điều khiển được mép màn hình
    // 0.15 = 15% margin → Vùng camera từ 15%-85% sẽ map ra 0%-100% màn hình
    // Tăng giá trị = vùng nhỏ hơn, di chuyển ít hơn = nhạy hơn
    // Giảm giá trị = vùng lớn hơn, cần di chuyển nhiều hơn
    CAMERA_MARGIN: 0.33
};

// Prevent init3D from running multiple times
let isInit3DCompleted = false;

// ==========================================
// DOM ELEMENT CACHE (Performance optimization)
// ==========================================
const DOM = {
    canvasContainer: null,
    status: null,
    nodeCardsContainer: null,
    gesturePanel: null,
    header: null,
    globalBackBtn: null,
    welcomeOverlay: null,
    cameraPreview: null,
    title: null,
    conclusionOverlay: null
};

function cacheDOMElements() {
    DOM.canvasContainer = document.getElementById('canvas-container');
    DOM.status = document.getElementById('status');
    DOM.nodeCardsContainer = document.getElementById('node-cards-container');
    DOM.gesturePanel = document.getElementById('gesture-panel');
    DOM.header = document.getElementById('header');
    DOM.globalBackBtn = document.getElementById('global-back-btn');
    DOM.welcomeOverlay = document.getElementById('welcome-overlay');
    DOM.cameraPreview = document.getElementById('camera-preview');
    DOM.title = document.getElementById('title');
    DOM.conclusionOverlay = document.getElementById('conclusion-overlay');
}

// sửa node ở đây
// ==========================================
// CẤU TRÚC MỚI:
// - Mỗi CARD (thẻ) có một mảng timelineNodes riêng
// - Mỗi node con có: year, title (label), position, offsetY, image
// - position xen kẽ: above → below → above...
// - Label có khung với nền mờ ở phía ĐỐI NGHỊCH với node
// ==========================================
const timelineData = {
    // 6 CARDS chính (hiển thị trong carousel)
    cards: [
        {
            id: 1,
            title: "Trước 1840s – 1890s",
            desc: "Sự ra đời và hoàn thiện của chủ nghĩa Marx",
            cardImage: "image/cover/card_cover/thẻ 1.jpg",
            color: 0xFF6B6B,
            // === TÙY CHỈNH ĐỘ CONG SÓNG CHO TIMELINE NÀY ===
            waveAmplitude: 30,  // Độ cao sóng (px). null = tự động, số lớn = cong hơn
            // === KẾT LUẬN CHO GIAI ĐOẠN NÀY ===
            conclusion: `Giai đoạn từ trước 1840s đến cuối thế kỷ XIX đánh dấu quá trình hình thành, ra đời và hoàn thiện của chủ nghĩa Marx như một học thuyết khoa học và cách mạng. Chủ nghĩa Marx xuất hiện không phải ngẫu nhiên, mà là kết quả tất yếu của những biến đổi sâu sắc do Cách mạng Công nghiệp tạo ra, sự phân hóa giai cấp trong xã hội tư bản và nhu cầu lý luận của phong trào công nhân đang phát triển.

Thông qua sự kết hợp giữa tư duy lý luận của Karl Marx và trải nghiệm thực tiễn công nghiệp của Friedrich Engels, chủ nghĩa Marx đã kế thừa có phê phán các nguồn tư tưởng lớn của nhân loại để hình thành những nguyên lý nền tảng như chủ nghĩa duy vật lịch sử, học thuyết đấu tranh giai cấp và học thuyết giá trị thặng dư. 

Đến cuối thế kỷ XIX, cùng với sự kiểm nghiệm của thực tiễn lịch sử và sự lan tỏa trong phong trào công nhân quốc tế, chủ nghĩa Marx đã vượt ra khỏi phạm vi học thuật để trở thành nền tảng tư tưởng có ảnh hưởng sâu sắc, tạo tiền đề trực tiếp cho sự phát triển của phong trào xã hội chủ nghĩa và cách mạng vô sản trong thế kỷ XX.
            `,
            // CÁC NODE CON của card này (hiển thị khi click vào card)
            timelineNodes: [
                {
                    id: "1-1",
                    year: "Trước 1840s",
                    title: "Bối cảnh bấy giờ",
                    position: "above",
                    // === TÙY CHỈNH RIÊNG CHO NODE NÀY ===
                    offsetY: 40,           // Khoảng cách từ line (pixel)
                    nodeRadius: 25,      // null = dùng mặc định, hoặc số (vd: 10)
                    labelScale: { x: 80, y: 18 },      // null = mặc định, hoặc {x: 60, y: 13}
                    nodeColor: null,       // null = dùng màu card, hoặc hex (vd: 0xFF0000)
                    image: "image/cover/node_cover/card_1_cover/Node1.jpg",

                    // === CHẾ ĐỘ HIỂN THỊ NỘI DUNG (Cấu trúc mln_v1) ===
                    // Có 2 cách để thêm nội dung chi tiết cho một node:

                    sections: [
                        {
                            title: "1. Bối cảnh xã hội – tiền đề lịch sử của tư tưởng Marx",
                            image: null,
                            content: `Từ cuối thế kỷ XVIII đến nửa đầu thế kỷ XIX, Cách mạng Công nghiệp bùng nổ mạnh mẽ tại châu Âu, trước hết ở Anh, sau đó lan rộng sang Pháp và Đức. Việc ứng dụng máy móc, kỹ thuật cơ khí và sự ra đời của các nhà máy công nghiệp đã làm thay đổi tận gốc phương thức sản xuất của xã hội.

Năng suất lao động tăng nhanh, của cải xã hội được tạo ra với quy mô lớn, song sự phát triển đó không mang lại lợi ích đồng đều cho mọi tầng lớp.
Trái lại, xã hội tư bản chủ nghĩa ngày càng bị phân hóa sâu sắc thành hai giai cấp cơ bản:
- **Giai cấp tư sản**: Những người sở hữu tư liệu sản xuất, nắm quyền chi phối kinh tế và từng bước giữ vị trí thống trị trong đời sống xã hội.
- **Giai cấp công nhân (vô sản)**: Những người không có tư liệu sản xuất, buộc phải bán sức lao động để sinh sống và chịu sự bóc lột ngày càng nặng nề.

Công nhân phải làm việc với cường độ cao, thời gian lao động kéo dài, tiền lương thấp, điều kiện làm việc khắc nghiệt. Do đó, mâu thuẫn giữa tư bản và lao động trở thành mâu thuẫn trung tâm, mang tính đối kháng của xã hội tư bản chủ nghĩa.

Trước tình cảnh đó, phong trào đấu tranh của giai cấp công nhân nổ ra ngày càng mạnh mẽ dưới nhiều hình thức như bãi công, phá hoại máy móc và thành lập các tổ chức công nhân sơ khai. Tuy nhiên, các phong trào này chủ yếu mang tính tự phát, thiếu một học thuyết khoa học làm cơ sở lý luận và phương hướng hành động, nên thường bị đàn áp hoặc nhanh chóng tan rã.`
                        },
                        {
                            title: "2. Karl Marx – nền tảng học thuật và tư duy phê phán",
                            image: "image/card_1/Karl_Marx.jpg",
                            content: `**Karl Marx** sinh năm 1818 tại thành phố Trier (Đức), trong một gia đình luật sư gốc Do Thái trung lưu. Cha ông là người chịu ảnh hưởng sâu sắc của triết học Khai sáng, đề cao lý trí, khoa học, tự do cá nhân và kiên quyết phê phán mê tín tôn giáo cũng như trật tự phong kiến lỗi thời.

Ngay từ nhỏ, Marx đã bộc lộ trí tuệ vượt trội, sớm đắm mình trong sách vở và hình thành tư duy phản biện sắc bén đối với xã hội đương thời. Ông được đào tạo bài bản về triết học, luật học và lịch sử, có khả năng tiếp cận, phân tích và phê phán các hệ thống tư tưởng lớn của nhân loại.

Xuất phát từ môi trường học thuật, Marx đặc biệt nổi bật ở năng lực khái quát lý luận, khả năng phát hiện những quy luật vận động chung ẩn sau các hiện tượng xã hội phức tạp. Tuy nhiên, Marx không dừng lại ở việc giải thích thế giới bằng tư duy triết học thuần túy, mà từng bước chuyển sang nhu cầu cải biến hiện thực xã hội.`
                        },
                        {
                            title: "3. Friedrich Engels – trải nghiệm công nghiệp và giai cấp công nhân",
                            image: "image/card_1/Engels.jpg",
                            content: `**Friedrich Engels** sinh năm 1820 tại Barmen, trong một gia đình chủ xưởng dệt giàu có. Khác với Marx, Engels trưởng thành ngay trong trung tâm của nền công nghiệp tư bản đang phát triển mạnh mẽ.

Trong quá trình làm việc tại các nhà máy của gia đình, Engels tận mắt chứng kiến cảnh lao động khắc nghiệt của công nhân: thời gian làm việc kéo dài, tiền lương rẻ mạt, đời sống bấp bênh và không có bất kỳ sự bảo đảm xã hội nào. Những trải nghiệm thực tiễn đó đã hình thành ở Engels sự đồng cảm sâu sắc với giai cấp công nhân và thái độ phê phán gay gắt đối với chủ nghĩa tư bản.

Nhờ sống và quan sát trực tiếp đời sống công nghiệp, Engels có hiểu biết sâu sắc về cơ chế vận hành của nền sản xuất tư bản chủ nghĩa cũng như điều kiện sống thực tế của giai cấp công nhân – điều mà nhiều trí thức đương thời không có được.`
                        },
                        {
                            title: "4. Những nguồn tư tưởng hình thành chủ nghĩa Marx",
                            image: null,
                            content: `
**Triết học cổ điển Đức**
                            
Marx tiếp thu phép biện chứng của Hegel, coi thế giới là một quá trình vận động và phát triển thông qua mâu thuẫn. Tuy nhiên, ông phê phán tính duy tâm của Hegel và đặt phép biện chứng đó trên lập trường duy vật.

Marx cũng kế thừa chủ nghĩa duy vật của Feuerbach, nhưng vượt qua hạn chế máy móc và phi lịch sử của nó bằng cách đưa thực tiễn và lịch sử – xã hội vào trung tâm phân tích.

**Kinh tế chính trị học cổ điển Anh**

Từ Adam Smith và David Ricardo, Marx tiếp thu học thuyết giá trị lao động. Trên cơ sở đó, ông phát triển thành học thuyết giá trị thặng dư, qua đó vạch rõ bản chất bóc lột của chủ nghĩa tư bản.

Học thuyết giá trị thặng dư trở thành hạt nhân kinh tế của chủ nghĩa Marx.

**Chủ nghĩa xã hội không tưởng Pháp**

Các nhà tư tưởng như Saint-Simon, Fourier và Owen đã phê phán sâu sắc sự bất công của xã hội tư bản và mơ ước về một xã hội bình đẳng. Tuy nhiên, họ chưa chỉ ra được con đường cách mạng và lực lượng xã hội có khả năng hiện thực hóa lý tưởng đó.

Marx kế thừa tinh thần nhân đạo và phê phán của họ, đồng thời vượt qua tính không tưởng bằng việc xây dựng con đường cách mạng khoa học.`
                        },
                        {
                            title: "5. Kết Luận",
                            image: null,
                            content: `Từ bối cảnh lịch sử – xã hội của Cách mạng Công nghiệp, từ những trải nghiệm cá nhân và sự kết hợp đặc biệt giữa Karl Marx và Friedrich Engels, cùng với việc kế thừa có phê phán tinh hoa tư tưởng của nhân loại, tư tưởng Marx đã từng bước hình thành một cách tất yếu.

Marx đi đến kết luận mang tính bước ngoặt: bình đẳng xã hội không thể đạt được bằng lòng nhân đạo hay cải lương, mà chỉ có thể thông qua việc cải biến tận gốc quan hệ sản xuất xã hội.

Chính kết luận đó đã đặt nền móng trực tiếp cho sự ra đời của chủ nghĩa Marx – một học thuyết khoa học và cách mạng, gắn liền với phong trào đấu tranh của giai cấp công nhân và lịch sử phát triển của xã hội loài người.`
                        }
                    ],

                    // CÁCH 2: Dùng events và subNodes (Dự phòng)
                    // events: [ { date: "...", title: "...", desc: "..." } ],
                    // subNodes: [ { label: "...", desc: "..." } ],

                    // === TÙY CHỈNH QUỸ ĐẠO HẠT (Bán kính bay) ===
                    orbitMin: 10,   // Bay gần nhất = 3 lần bán kính node (Bay xa)
                    orbitMax: 30    // Bay xa nhất = 6 lần bán kính node (Bay rất xa)
                },
                {
                    id: "1-2",
                    year: "1840s – 1850s",
                    title: "Sự ra đời của chủ nghĩa Marx",
                    position: "below",
                    offsetY: 40,
                    nodeRadius: 25,
                    labelScale: null,
                    nodeColor: null,
                    image: "image/cover/node_cover/card_1_cover/node 2.jpg",
                    sections: [
                        {
                            title: "1. Marx và Engels – từ phê phán triết học đến học thuyết cách mạng",
                            image: "image/card_1/Marx_and_Engels.jpg",
                            content: `Trong những năm 1840, **Karl Marx và Friedrich Engels** bắt đầu hợp tác chặt chẽ, đánh dấu bước chuyển căn bản trong tư duy lý luận của hai ông. Từ chỗ phê phán triết học thuần túy, Marx và Engels tiến tới phê phán toàn diện chủ nghĩa tư bản trên cả ba lĩnh vực: triết học, kinh tế chính trị và chính trị – xã hội.

Hai ông khẳng định rằng chủ nghĩa tư bản không phải là trật tự vĩnh cửu của lịch sử, mà chỉ là một giai đoạn lịch sử nhất định, sẽ tất yếu bị thay thế bởi một hình thái xã hội cao hơn. Từ đây, chủ nghĩa Marx bắt đầu hình thành như một học thuyết cách mạng hoàn chỉnh, gắn lý luận với phong trào công nhân hiện thực.`
                        },
                        {
                            title: "2. “Tuyên ngôn của Đảng Cộng sản” (1848) – cương lĩnh khai sinh chủ nghĩa Marx",
                            image: "image/card_1/Tuyên ngôn của Đảng Cộng sản.png",
                            content: `Tháng 2 năm 1848, Marx và Engels công bố **Tuyên ngôn của Đảng Cộng sản**, văn kiện chính trị – lý luận mang tính cương lĩnh đầu tiên của phong trào công nhân quốc tế. Đây được xem là mốc đánh dấu sự ra đời chính thức của chủ nghĩa Marx.

Tác phẩm đã nêu ra những luận điểm nền tảng:

* Lịch sử xã hội loài người là lịch sử đấu tranh giai cấp.  
* Giai cấp công nhân là lực lượng cách mạng triệt để nhất, có sứ mệnh lịch sử lật đổ chủ nghĩa tư bản.  
* Mục tiêu cuối cùng của phong trào cách mạng là xây dựng xã hội cộng sản, nơi không còn áp bức giai cấp và bóc lột con người.`
                        },
                        {
                            title: "3. Phân tích vai trò lịch sử của giai cấp tư sản",
                            image: null,
                            content: `Trong Tuyên ngôn, Marx và Engels không phủ nhận vai trò lịch sử của giai cấp tư sản. Ngược lại, hai ông khẳng định:

**Giai cấp tư sản, trong quá trình thống trị giai cấp chưa đầy một thế kỷ, đã tạo ra những lực lượng sản xuất nhiều hơn và đồ sộ hơn lực lượng sản xuất của tất cả các thế hệ trước kia gộp lại.**

Marx chỉ ra rằng giai cấp tư sản đã:

* Thúc đẩy mạnh mẽ sự phát triển của công nghiệp  
* Đẩy nhanh tiến bộ khoa học – kỹ thuật  
* Làm tăng năng suất lao động ở quy mô chưa từng có trong lịch sử

Đồng thời, giai cấp tư sản cũng xóa bỏ tình trạng phân tán về tư liệu sản xuất, tài sản và dân cư, hình thành các quốc gia – dân tộc hiện đại với nhà nước, pháp luật và lợi ích giai cấp thống nhất.

Tuy nhiên, chính sự phát triển đó lại làm sâu sắc thêm mâu thuẫn giai cấp trong lòng xã hội tư bản chủ nghĩa.`
                        },
                        {
                            title: "4. Luận điểm trung tâm: đấu tranh giai cấp và chủ nghĩa duy vật lịch sử",
                            image: null,
                            content: `Luận điểm nổi tiếng nhất của Tuyên ngôn được Marx và Engels khẳng định:

**Lịch sử tất cả các xã hội tồn tại từ trước đến ngày nay chỉ là lịch sử đấu tranh giai cấp.**

Theo Marx, lịch sử không phải do ý chí thần thánh hay anh hùng cá nhân quyết định, mà do mâu thuẫn lợi ích giữa các giai cấp đối lập. Đấu tranh giai cấp là động lực cơ bản thúc đẩy sự vận động và phát triển của xã hội.

Cuộc đấu tranh đó không kết thúc một cách êm đẹp, mà tất yếu dẫn đến: Cách mạng xã hội, hoặc sự suy thoái toàn diện của xã hội cũ

Luận điểm này trở thành nền tảng của chủ nghĩa duy vật lịch sử, một trong hai trụ cột lý luận của chủ nghĩa Marx.`
                        },
                        {
                            title: "5. Từ lý luận đến thực tiễn cách mạng",
                            image: null,
                            content: `Từ phân tích đấu tranh giai cấp, Marx và Engels đi đến kết luận mang tính cách mạng:

* Marx sử dụng tiền thừa kế để tài trợ cho báo chí cách mạng
* Engels trực tiếp cầm súng chiến đấu trên các chiến lũy tại Đức

Tuy nhiên, các cuộc cách mạng đều thất bại. Marx bị trục xuất khỏi nhiều quốc gia và cuối cùng phải tị nạn sang London năm 1849, sống trong cảnh nghèo túng kéo dài. Từ thất bại này, Marx rút ra bài học quan trọng: nhiệt huyết cách mạng là chưa đủ, mà cần một nền tảng lý luận kinh tế – xã hội thật sự khoa học.

Ông dành phần lớn thời gian nghiên cứu tại Thư viện Bảo tàng Anh, trong khi Engels chấp nhận làm kinh doanh tại Manchester để chu cấp tài chính cho gia đình Marx. Chính giai đoạn này đã đặt nền móng trực tiếp cho việc Marx viết “Tư bản”, tác phẩm kinh tế học vĩ đại của chủ nghĩa Marx sau này.`
                        },
                        {
                            title: "6. Kết luận",
                            image: null,
                            content: `Giai đoạn 1840s–1850s đánh dấu sự ra đời chính thức của chủ nghĩa Marx với tư cách là một học thuyết khoa học và cách mạng. Thông qua sự hợp tác giữa Karl Marx và Friedrich Engels, tư tưởng Marx đã vượt khỏi giới hạn của phê phán triết học thuần túy, hình thành những nguyên lý nền tảng của chủ nghĩa duy vật lịch sử và học thuyết đấu tranh giai cấp.

Việc công bố *Tuyên ngôn của Đảng Cộng sản* năm 1848 đã xác lập rõ vai trò lịch sử của giai cấp công nhân và mục tiêu cải biến xã hội tư bản chủ nghĩa. Tuy nhiên, đây mới là giai đoạn đặt nền móng lý luận, trong đó phê phán kinh tế chính trị tư bản chủ nghĩa vẫn còn ở mức khái quát, chưa được phát triển thành một hệ thống khoa học hoàn chỉnh, điều sẽ được Marx thực hiện sâu sắc hơn trong các giai đoạn tiếp theo.`
                        }
                    ]
                },
                {
                    id: "1-3",
                    year: "1860s – 1890s",
                    title: "Hoàn thiện học thuyết Marx",
                    position: "above",
                    offsetY: 40,
                    nodeRadius: 25,
                    labelScale: null,
                    nodeColor: null,
                    image: "image/cover/node_cover/card_1_cover/2c72a4f99be1774d7f21536c6ac5ce9f.jpg",
                    sections: [
                        {
                            title: "1. Chủ nghĩa Marx bước vào giai đoạn hoàn thiện lý luận",
                            image: null,
                            content: `Bước sang những năm 1860, chủ nghĩa Marx không còn dừng lại ở việc phê phán xã hội tư bản chủ nghĩa một cách khái quát, mà chuyển sang giai đoạn phát triển và hoàn thiện toàn diện về chiều sâu lý luận, đồng thời được kiểm nghiệm ngày càng rõ nét trong thực tiễn lịch sử.

Trong giai đoạn này, Marx tập trung chủ yếu vào nghiên cứu kinh tế chính trị học tư bản chủ nghĩa, nhằm vạch ra những quy luật vận động sâu xa chi phối sự tồn tại và phát triển của phương thức sản xuất tư bản. Đây cũng là thời kỳ chủ nghĩa Marx dần trở thành hệ tư tưởng khoa học hoàn chỉnh của phong trào công nhân quốc tế.`
                        },
                        {
                            title: "2. “Tư bản” (1867) – đỉnh cao phê phán kinh tế chính trị tư bản chủ nghĩa",
                            image: "image/card_1/Tư bản quyển 1.jpg",
                            content: `
Năm 1867, Karl Marx xuất bản “Tư bản” – Quyển I, tác phẩm kinh điển được xem là đỉnh cao của tư tưởng kinh tế Marxist. Trong tác phẩm này, Marx phân tích một cách khoa học và hệ thống bản chất của phương thức sản xuất tư bản chủ nghĩa.

Marx chỉ ra rằng lợi nhuận của nhà tư bản không xuất phát từ trao đổi công bằng, mà từ giá trị thặng dư do công nhân tạo ra trong quá trình lao động nhưng bị nhà tư bản chiếm đoạt. Qua đó, Marx vạch trần cơ chế bóc lột tinh vi, ẩn giấu dưới hình thức quan hệ hàng hóa – tiền tệ tưởng chừng “tự do” và “bình đẳng”.

Học thuyết giá trị thặng dư được khẳng định là hạt nhân kinh tế của chủ nghĩa Marx, cung cấp cơ sở khoa học để giải thích nguồn gốc bất bình đẳng và mâu thuẫn giai cấp trong xã hội tư bản chủ nghĩa.`
                        },
                        {
                            title: "3. Công xã Paris (1871) – kiểm nghiệm thực tiễn của lý luận Marx",
                            image: "image/card_1/Công xã Paris.webp",
                            content: `Năm 1871, sau cuộc khởi nghĩa của công nhân Pháp, Công xã Paris ra đời. Mặc dù chỉ tồn tại trong vòng 72 ngày, Công xã Paris có ý nghĩa lịch sử đặc biệt quan trọng đối với sự phát triển của chủ nghĩa Marx.

Marx đánh giá Công xã Paris là hình thức nhà nước kiểu mới của giai cấp công nhân, trong đó quyền lực không còn nằm trong tay thiểu số thống trị, mà thuộc về nhân dân lao động. Công xã đã thực hiện nhiều biện pháp dân chủ tiến bộ như bầu cử phổ thông, bãi miễn cán bộ, kết hợp quyền lập pháp và hành pháp.

Sự kiện này chứng minh rằng giai cấp công nhân không chỉ có khả năng đấu tranh lật đổ trật tự cũ, mà còn có thể tổ chức và quản lý xã hội, từ đó bổ sung thực tiễn quan trọng cho lý luận cách mạng của Marx.`
                        },
                        {
                            title: "4. Vai trò của Engels sau khi Marx qua đời",
                            image: "image/card_1/Tư bản các quyển còn lại .webp",
                            content: `Sau khi Karl Marx qua đời năm 1883, Friedrich Engels tiếp tục đóng vai trò then chốt trong việc bảo vệ, phát triển và phổ biến chủ nghĩa Marx. Engels đã biên tập và cho xuất bản:

* Quyển II của “Tư bản” (1885)  
* Quyển III của “Tư bản” (1894)

Qua đó, Engels hoàn chỉnh hệ thống lý luận kinh tế Marxist, giúp các tư tưởng của Marx được trình bày đầy đủ, mạch lạc và có sức ảnh hưởng rộng lớn hơn trong phong trào công nhân quốc tế.`
                        },
                        {
                            title: "5. Ảnh hưởng lịch sử của chủ nghĩa Marx cuối thế kỷ XIX",
                            image: null,
                            content: `Trong những thập niên cuối thế kỷ XIX, chủ nghĩa Marx tác động mạnh mẽ đến sự hình thành và phát triển của:

* Các đảng xã hội dân chủ ở châu Âu  
* Các tổ chức công đoàn công nhân  
* Phong trào lao động quốc tế

Chủ nghĩa Marx dần trở thành nền tảng tư tưởng khoa học của phong trào đấu tranh giai cấp công nhân, vượt ra khỏi phạm vi lý luận để trở thành một lực lượng tinh thần có ảnh hưởng sâu sắc đến lịch sử thế giới hiện đại.`
                        },
                        {
                            title: "6. Kết luận",
                            image: null,
                            content: `Trong giai đoạn 1860s–1890s, chủ nghĩa Marx được hoàn thiện toàn diện cả về lý luận lẫn thực tiễn. Với sự ra đời của *“Tư bản”*, đặc biệt là Quyển I năm 1867, Marx đã vạch rõ bản chất bóc lột của phương thức sản xuất tư bản chủ nghĩa thông qua học thuyết giá trị thặng dư, đưa phê phán chủ nghĩa tư bản lên trình độ khoa học sâu sắc.

Thực tiễn Công xã Paris năm 1871 đã cung cấp bằng chứng lịch sử quan trọng, chứng minh khả năng giai cấp công nhân tổ chức và quản lý xã hội, qua đó bổ sung sinh động cho lý luận cách mạng Marxist. Sau khi Marx qua đời, Engels tiếp tục hoàn chỉnh và phổ biến học thuyết Marx, giúp chủ nghĩa Marx trở thành nền tảng tư tưởng của phong trào công nhân và các tổ chức chính trị – xã hội cuối thế kỷ XIX. Giai đoạn này khẳng định chủ nghĩa Marx không chỉ là một học thuyết lý luận, mà là một lực lượng tinh thần có ảnh hưởng sâu sắc đến lịch sử nhân loại.`
                        }
                    ]
                }
            ]
        },
        {
            id: 2,
            title: "1900s – 1920s",
            desc: "Từ lý luận Marx đến thực tiễn Lenin",
            cardImage: "image/cover/card_cover/thẻ 2.jpg",
            color: 0x4ECDC4,
            conclusion: `Toàn bộ tiến trình từ cuối thế kỷ XIX đến đầu thập niên 1920 cho thấy sự chuyển hóa mang tính lịch sử của chủ nghĩa Marx từ một học thuyết lý luận thành thực tiễn cách mạng hiện thực dưới sự lãnh đạo của Lenin.

 Trong điều kiện nước Nga lạc hậu, mâu thuẫn xã hội gay gắt và chiến tranh đế quốc làm trầm trọng thêm khủng hoảng toàn diện, chủ nghĩa Marx không được vận dụng một cách giáo điều, mà được phát triển sáng tạo thành chủ nghĩa Marx – Lenin, phù hợp với hoàn cảnh lịch sử cụ thể. 

Sự ra đời của Đảng Bolshevik, kinh nghiệm từ Cách mạng 1905, tác động của Chiến tranh thế giới thứ nhất, thắng lợi của Cách mạng Tháng Mười và việc thành lập Quốc tế Cộng sản đã hợp thành một chỉnh thể lịch sử thống nhất, khẳng định vai trò quyết định của tổ chức, đường lối và lãnh đạo cách mạng. Giai đoạn này đánh dấu bước ngoặt căn bản rằng chủ nghĩa xã hội lần đầu tiên từ lý luận trở thành hiện thực nhà nước, đồng thời mở ra thời kỳ mới cho phong trào công nhân và phong trào cách mạng thế giới trong thế kỷ XX.`,
            timelineNodes: [
                {
                    id: "2-1",
                    year: "1870–1900",
                    title: "Bối cảnh bấy giờ",
                    position: "above",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_2_cover/bìa node 1.jpg",
                    sections: [
                        {
                            title: "1. Tình hình kinh tế – xã hội Nga cuối thế kỷ XIX",
                            image: null,
                            content: `Cuối thế kỷ XIX, Nga vẫn là một đế quốc quân chủ chuyên chế, quyền lực tập trung tuyệt đối trong tay Nga hoàng, trong khi đại bộ phận dân cư là nông dân (chiếm khoảng 80–85%). Mặc dù chế độ nông nô đã bị bãi bỏ từ năm 1861, tàn dư phong kiến vẫn tồn tại sâu sắc, khiến nông dân rơi vào cảnh nghèo đói, nợ nần và bị bóc lột nặng nề.

Song song với đó, từ thập niên 1880, Nga bắt đầu bước vào quá trình công nghiệp hóa muộn nhưng nhanh, chủ yếu dựa vào vốn đầu tư nước ngoài và sự bảo trợ trực tiếp của nhà nước Nga hoàng. Công nghiệp nặng, đặc biệt là luyện kim, khai mỏ và đường sắt, phát triển tập trung tại các đô thị lớn như St. Petersburg, Moscow, Donbass, tạo ra sự chuyển biến mạnh mẽ trong cơ cấu kinh tế – xã hội.`
                        },
                        {
                            title: "2. Tình hình kinh tế – xã hội Nga cuối thế kỷ XIX",
                            image: null,
                            content: `Quá trình công nghiệp hóa đã làm xuất hiện giai cấp công nhân Nga – một lực lượng xã hội mới nhưng có mức độ tập trung cao và bị bóc lột gay gắt. Công nhân phải làm việc từ 12–14 giờ mỗi ngày, tiền lương thấp, điều kiện lao động nguy hiểm, hoàn toàn không có quyền lợi chính trị hay công đoàn hợp pháp.

Chính sự áp bức đó đã sớm thúc đẩy các phong trào đấu tranh tự phát như bãi công, biểu tình đòi cải thiện đời sống. Dù ban đầu còn phân tán và mang tính kinh tế, các phong trào này dần bộc lộ mâu thuẫn sâu sắc giữa giai cấp công nhân với giai cấp tư sản và chế độ chuyên chế Nga hoàng, đặt nền móng cho sự phát triển của đấu tranh chính trị có tổ chức sau này.
![](image/card_2/biểu tình 1905.jpg)`
                        },
                        {
                            title: "3. Sự du nhập của chủ nghĩa Marx vào Nga",
                            image: null,
                            content: `Trong bối cảnh xã hội đầy mâu thuẫn, chủ nghĩa Marx được truyền bá vào Nga thông qua các trí thức cách mạng, tiêu biểu là Lenin và các nhà Marxist Nga. Khác với nhiều trào lưu cải lương trước đó, học thuyết Marx cung cấp một hệ thống lý luận khoa học, chỉ rõ bản chất bóc lột của chủ nghĩa tư bản và vai trò lịch sử của giai cấp công nhân.

Chủ nghĩa Marx nhanh chóng được tiếp nhận và vận dụng vào thực tiễn Nga, trở thành cơ sở tư tưởng cho việc tổ chức phong trào công nhân và xây dựng đường lối cách mạng vô sản. Đây là tiền đề lý luận trực tiếp cho sự ra đời của phong trào cách mạng Nga đầu thế kỷ XX và những biến động lịch sử sâu sắc tiếp theo.
![](image/card_2/cách mạng công nhân Nga.jpg)`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Cuối thế kỷ XIX, nước Nga tồn tại trong trạng thái phát triển không đồng đều và đầy mâu thuẫn: một xã hội nông nghiệp – phong kiến lạc hậu nhưng đồng thời bị cuốn vào quá trình công nghiệp hóa tư bản chủ nghĩa mang tính cưỡng bức. Sự kết hợp giữa chế độ quân chủ chuyên chế, giai cấp công nhân non trẻ nhưng tập trung cao và bị bóc lột nặng nề, cùng với sự du nhập của chủ nghĩa Marx đã làm trầm trọng thêm các mâu thuẫn xã hội. Những yếu tố này đã hình thành nền tảng kinh tế – xã hội và cơ sở lý luận trực tiếp, dẫn tới sự ra đời, phát triển và bùng nổ của phong trào cách mạng Nga đầu thế kỷ XX.`
                        }
                    ],
                },
                {
                    id: "2-2",
                    year: "1898 – 1918",
                    title: "Đảng Lao động Dân chủ Xã hội Nga",
                    position: "below",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_2_cover/bìa node 2.jpg",
                    sections: [
                        {
                            title: "1. Sự thành lập Đảng (1898)",
                            image: "image/card_2/Đại hội thành lập Đảng Dân chủ Xã hội Nga.png",
                            content: `Năm 1898, trong bối cảnh phong trào công nhân Nga phát triển mạnh mẽ dưới tác động của quá trình công nghiệp hóa cuối thế kỷ XIX, **Đảng Lao động Dân chủ Xã hội Nga (RSDLP)** chính thức được thành lập.

Đây là kết quả của sự kết hợp giữa **chủ nghĩa Marx khoa học** với **phong trào công nhân Nga**, đánh dấu bước chuyển quan trọng của phong trào từ đấu tranh kinh tế tự phát sang **đấu tranh chính trị có tổ chức**.

Mặc dù ra đời trong điều kiện bị chính quyền Nga hoàng đàn áp khốc liệt, tổ chức còn non trẻ và thiếu thống nhất, song sự thành lập RSDLP đã đặt nền móng cho việc hình thành một lực lượng chính trị cách mạng của giai cấp công nhân Nga.`
                        },
                        {
                            title: "2. Sự phân hóa thành Bolshevik và Menshevik",
                            image: null,
                            content: `Trong quá trình hoạt động và đặc biệt tại **Đại hội II của Đảng (1903)**, những khác biệt sâu sắc về đường lối, tổ chức và chiến lược cách mạng đã dẫn đến sự phân hóa trong nội bộ RSDLP thành hai khuynh hướng lớn: **Menshevik** và **Bolshevik**.

* **Menshevik** chủ trương con đường phát triển mang tính cải cách, cho rằng nước Nga cần trải qua **cách mạng dân chủ tư sản** do giai cấp tư sản lãnh đạo, sau đó mới có điều kiện tiến lên cách mạng xã hội chủ nghĩa. Họ đề cao mô hình đảng rộng rãi, lỏng lẻo và hợp tác với các lực lượng tư sản tự do.

* **Bolshevik**, do **V.I. Lenin** đứng đầu, kiên quyết phê phán lập trường thỏa hiệp, nhấn mạnh vai trò lãnh đạo độc lập của giai cấp công nhân. Bolshevik chủ trương xây dựng **một đảng kiểu mới**, có tổ chức chặt chẽ, kỷ luật nghiêm minh, thống nhất về tư tưởng và hành động, coi cách mạng là con đường duy nhất để lật đổ chế độ Nga hoàng và thiết lập chính quyền của giai cấp công nhân.`
                        },
                        {
                            title: "3. Vai trò của Lenin trong việc xây dựng đường lối cách mạng",
                            image: null,
                            content: `Lenin đóng vai trò trung tâm trong việc phát triển lý luận và định hình đường lối cách mạng của phái Bolshevik. Ông khẳng định rằng **giai cấp công nhân không thể tự phát đạt tới ý thức cách mạng**, mà cần được trang bị **lý luận Marx khoa học** thông qua một tổ chức chính trị tiên phong.

Tư tưởng về **đảng cách mạng kiểu mới** của Lenin không chỉ là sự kế thừa mà còn là **sự phát triển sáng tạo chủ nghĩa Marx**, phù hợp với điều kiện lịch sử cụ thể của nước Nga – một quốc gia tư bản phát triển không đồng đều, tồn tại song song tàn dư phong kiến và mâu thuẫn xã hội gay gắt. Những quan điểm này đã tạo cơ sở lý luận và tổ chức cho phong trào cách mạng Nga sau này.`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Việc thành lập Đảng Lao động Dân chủ Xã hội Nga và sự phân hóa thành hai khuynh hướng Bolshevik và Menshevik phản ánh **sự trưởng thành về chính trị và tổ chức của phong trào công nhân Nga** đầu thế kỷ XX. Dưới sự lãnh đạo và định hướng lý luận của Lenin, đường lối Bolshevik đã xác lập vai trò quyết định của **một đảng cách mạng kiểu mới**, thống nhất về tư tưởng và hành động. Qua đó, chủ nghĩa Marx không chỉ được truyền bá mà còn được **vận dụng sáng tạo vào thực tiễn cách mạng Nga**, đặt nền tảng trực tiếp cho thắng lợi của Cách mạng Tháng Mười năm 1917`
                        }
                    ],
                },
                {
                    id: "2-3",
                    year: "1905 – 1907",
                    title: "Cách mạng Nga",
                    position: "above",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_2_cover/bìa node 3.jpg",
                    sections: [
                        {
                            title: "1. Nguyên nhân bùng nổ",
                            image: null,
                            content: `Cách mạng Nga 1905–1907 là kết quả trực tiếp của những mâu thuẫn kinh tế – xã hội và chính trị gay gắt tích tụ trong lòng chế độ quân chủ chuyên chế Nga hoàng suốt nhiều thập niên. Quá trình công nghiệp hóa diễn ra chậm chạp và không đồng đều đã làm xuất hiện một giai cấp công nhân đông đảo nhưng bị bóc lột nặng nề, điều kiện lao động khắc nghiệt, tiền lương thấp và hoàn toàn không có quyền chính trị. Trong khi đó, đại bộ phận nông dân vẫn sống trong cảnh nghèo đói, chịu gánh nặng tô thuế và tàn dư phong kiến chưa được giải quyết triệt để sau cải cách nông nô năm 1861.

Trên phương diện đối ngoại, thất bại nặng nề của Nga trong chiến tranh Nga–Nhật (1904–1905) đã giáng một đòn mạnh vào uy tín của chế độ Nga hoàng, làm bộc lộ sự lạc hậu về kinh tế, quân sự và quản lý nhà nước. Chiến tranh không chỉ làm khủng hoảng tài chính trầm trọng hơn mà còn đẩy đời sống quần chúng vào tình trạng cực kỳ khó khăn, khiến mâu thuẫn xã hội bùng phát dữ dội.

Đỉnh cao của sự phẫn nộ quần chúng là sự kiện “Chủ nhật đẫm máu” ngày 9/1/1905 tại St. Petersburg, khi quân đội Nga hoàng nổ súng đàn áp đoàn công nhân biểu tình ôn hòa do linh mục Gapon dẫn đầu, yêu cầu cải thiện điều kiện sống và quyền lợi chính trị. Sự kiện này đã làm tan vỡ hoàn toàn ảo tưởng cải cách hòa bình, biến sự bất mãn rời rạc thành phong trào cách mạng rộng lớn chống lại chế độ chuyên chế.`
                        },
                        {
                            title: "2. Diễn biến chính",
                            image: null,
                            content: `Sau “Chủ nhật đẫm máu”, làn sóng đấu tranh nhanh chóng lan rộng trên phạm vi toàn nước Nga, thu hút sự tham gia ngày càng đông đảo của công nhân công nghiệp, nông dân và cả binh lính trong quân đội Nga hoàng. Phong trào không còn giới hạn trong các yêu sách kinh tế mà từng bước chuyển hóa thành đấu tranh chính trị công khai chống chính quyền trung ương.

Hình thức đấu tranh ngày càng đa dạng và quyết liệt: từ bãi công kinh tế chuyển sang bãi công chính trị, biểu tình quy mô lớn, nổi dậy vũ trang và các cuộc khởi nghĩa cục bộ, tiêu biểu là khởi nghĩa vũ trang ở Moskva cuối năm 1905\.

Đặc biệt, trong quá trình đấu tranh, các Xô-viết đại biểu công nhân đã xuất hiện tại nhiều trung tâm công nghiệp lớn. Đây là một hình thức tổ chức chính trị hoàn toàn mới, phản ánh trình độ tự giác ngày càng cao của giai cấp công nhân và xu hướng tự tổ chức, tự quản của quần chúng lao động.

Trước sức ép mạnh mẽ của phong trào, Nga hoàng buộc phải ban hành Tuyên ngôn Tháng Mười (1905), hứa hẹn một số cải cách như thành lập Duma Quốc gia, mở rộng quyền tự do dân sự và nới lỏng kiểm soát chính trị. Tuy nhiên, trên thực tế, đây chỉ là những nhượng bộ mang tính chiến thuật nhằm chia rẽ phong trào và giành lại thế chủ động. Khi lực lượng cách mạng suy yếu, chính quyền Nga hoàng nhanh chóng phản công, đàn áp đẫm máu các cuộc khởi nghĩa, giải tán Xô-viết và truy quét các tổ chức cách mạng. Đến năm 1907, Cách mạng Nga lần thứ nhất chính thức thất bại.`
                        },
                        {
                            title: "3. Ý nghĩa và hạn chếc",
                            image: null,
                            content: `Mặc dù không lật đổ được chế độ Nga hoàng, Cách mạng Nga 1905–1907 mang ý nghĩa lịch sử to lớn. Cuộc cách mạng này đã đánh thức ý thức chính trị của giai cấp công nhân và nông dân, làm lung lay nền tảng của chế độ quân chủ chuyên chế và buộc Nga hoàng phải chấp nhận những cải cách chính trị nhất định, dù hạn chế.

Quan trọng hơn, phong trào đã sản sinh những hình thức đấu tranh và tổ chức mới, đặc biệt là mô hình Xô-viết, trở thành kinh nghiệm quý báu cho phong trào cách mạng Nga sau này. Đồng thời, cuộc cách mạng cũng bộc lộ rõ những hạn chế: lực lượng cách mạng còn phân tán, thiếu sự lãnh đạo thống nhất và chưa đủ điều kiện để giành chính quyền trên phạm vi cả nước.`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Cách mạng Nga 1905–1907 là sự bùng nổ tất yếu của những mâu thuẫn kinh tế – xã hội và chính trị sâu sắc trong lòng nước Nga quân chủ chuyên chế. Dù không đạt được mục tiêu lật đổ chế độ Nga hoàng, phong trào đã làm rung chuyển trật tự chính trị cũ, tạo ra những hình thức đấu tranh và tổ chức mới của quần chúng, đồng thời để lại những bài học quan trọng về tổ chức, lãnh đạo và chiến lược cách mạng, trở thành bước “tổng diễn tập” cho Cách mạng Tháng Mười năm 1917.`
                        }
                    ],
                },
                {
                    id: "2-4",
                    year: "1914–1917",
                    title: "Nước Nga trong chiến tranh thế giới thứ nhất",
                    position: "below",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_2_cover/bìa node 4.jpg",
                    sections: [
                        {
                            title: "1. Tình hình kinh tế – xã hội Nga trong chiến tranh",
                            image: null,
                            content: `Với nền kinh tế còn lạc hậu, phụ thuộc nặng nề vào nông nghiệp và hệ thống quản lý kém hiệu quả, nước Nga không đủ khả năng duy trì một cuộc chiến tranh hiện đại kéo dài

 Nông nghiệp suy giảm vì nông dân bị động viên hàng loạt, dẫn đến tình trạng thiếu lương thực trầm trọng tại các thành phố.

Sản xuất công nghiệp bị rối loạn nghiêm trọng do thiếu nguyên liệu, thiếu lao động (phần lớn nam giới bị đưa ra chiến trường), trong khi giao thông vận tải quá tải và tê liệt.

Trên mặt trận, quân đội Nga liên tiếp thất bại trước quân đội Đức và Áo–Hung, thương vong cực lớn, trang bị lạc hậu, tiếp tế thiếu thốn

\=\> Nga rơi vào **khủng hoảng toàn diện**: kinh tế kiệt quệ, đời sống nhân dân cực khổ, quân đội thất bại liên tiếp.`
                        },
                        {
                            title: "2. Khủng hoảng chính trị",
                            image: null,
                            content: `Chế độ quân chủ chuyên chế của Nga hoàng Nicholas II tỏ ra hoàn toàn bất lực trong việc điều hành đất nước trong điều kiện chiến tranh.

Bộ máy nhà nước quan liêu, tham nhũng tràn lan, các quyết sách chiến tranh thiếu nhất quán và xa rời thực tế. Việc Nga hoàng trực tiếp nắm quyền chỉ huy quân đội từ năm 1915 càng làm tình hình thêm tồi tệ, khi mọi thất bại quân sự đều trực tiếp gắn với cá nhân ông, làm uy tín của chế độ sụp đổ nghiêm trọng.

Trong nội bộ giai cấp thống trị, mâu thuẫn ngày càng gay gắt giữa triều đình, giới quý tộc, tư sản và Duma Quốc gia. Ngay cả các lực lượng tư sản tự do cũng mất niềm tin vào khả năng cải cách từ trên xuống của chế độ Nga hoàng. Nhà nước rơi vào tình trạng **khủng hoảng quyền lực**, không còn khả năng kiểm soát xã hội như trước.`
                        },
                        {
                            title: "3. Vai trò của phong trào công nhân",
                            image: null,
                            content: `Trong bối cảnh đó, phong trào công nhân Nga phát triển mạnh mẽ và ngày càng mang tính chính trị rõ rệt. Ban đầu, các cuộc đấu tranh chủ yếu xuất phát từ yêu sách kinh tế như tăng lương, giảm giờ làm, chống giá cả leo thang và thiếu lương thực. Tuy nhiên, dưới tác động của chiến tranh và khủng hoảng toàn diện, các cuộc bãi công nhanh chóng chuyển sang đấu tranh chính trị chống chiến tranh và chống chế độ Nga hoàng.`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Chiến tranh thế giới thứ nhất đã trở thành chất xúc tác mạnh mẽ, làm trầm trọng thêm mọi mâu thuẫn kinh tế, xã hội và chính trị của nước Nga. Sự kiệt quệ của nền kinh tế, sự sụp đổ uy tín của chế độ Nga hoàng và sự trỗi dậy của phong trào công nhân đã đẩy xã hội Nga đến bờ vực khủng hoảng toàn diện, tạo nên bối cảnh lịch sử quyết định cho những biến cố cách mạng diễn ra trong những năm tiếp theo.`
                        }
                    ],
                },
                {
                    id: "2-5",
                    year: "1917",
                    title: "Cách mạng Tháng Mười Nga",
                    position: "above",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_2_cover/bìa node 5.jpg",
                    sections: [
                        {
                            title: "1. Cách mạng Tháng Hai 1917 – lật đổ Nga hoàng",
                            image: null,
                            content: `Do hậu quả của chiến tranh thế giới thứ 2 kéo dài, nước Nga vẫn chìm trong khủng hoảng toàn diện kéo dài. Đến lúc này sự bất mãn của công nhân, nông dân và binh lính lên tới đỉnh điểm

Tháng 2/1917 (theo lịch Nga), từ những cuộc đình công đòi bánh mì và hòa bình tại Petrograd, phong trào nhanh chóng chuyển thành khởi nghĩa chính trị trên quy mô toàn quốc. Binh lính quay súng ủng hộ nhân dân, khiến chế độ quân chủ chuyên chế Nga hoàng sụp đổ. Nga hoàng Nicholas II buộc phải thoái vị, chấm dứt hàng thế kỷ thống trị của chế độ phong kiến ở Nga.

Cách mạng Tháng Hai mang tính chất **cách mạng dân chủ tư sản**, lật đổ chế độ phong kiến nhưng chưa giải quyết được những vấn đề cốt lõi của xã hội Nga.`
                        },
                        {
                            title: "2. Sự ra đời của Chính phủ lâm thời và Xô viết",
                            image: null,
                            content: `Sau Cách mạng Tháng Hai, ở Nga xuất hiện tình trạng hai chính quyền song song tồn tại:

* Một mặt là Chính phủ lâm thời, đại diện cho giai cấp tư sản và quý tộc tự do, nắm quyền lực nhà nước chính thức. Tuy nhiên, chính phủ này tiếp tục theo đuổi chiến tranh, trì hoãn cải cách ruộng đất và không cải thiện đời sống công nhân, làm quần chúng ngày càng thất vọng.  
* Mặt khác là các Xô viết đại biểu công nhân, nông dân và binh lính, hình thành từ phong trào quần chúng, có uy tín và ảnh hưởng thực tế rất lớn trong xã hội. Xô viết phản ánh trực tiếp lợi ích và nguyện vọng của nhân dân lao động, trở thành một trung tâm quyền lực đối trọng với Chính phủ lâm thời.

Sự tồn tại song song của hai chính quyền phản ánh mâu thuẫn sâu sắc giữa các giai cấp trong xã hội Nga và đặt ra vấn đề ai sẽ nắm quyền lực thực sự.`
                        },
                        {
                            title: "3. Vai trò lãnh đạo của Lenin và Đảng Bolshevik",
                            image: null,
                            content: `Tháng 4/1917, Lenin trở về Nga sau nhiều năm lưu vong và công bố “Luận cương Tháng Tư”, trong đó xác định rõ đường lối chiến lược của cách mạng Nga: chuyển từ cách mạng dân chủ tư sản sang cách mạng xã hội chủ nghĩa.

Lenin kiên quyết phản đối Chính phủ lâm thời, đề ra khẩu hiệu nổi tiếng “Toàn bộ chính quyền về tay Xô viết”, đồng thời nêu rõ các nhiệm vụ cấp bách: chấm dứt chiến tranh, ruộng đất cho nông dân, nhà máy cho công nhân.`
                        },
                        {
                            title: "4. Thắng lợi của Cách mạng Tháng Mười",
                            image: null,
                            content: `Tháng 10/1917 (theo lịch Nga), dưới sự lãnh đạo trực tiếp của Đảng Bolshevik và Lenin, cuộc khởi nghĩa vũ trang diễn ra tại Petrograd và nhanh chóng lan rộng. Các cơ quan trọng yếu của Chính phủ lâm thời bị chiếm giữ, chính quyền trung ương sụp đổ.

Giai cấp công nhân, liên minh với nông dân và binh lính, đã giành được chính quyền, thành lập nhà nước Xô viết đầu tiên trong lịch sử, đánh dấu thắng lợi của Cách mạng Tháng Mười Nga.`
                        },
                        {
                            title: "5. Ý nghĩa lịch sử của Cách mạng Tháng Mười",
                            image: null,
                            content: `Cách mạng Tháng Mười Nga có ý nghĩa lịch sử to lớn:

* Lần đầu tiên trong lịch sử, giai cấp công nhân giành được chính quyền và xây dựng nhà nước của mình, mở ra **thời đại mới trong lịch sử nhân loại – thời đại quá độ từ chủ nghĩa tư bản lên chủ nghĩa xã hội**.

* Khẳng định sức mạnh của giai cấp công nhân dưới sự lãnh đạo của một đảng cách mạng kiểu mới, được trang bị lý luận Marxist.

* Cách mạng Tháng Mười trở thành nguồn cổ vũ mạnh mẽ cho phong trào công nhân và phong trào giải phóng dân tộc trên toàn thế giới trong thế kỷ XX.`
                        },
                        {
                            title: "6. Kết luận",
                            image: null,
                            content: `Cách mạng Tháng Mười Nga năm 1917 là kết quả tất yếu của sự khủng hoảng toàn diện về kinh tế, chính trị và xã hội ở nước Nga trong chiến tranh, cùng với sự bất lực của Chính phủ lâm thời trong việc giải quyết các vấn đề cơ bản của quần chúng. Dưới sự lãnh đạo của Lenin và Đảng Bolshevik, giai cấp công nhân và nông dân đã chuyển từ đấu tranh tự phát sang giành chính quyền một cách có tổ chức, đánh dấu bước chuyển từ cách mạng dân chủ sang cách mạng xã hội chủ nghĩa và mở ra một thời kỳ phát triển mới của phong trào cách mạng thế giới.`
                        }
                    ],
                },
                {
                    id: "2-6",
                    year: "1919",
                    title: "Thành lập Quốc tế Cộng sản",
                    position: "below",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_2_cover/bìa node 6.png",
                    sections: [
                        {
                            title: "1. Bối cảnh ra đời",
                            image: null,
                            content: `Sau thắng lợi của Cách mạng Tháng Mười Nga (1917), phong trào cách mạng vô sản lan rộng ở nhiều nước châu Âu và trên thế giới. Tuy nhiên, Quốc tế II đã tan rã trên thực tế do đa số các đảng xã hội dân chủ ủng hộ chính phủ tư sản và chiến tranh đế quốc trong Thế chiến thứ nhất.
![](image/card_2/lính nga trong thế chiến thứ nhất.jpg)
Trong bối cảnh đó, yêu cầu cấp thiết đặt ra là phải có một tổ chức quốc tế mới, thống nhất về lý luận và đường lối cách mạng, nhằm lãnh đạo phong trào công nhân và cộng sản toàn cầu.
![](image/card_2/Đại hội quốc tế cộng sản.jpg)
Tháng 3 năm 1919, Quốc tế Cộng sản (Quốc tế III) được thành lập tại Moscow, dưới sự lãnh đạo trực tiếp của V.I. Lenin.`
                        },
                        {
                            title: "2. Vai trò của Quốc tế Cộng sản",
                            image: null,
                            content: `Quốc tế Cộng sản trở thành trung tâm lãnh đạo và phối hợp phong trào cộng sản và công nhân quốc tế. Tổ chức này:

* Truyền bá và phát triển chủ nghĩa Marx–Lenin như nền tảng lý luận thống nhất.  
* Đề ra đường lối, chiến lược và sách lược cách mạng cho các đảng cộng sản ở từng quốc gia.  
* Thúc đẩy việc xây dựng các đảng cộng sản kiểu mới, có tổ chức chặt chẽ và gắn bó với giai cấp công nhân.`
                        },
                        {
                            title: "3. Ảnh hưởng đối với phong trào cách mạng thế giới",
                            image: null,
                            content: `Dưới sự tác động của Quốc tế Cộng sản, hàng loạt đảng cộng sản đã ra đời ở châu Âu, châu Á, châu Phi và Mỹ Latinh. Phong trào công nhân quốc tế chuyển từ phân tán sang có tổ chức, từ tự phát sang tự giác về chính trị.
![](image/card_2/LêNin lãnh đạo cách mạng.jpg)
Ở các nước thuộc địa, chủ nghĩa Marx–Lenin trở thành kim chỉ nam cho phong trào giải phóng dân tộc, kết hợp mục tiêu độc lập dân tộc với lý tưởng xã hội chủ nghĩa, tạo ra bước phát triển mới trong lịch sử cách mạng thế giới.`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Sự ra đời của Quốc tế Cộng sản đánh dấu bước phát triển từ cách mạng ở phạm vi quốc gia sang sự liên kết và tổ chức cách mạng trên quy mô toàn cầu. Tổ chức này đã góp phần quan trọng vào việc truyền bá chủ nghĩa Marx–Lenin, thống nhất phong trào cộng sản quốc tế và định hình con đường cách mạng cho nhiều dân tộc trong thế kỷ XX.`
                        }
                    ],
                }
            ]
        },
        {
            id: 3,
            title: "1920s – 1945",
            desc: "Củng cố mô hình XHCN và ảnh hưởng trong phong trào cách mạng thế giới",
            cardImage: "image/cover/card_cover/thẻ 3.jpg",
            color: 0xFFE66D,
            conclusion: `Giai đoạn từ thập niên 1920 đến năm 1945 đánh dấu bước chuyển mang tính quyết định của chủ nghĩa xã hội từ phạm vi một quốc gia sang tầm ảnh hưởng quốc tế, cả về lý luận, mô hình nhà nước và thực tiễn cách mạng. Sự ra đời của các đảng cộng sản ở Trung Quốc (1921) và Việt Nam (1930), cùng với việc thành lập Liên bang Xô viết (1922), đã phản ánh quá trình chủ nghĩa Mác – Lênin được tiếp nhận, vận dụng và bản địa hóa vào các điều kiện lịch sử – xã hội khác nhau, tạo nên lực lượng chính trị mới dẫn dắt phong trào cách mạng ở nhiều khu vực trên thế giới.
            Trong bối cảnh đầy biến động của thế giới tư bản giữa hai cuộc chiến tranh, đặc biệt là sự trỗi dậy của chủ nghĩa phát xít và Chiến tranh thế giới thứ hai, các nước và phong trào xã hội chủ nghĩa không chỉ giữ vai trò phòng thủ, mà còn trở thành nhân tố quyết định trong việc làm thay đổi cục diện lịch sử. Vai trò trung tâm của Liên Xô trong cuộc đấu tranh chống phát xít, cùng với sự phát triển của các phong trào cách mạng ở châu Á và châu Âu, đã góp phần trực tiếp vào sự sụp đổ của trật tự thế giới cũ và mở đường cho sự hình thành một trật tự quốc tế mới sau năm 1945.`,
            timelineNodes: [
                {
                    id: "3-1",
                    year: "1921",
                    title: "Thành lập Đảng Cộng sản Trung Quốc",
                    position: "above",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_3_cover/Node 1.jpg",
                    sections: [
                        {
                            title: "1. Bối cảnh lịch sử và nguyên nhân hình thành",
                            image: null,
                            content: `Bước sang đầu thế kỷ XX, Trung Quốc lâm vào cuộc khủng hoảng toàn diện về kinh tế, chính trị và xã hội. Sự xâm lược của các nước đế quốc cùng với sự mục nát của chế độ phong kiến đã đẩy đất nước vào tình trạng suy yếu kéo dài.

Các phong trào yêu nước theo khuynh hướng dân chủ tư sản liên tiếp thất bại, không giải quyết được nhiệm vụ độc lập dân tộc và cải biến xã hội, từ đó đặt ra yêu cầu cấp thiết phải tìm kiếm một con đường cứu nước mới.

Trong bối cảnh đó, ảnh hưởng của **Cách mạng Tháng Mười Nga (1917)** và sự truyền bá của **chủ nghĩa Mác – Lênin** đã thúc đẩy phong trào công nhân và phong trào trí thức phát triển mạnh mẽ. **Phong trào Ngũ Tứ năm 1919** đánh dấu bước chuyển quan trọng từ chủ nghĩa dân chủ tư sản sang khuynh hướng cách mạng vô sản, tạo tiền đề trực tiếp cho sự ra đời của một chính đảng của giai cấp công nhân Trung Quốc.`
                        },
                        {
                            title: "2. Quá trình thành lập Đảng Cộng sản Trung Quốc",
                            image: null,
                            content: `Tháng 7 năm 1921, **Đại hội lần thứ nhất của Đảng Cộng sản Trung Quốc** được tổ chức bí mật tại Thượng Hải, sau đó chuyển sang Gia Hưng. Đại hội có sự tham gia của các đại biểu đại diện cho các tổ chức cộng sản trong nước.

Đại hội đã tuyên bố **thành lập Đảng Cộng sản Trung Quốc**, thông qua cương lĩnh và điều lệ đầu tiên, xác định mục tiêu lãnh đạo giai cấp công nhân và quần chúng lao động đấu tranh chống lại áp bức của đế quốc và phong kiến. Sự kiện này đánh dấu sự xuất hiện của một lực lượng chính trị mới trên vũ đài cách mạng Trung Quốc.`
                        },
                        {
                            title: "3. Kết quả trực tiếp",
                            image: null,
                            content: `Sau khi ra đời, Đảng Cộng sản Trung Quốc nhanh chóng phát triển ảnh hưởng trong phong trào công nhân và phong trào yêu nước. Đảng từng bước xây dựng cơ sở trong quần chúng, tổ chức các cuộc đấu tranh chính trị và khẳng định vai trò lãnh đạo của mình.

Sự ra đời của Đảng đã chấm dứt tình trạng khủng hoảng về đường lối cứu nước ở Trung Quốc, mở ra một giai đoạn mới cho phong trào cách mạng.`
                        },
                        {
                            title: "4. Ý nghĩa lịch sử",
                            image: null,
                            content: `Việc thành lập Đảng Cộng sản Trung Quốc năm 1921 tạo ra lực lượng lãnh đạo thống nhất cho phong trào cách mạng Trung Quốc và đưa **chủ nghĩa Mác – Lênin** trở thành nền tảng tư tưởng của cách mạng.

Về lâu dài, sự kiện này đặt nền móng cho thắng lợi của **Cách mạng Trung Quốc năm 1949** và sự ra đời của **nước Cộng hòa Nhân dân Trung Hoa**, đồng thời góp phần thúc đẩy phong trào giải phóng dân tộc và phong trào cộng sản trên thế giới.`
                        }
                    ]
                },
                {
                    id: "3-2",
                    year: "1922",
                    title: "Liên bang Xô Viết (Liên Xô) ra đời",
                    position: "below",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_3_cover/Node 2.webp",
                    sections: [
                        {
                            title: "1. Bối cảnh lịch sử",
                            image: null,
                            content: `Sau thắng lợi của Cách mạng Tháng Mười Nga năm 1917, chính quyền Xô-viết non trẻ phải đối mặt với những thử thách vô cùng khắc nghiệt: nội chiến kéo dài, sự chống phá của các lực lượng phản cách mạng trong nước và sự can thiệp vũ trang của các nước đế quốc bên ngoài.

Đến đầu những năm 1920, chính quyền Xô-viết đã từng bước củng cố được quyền lực, đánh bại các thế lực đối lập và khôi phục trật tự chính trị – xã hội trên phạm vi rộng lớn. Trong bối cảnh đó, yêu cầu khách quan đặt ra là phải xây dựng một hình thức nhà nước thống nhất, đủ khả năng bảo vệ thành quả cách mạng, giải quyết vấn đề dân tộc và tổ chức công cuộc xây dựng xã hội mới theo con đường xã hội chủ nghĩa.`
                        },
                        {
                            title: "2. Quá trình thành lập",
                            image: null,
                            content: `Ngày **30 tháng 12 năm 1922**, tại **Đại hội Soviet toàn Liên bang lần thứ nhất** tổ chức ở Moscow, **Liên bang Cộng hòa Xã hội Chủ nghĩa Xô-viết (Union of Soviet Socialist Republics – USSR)** chính thức được thành lập.

(ảnh Đại hội Soviet toàn Liên bang lần thứ nhất – Moscow 1922 \+ ảnh quốc huy LX)

Liên Xô được hình thành trên cơ sở **liên minh tự nguyện** của bốn nước cộng hòa Xô-viết đầu tiên, bao gồm:

- Cộng hòa Xã hội Chủ nghĩa Xô-viết Liên bang Nga (RSFSR)  
- Cộng hòa Xã hội Chủ nghĩa Xô-viết Ukraina  
- Cộng hòa Xã hội Chủ nghĩa Xô-viết Belarus  
- Cộng hòa Xã hội Chủ nghĩa Xô-viết Liên bang Ngoại Kavkaz

Việc thành lập nhà nước liên bang thể hiện rõ **quan điểm của V.I. Lenin về vấn đề dân tộc và thuộc địa**, nhấn mạnh nguyên tắc bình đẳng giữa các dân tộc, quyền tự quyết và sự đoàn kết tự nguyện trong khuôn khổ một nhà nước xã hội chủ nghĩa thống nhất.`
                        },
                        {
                            title: "3. Bản chất và đặc điểm của nhà nước Liên Xô",
                            image: null,
                            content: `Sự ra đời của Liên Xô đánh dấu lần đầu tiên trong lịch sử nhân loại xuất hiện một nhà nước xã hội chủ nghĩa đa dân tộc, được tổ chức và vận hành trên nền tảng tư tưởng của chủ nghĩa Marx – Lenin.

Liên Xô không chỉ là kết quả trực tiếp của thắng lợi cách mạng vô sản ở Nga, mà còn là bước hiện thực hóa học thuyết Marx trong điều kiện lịch sử mới, khi giai cấp công nhân và nhân dân lao động nắm quyền nhà nước và bắt đầu xây dựng một xã hội không còn áp bức, bóc lột.

Nhà nước Xô-viết vừa mang tính thống nhất về chính trị – tư tưởng, vừa bảo đảm quyền bình đẳng và lợi ích của các dân tộc trong liên bang, phản ánh mô hình tổ chức nhà nước mới chưa từng có tiền lệ trong lịch sử thế giới.`
                        },
                        {
                            title: "4. Ý nghĩa lịch sử và quốc tế",
                            image: null,
                            content: `Việc thành lập Liên bang Cộng hòa Xã hội Chủ nghĩa Xô-viết có ý nghĩa lịch sử và quốc tế sâu sắc. Trước hết, sự kiện này **củng cố vững chắc thành quả của Cách mạng Tháng Mười Nga**, tạo điều kiện để phong trào xã hội chủ nghĩa tồn tại và phát triển bền vững.

Đồng thời, Liên Xô trở thành **trung tâm chính trị, kinh tế và quân sự** của phong trào xã hội chủ nghĩa thế giới, có tác động mạnh mẽ đến phong trào công nhân quốc tế và phong trào giải phóng dân tộc ở các nước thuộc địa.

Từ đây, **chủ nghĩa Marx – Lenin** không còn chỉ là một học thuyết lý luận, mà đã được hiện thực hóa trong một mô hình nhà nước cụ thể, mở ra **thời đại mới trong lịch sử nhân loại – thời đại quá độ từ chủ nghĩa tư bản lên chủ nghĩa xã hội trên phạm vi toàn cầu**.`
                        }
                    ]
                },
                {
                    id: "3-3",
                    year: "1924",
                    title: "Lenin qua đời",
                    position: "above",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_3_cover/bìa node 3.jpg",
                    sections: [
                        {
                            title: "1. Sự ra đi của người lãnh đạo vĩ đại",
                            image: ["image/card_3/Le_nin_qua_doii.jpg", "image/card_3/le_nin_qua_doi1.jpg"],
                            content: `Sau thắng lợi của **Cách mạng Tháng Mười năm 1917** và các cuộc đấu tranh vũ trang nhằm bảo vệ chính quyền Xô-viết, V.I. Lenin phải làm việc trong điều kiện vô cùng căng thẳng kéo dài. Áp lực lãnh đạo cách mạng, nội chiến và công cuộc xây dựng nhà nước mới đã khiến sức khỏe của ông suy giảm nghiêm trọng.

Từ năm **1922**, Lenin liên tiếp bị đột quỵ, khả năng hoạt động chính trị bị hạn chế và ông dần rút khỏi các công việc điều hành trực tiếp của Đảng và Nhà nước. Điều này làm gia tăng những lo ngại về tương lai lãnh đạo của Liên Xô trong bối cảnh nhà nước xã hội chủ nghĩa còn non trẻ.`
                        },
                        {
                            title: "2. Sự kiện Lenin qua đời và bối cảnh Liên Xô bấy giờ",
                            image: null,
                            content: `Ngày **21 tháng 1 năm 1924**, Lenin qua đời tại **Gorki**, khép lại cuộc đời của người lãnh đạo vĩ đại của Cách mạng Tháng Mười Nga. Sự ra đi của ông diễn ra trong bối cảnh Liên Xô vừa mới được thành lập, đang phải đối mặt với hàng loạt khó khăn về kinh tế, chính trị và định hướng phát triển lâu dài.

Cái chết của Lenin không chỉ là mất mát to lớn về mặt tinh thần và tư tưởng, mà còn đặt phong trào cộng sản Liên Xô trước một thử thách lịch sử rằng làm thế nào duy trì sự thống nhất lãnh đạo và tiếp tục con đường xây dựng chủ nghĩa xã hội trong điều kiện không còn người sáng lập và dẫn dắt trực tiếp.`
                        },
                        {
                            title: "3. Khoảng trống quyền lực và đấu tranh nội bộ Đảng Bolshevik",
                            image: null,
                            content: `Sau khi Lenin qua đời, trong **Đảng Bolshevik** xuất hiện một khoảng trống quyền lực rõ rệt. Nội bộ đảng nhanh chóng nổ ra cuộc đấu tranh gay gắt về đường lối và quyền lãnh đạo giữa các nhóm lãnh đạo chủ chốt, tiêu biểu là **Joseph Stalin** và **Leon Trotsky**.

Về chiến lược phát triển cách mạng, Trotsky chủ trương đề nghị mở rộng cách mạng vô sản trên phạm vi quốc tế, trong khi Stalin đề cao quan điểm **xây dựng chủ nghĩa xã hội trong một nước**. Cuộc đấu tranh này kéo dài nhiều năm, từng bước làm thay đổi tương quan lực lượng trong nội bộ Đảng và định hình hướng phát triển của Liên Xô trong giai đoạn tiếp theo.`
                        },
                        {
                            title: "4. Hệ quả chính trị và tác động lâu dài",
                            image: null,
                            content: `Đến cuối những năm 1920, sau quá trình đấu tranh quyền lực trong nội bộ Đảng Bolshevik, **Stalin dần giành ưu thế và trở thành lãnh đạo cao nhất của Liên Xô**. Trên cương vị người kế vị Lenin, Stalin không chỉ tiếp quản nhà nước Xô-viết mà còn định hình phương thức tổ chức và phát triển của nó trong giai đoạn mới.

Dưới sự lãnh đạo của Stalin, Liên Xô triển khai các **kế hoạch công nghiệp hóa và tập thể hóa nông nghiệp**, xây dựng nền kinh tế xã hội chủ nghĩa theo mô hình tập trung, qua đó làm biến đổi sâu sắc cơ cấu kinh tế – xã hội và nâng cao vị thế quốc tế của đất nước.

Về lâu dài, **cái chết của Lenin đánh dấu bước chuyển quyền lực mang tính lịch sử**, khép lại thời kỳ sáng lập và mở ra thời kỳ xây dựng chủ nghĩa xã hội dưới sự lãnh đạo của Stalin. Sự chuyển tiếp này đã định hình mô hình phát triển của Liên Xô trong nhiều thập kỷ và ảnh hưởng sâu rộng đến phong trào cộng sản quốc tế cũng như cục diện chính trị thế giới thế kỷ XX.`
                        }
                    ]
                },
                {
                    id: "3-4",
                    year: "1930",
                    title: "Thành lập Đảng Cộng sản Việt Nam",
                    position: "below",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_3_cover/bìa node 4.jpg",
                    sections: [
                        {
                            title: "1. Bối cảnh lịch sử và nguyên nhân hình thành",
                            image: null,
                            content: `Đầu thế kỷ XX, Việt Nam nằm dưới ách thống trị của thực dân Pháp, xã hội rơi vào tình trạng khủng hoảng sâu sắc về chính trị, kinh tế và đường lối cứu nước. Các phong trào yêu nước theo khuynh hướng phong kiến và tư sản lần lượt thất bại, không đáp ứng được yêu cầu giải phóng dân tộc trong bối cảnh lịch sử mới.

Bước ngoặt tư tưởng quan trọng diễn ra khi **Nguyễn Ái Quốc** tiếp cận chủ nghĩa Marx – Lenin. Ngày **16–17/7/1920**, sau khi đọc *“Luận cương về vấn đề dân tộc và thuộc địa”* của Lenin, Nguyễn Ái Quốc đã xác định con đường giải phóng dân tộc Việt Nam theo **khuynh hướng cách mạng vô sản**.

Sự truyền bá chủ nghĩa Mác – Lênin vào Việt Nam thông qua hoạt động của Nguyễn Ái Quốc đã làm chuyển biến phong trào yêu nước. Cuối những năm 1920, sự ra đời của ba tổ chức cộng sản phản ánh sự trưởng thành của phong trào công nhân, đồng thời đặt ra yêu cầu cấp bách phải **thống nhất lực lượng cách mạng** trong một chính đảng duy nhất.`
                        },
                        {
                            title: "2. Quá trình thành lập Đảng Cộng sản Việt Nam",
                            image: null,
                            content: `Ngày **3 tháng 2 năm 1930**, tại **Cửu Long (Hương Cảng – Trung Quốc)**, dưới sự chủ trì của Nguyễn Ái Quốc, Hội nghị hợp nhất các tổ chức cộng sản được triệu tập. Hội nghị quyết định **thành lập Đảng Cộng sản Việt Nam** và thông qua **Cương lĩnh chính trị đầu tiên** của Đảng.

Cương lĩnh xác định nhiệm vụ cơ bản của cách mạng Việt Nam là đánh đổ đế quốc và phong kiến, giành độc lập dân tộc, thực hiện người cày có ruộng và tiến tới xã hội cộng sản. Sự kiện này đánh dấu sự ra đời của **một chính đảng thống nhất của giai cấp công nhân Việt Nam**, gắn bó chặt chẽ với phong trào công nhân và phong trào yêu nước.`
                        },
                        {
                            title: "3. Kết quả trực tiếp",
                            image: null,
                            content: `Sau khi thành lập, Đảng Cộng sản Việt Nam nhanh chóng trở thành **lực lượng lãnh đạo phong trào cách mạng cả nước**. Đảng tổ chức, tập hợp quần chúng đấu tranh, xây dựng cơ sở chính trị rộng khắp và từng bước khẳng định vai trò tiên phong trong sự nghiệp giải phóng dân tộc.

Phong trào cách mạng Việt Nam từ đây có **đường lối rõ ràng và lực lượng lãnh đạo thống nhất**, tạo tiền đề cho những cao trào đấu tranh cách mạng trong các giai đoạn tiếp theo.`
                        },
                        {
                            title: "4. Ý nghĩa lịch sử",
                            image: null,
                            content: `Việc thành lập Đảng Cộng sản Việt Nam năm 1930 đã **chấm dứt cuộc khủng hoảng về đường lối và giai cấp lãnh đạo cách mạng**, mở ra bước ngoặt mang tính quyết định trong lịch sử dân tộc Việt Nam.

Về lâu dài, sự kiện này đặt nền tảng cho thắng lợi của **Cách mạng Tháng Tám năm 1945** và sự ra đời của **nước Việt Nam Dân chủ Cộng hòa**, đồng thời góp phần tích cực vào phong trào cách mạng thế giới và phong trào giải phóng dân tộc ở các nước thuộc địa.`
                        }
                    ]
                },
                {
                    id: "3-5",
                    year: "1939 – 1945",
                    title: "Chủ nghĩa xã hội trong Thế chiến II",
                    position: "above",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_3_cover/Node 5.jpg",
                    sections: [
                        {
                            title: "1. Nguyên nhân dẫn đến Thế chiến II và bối cảnh lúc đó",
                            image: null,
                            content: `Chiến tranh thế giới thứ hai là kết quả của những mâu thuẫn sâu sắc trong trật tự quốc tế sau Chiến tranh thế giới thứ nhất. Hệ thống Versailles – Washington mang tính áp đặt và bất công, đặc biệt đối với các nước bại trận như Đức, làm nảy sinh tâm lý bất mãn và xu hướng phục thù.

Cuộc khủng hoảng kinh tế thế giới 1929–1933 làm trầm trọng thêm các mâu thuẫn của chủ nghĩa tư bản, tạo điều kiện cho chủ nghĩa phát xít lên cầm quyền ở Đức, Italia và Nhật Bản với đường lối độc tài, quân phiệt và bành trướng lãnh thổ.

Bên cạnh đó, chính sách nhân nhượng của các cường quốc tư bản và sự yếu kém của cơ chế an ninh tập thể quốc tế đã không ngăn chặn được các hành động xâm lược, khiến chiến tranh lan rộng và bùng nổ vào năm 1939.`
                        },
                        {
                            title: "2. Vai trò của Liên Xô trong cuộc đấu tranh chống chủ nghĩa phát xít",
                            image: null,
                            content: `Trong Chiến tranh thế giới thứ hai, **Liên Xô giữ vai trò nòng cốt và quyết định** trong cuộc đấu tranh chống chủ nghĩa phát xít, đặc biệt là phát xít Đức. Sau khi bị Đức tấn công năm 1941, Liên Xô tiến hành **Cuộc Chiến tranh Vệ quốc vĩ đại**, huy động toàn diện tiềm lực kinh tế, quân sự và tinh thần của toàn xã hội.

Những chiến thắng mang tính bước ngoặt như **Stalingrad (1942–1943)**, **Kursk (1943)** và cuộc **tấn công Berlin (1945)** đã tiêu diệt lực lượng chủ yếu của phát xít Đức ở châu Âu. Dù chịu tổn thất nặng nề nhất trong chiến tranh, Liên Xô đã đóng góp quyết định vào thắng lợi của phe Đồng minh, giải phóng nhiều quốc gia châu Âu và nâng cao uy tín quốc tế của chủ nghĩa xã hội.`
                        },
                        {
                            title: "3. Vai trò của Việt Nam và Trung Quốc trong chiến tranh chống phát xít ở châu Á",
                            image: null,
                            content: `Tại **Việt Nam**, nhân dân phải chịu sự thống trị kép của thực dân Pháp và phát xít Nhật. Dưới sự lãnh đạo của **Đảng Cộng sản Đông Dương**, phong trào cách mạng phát triển theo khuynh hướng giải phóng dân tộc gắn liền với chủ nghĩa Marx – Lenin. **Mặt trận Việt Minh** được thành lập năm 1941, tổ chức đấu tranh vũ trang, xây dựng căn cứ địa và tiến hành khởi nghĩa từng phần. Thắng lợi của Đồng minh trước phát xít Nhật đã tạo thời cơ trực tiếp cho **Cách mạng Tháng Tám năm 1945**, góp phần vào sự sụp đổ của hệ thống phát xít ở Đông Nam Á.

Tại **Trung Quốc**, cuộc kháng chiến chống Nhật (1937–1945) là một trong những mặt trận lớn của chiến tranh chống phát xít ở châu Á. Dưới sự lãnh đạo của **Đảng Cộng sản Trung Quốc**, lực lượng Hồng quân (Bát Lộ Quân và Tân Tứ Quân) tiến hành chiến tranh du kích rộng khắp, tiêu hao sinh lực quân Nhật và phối hợp với phong trào kháng chiến toàn quốc. Cuộc chiến này không chỉ đóng góp vào thắng lợi chung của phe Đồng minh, mà còn tạo điều kiện trực tiếp cho thắng lợi của **Cách mạng Trung Quốc năm 1949**.`
                        },
                        {
                            title: "4. Sự trỗi dậy của các phong trào cộng sản ở châu Âu sau chiến tranh",
                            image: null,
                            content: `Sau Chiến tranh thế giới thứ hai, dưới tác động của thắng lợi trước phát xít và vai trò giải phóng của Hồng quân Liên Xô, phong trào cộng sản phát triển mạnh ở **Đông và Trung Âu**.

**Ba Lan (1947)**   
Sau khi được Hồng quân Liên Xô giải phóng khỏi ách chiếm đóng của phát xít Đức, Ba Lan bước vào giai đoạn tái thiết đất nước trong bối cảnh trật tự thế giới mới hình thành sau chiến tranh.   
Dưới ảnh hưởng của phong trào cộng sản và sự hiện diện của Liên Xô, chính quyền dân chủ nhân dân được thiết lập và Ba Lan từng bước đi theo con đường xã hội chủ nghĩa từ năm 1947\.

**Tiệp Khắc (1948)**

Sau Chiến tranh thế giới thứ hai, Tiệp Khắc được giải phóng khỏi sự chiếm đóng của phát xít Đức. Trong bối cảnh phong trào cộng sản phát triển mạnh và Liên Xô giữ vai trò quan trọng tại Đông Âu, Đảng Cộng sản Tiệp Khắc giành quyền lãnh đạo đất nước. Năm 1948, Tiệp Khắc chính thức trở thành nhà nước xã hội chủ nghĩa.

**Hungary (1949)**

Sau khi được Hồng quân Liên Xô giải phóng khỏi sự kiểm soát của phát xít Đức, Hungary bước vào thời kỳ chuyển đổi chính trị sâu sắc. Dưới tác động của cục diện quốc tế sau chiến tranh và sự lớn mạnh của lực lượng cộng sản, Hungary thiết lập nhà nước xã hội chủ nghĩa vào năm 1949\.

**Romania (1947)**

Romania được giải phóng khỏi chế độ thân phát xít trong giai đoạn cuối của Chiến tranh thế giới thứ hai với sự tiến công của Hồng quân Liên Xô. Trong bối cảnh đó, lực lượng cộng sản từng bước nắm quyền và đến năm 1947, Romania chính thức thiết lập nhà nước xã hội chủ nghĩa.

**Bulgaria (1946)**

Sau khi phát xít Đức thất bại, Bulgaria tiến hành thay đổi thể chế chính trị dưới ảnh hưởng của phong trào cộng sản trong nước và sự hỗ trợ từ Liên Xô. Năm 1946, chế độ quân chủ bị xóa bỏ và Bulgaria trở thành một nhà nước xã hội chủ nghĩa.

**Albania (1946)**

Trong Chiến tranh thế giới thứ hai, Albania tiến hành kháng chiến chống phát xít chủ yếu bằng lực lượng vũ trang trong nước. Sau khi giành độc lập năm 1944, đất nước này từng bước xây dựng chính quyền mới và đến năm 1946 chính thức thành lập nhà nước xã hội chủ nghĩa`
                        },
                        {
                            title: "5. Ý nghĩa lịch sử và tác động quốc tế",
                            image: null,
                            content: `Chiến tranh thế giới thứ hai đánh dấu bước ngoặt lớn trong lịch sử thế giới và trong sự phát triển của phong trào xã hội chủ nghĩa. Vai trò quyết định của Liên Xô trong việc đánh bại chủ nghĩa phát xít đã làm thay đổi tương quan lực lượng quốc tế, đưa chủ nghĩa xã hội từ vị thế bị cô lập trở thành một lực lượng chính trị – quân sự có ảnh hưởng toàn cầu.

Thắng lợi của các phong trào cách mạng ở Việt Nam, Trung Quốc và Đông Âu đã mở rộng hệ thống xã hội chủ nghĩa, đặt nền tảng cho trật tự thế giới mới sau năm 1945 và dẫn tới sự hình thành cục diện hai cực – Chiến tranh Lạnh trong nửa sau thế kỷ XX.`
                        }
                    ]
                },
                {
                    id: "3-6",
                    year: "1945",
                    title: "Phong trào XHCN ở Châu Á",
                    position: "below",
                    offsetY: 20,
                    image: "image/cover/node_cover/card_3_cover/Mao-Zedong-group-followers-1944.webp",
                    sections: [
                        {
                            title: "1. 1945 – Cách mạng Tháng Tám thành công (Việt Nam)",
                            image: null,
                            content: `Đến năm 1945, Chiến tranh thế giới thứ hai bước vào giai đoạn kết thúc. Phát xít Đức đầu hàng Đồng minh (5/1945), tiếp đó phát xít Nhật tuyên bố đầu hàng vô điều kiện (15/8/1945), làm tan rã hệ thống thống trị của Nhật ở Đông Dương và tạo ra khoảng trống quyền lực tại Việt Nam. Đây là thời cơ trực tiếp, mang tính quyết định đối với cách mạng Việt Nam.

Dưới sự lãnh đạo của Đảng Cộng sản Đông Dương và Chủ tịch Hồ Chí Minh, phong trào cách mạng Việt Nam đã được chuẩn bị lâu dài về chính trị, tổ chức và lực lượng. Từ năm 1941, Mặt trận Việt Minh được thành lập nhằm tập hợp các tầng lớp nhân dân trong cuộc đấu tranh giải phóng dân tộc theo khuynh hướng Marx–Lenin, gắn độc lập dân tộc với con đường tiến lên chủ nghĩa xã hội.

Khi Nhật đầu hàng Đồng minh, Đảng kịp thời phát động Tổng khởi nghĩa trên phạm vi cả nước. Cách mạng Tháng Tám năm 1945 giành thắng lợi hoàn toàn, chấm dứt ách thống trị của thực dân, phát xít và xóa bỏ chế độ phong kiến tồn tại hàng nghìn năm. 

Ngày 2/9/1945, chủ tịch Hồ Chí Minh đọc Bản Tuyên Ngôn Độc Lập khai sinh ra nước Việt Nam Dân chủ Cộng hòa ra đời, đánh dấu bước ngoặt lịch sử của dân tộc Việt Nam và phong trào giải phóng dân tộc ở Đông Nam Á.`
                        },
                        {
                            title: "2. 1948 – Thành lập Cộng hòa Dân chủ Nhân dân Triều Tiên",
                            image: null,
                            content: `Sau Chiến tranh thế giới thứ hai, bán đảo Triều Tiên bị chia cắt theo vĩ tuyến 38 do sự đối đầu giữa các cường quốc. Trong bối cảnh đó, với sự giúp đỡ của Liên Xô, chính quyền nhân dân được thiết lập ở miền Bắc bán đảo Triều Tiên.

Năm 1948, Cộng hòa Dân chủ Nhân dân Triều Tiên chính thức được thành lập, lựa chọn con đường phát triển xã hội chủ nghĩa. Sự kiện này phản ánh sự mở rộng ảnh hưởng của hệ thống xã hội chủ nghĩa ở Đông Bắc Á và góp phần hình thành cục diện đối đầu Đông – Tây trong khu vực.`
                        },
                        {
                            title: "3. 1949 – Thành lập nước Cộng hòa Nhân dân Trung Hoa",
                            image: null,
                            content: `Sau khi kết thúc kháng chiến chống phát xít Nhật, nội chiến Trung Quốc tiếp tục diễn ra giữa Quốc dân đảng và Đảng Cộng sản Trung Quốc. Trong bối cảnh quốc tế thuận lợi sau Chiến tranh thế giới thứ hai và sự lớn mạnh của lực lượng cách mạng, Đảng Cộng sản Trung Quốc giành thắng lợi quyết định.

Ngày 1/10/1949, nước Cộng hòa Nhân dân Trung Hoa được thành lập. Sự kiện này đánh dấu thắng lợi của cách mạng Trung Quốc, chấm dứt chế độ bán thuộc địa – phong kiến kéo dài nhiều thế kỷ, đồng thời làm thay đổi sâu sắc tương quan lực lượng chính trị ở châu Á và trên thế giới, mở rộng không gian ảnh hưởng của hệ thống xã hội chủ nghĩa.`
                        }
                    ]
                }
            ]
        },
        {
            id: 4,
            title: "1947 – 1970s",
            desc: "Mở rộng hệ thống XHCN trong bối cảnh Chiến tranh Lạnh",
            cardImage: "image/cover/card_cover/thẻ 4.jpg",
            color: 0x95E1D3,
            conclusion: `Từ sau Chiến tranh thế giới thứ hai đến thập niên 1970, chủ nghĩa Marx – Lenin đã vượt khỏi phạm vi một học thuyết lý luận để trở thành lực lượng vật chất có ảnh hưởng sâu rộng trong lịch sử thế giới hiện đại. Trong bối cảnh trật tự hai cực và Chiến tranh Lạnh, học thuyết này vừa là nền tảng tư tưởng của các nhà nước xã hội chủ nghĩa, vừa là kim chỉ nam cho nhiều phong trào cách mạng và giải phóng dân tộc ở châu Á, châu Phi và Mỹ Latinh.

Sự mở rộng của hệ thống xã hội chủ nghĩa từ Đông Âu đến Cuba, Việt Nam và Lào cho thấy chủ nghĩa Marx – Lenin được vận dụng linh hoạt vào các điều kiện lịch sử cụ thể, gắn chặt với cuộc đấu tranh chống chủ nghĩa đế quốc và thực dân. Trong giai đoạn này, chủ nghĩa Marx – Lenin không chỉ đóng vai trò đối trọng ý thức hệ với chủ nghĩa tư bản, mà còn là động lực tư tưởng thúc đẩy những biến đổi lớn về chính trị, xã hội và cục diện quốc tế.

Vì vậy, giai đoạn từ sau Chiến tranh thế giới thứ hai đến thập niên 1970 có thể xem là thời kỳ chủ nghĩa Marx – Lenin đạt mức độ lan tỏa và ảnh hưởng toàn cầu sâu rộng nhất, để lại dấu ấn lâu dài trong lịch sử thế giới hiện đại.`,
            timelineNodes: [
                {
                    id: "4-1",
                    year: "1945",
                    title: "Bối cảnh quốc tế sau Thế chiến II",
                    position: "above",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_4_cover/bìa node 1.jpg",
                    sections: [
                        {
                            title: "1. Bối cảnh quốc tế sau Chiến tranh thế giới thứ hai",
                            image: "image/card_4/ảnh các nước châu âu bị tàn phá nặng nề hậu chiến tranh.jpg",
                            content: `Chiến tranh thế giới thứ hai (1939–1945) kết thúc với thất bại hoàn toàn của phe Phát xít, để lại hậu quả nặng nề chưa từng có: hàng chục triệu người thiệt mạng và nền kinh tế của nhiều quốc gia, đặc biệt tại châu Âu, bị tàn phá nghiêm trọng. 

Các cường quốc như Anh và Pháp tuy thuộc phe thắng trận nhưng suy yếu rõ rệt về kinh tế, quân sự và chính trị, mất dần hệ thống thuộc địa và không còn khả năng duy trì vai trò chi phối trật tự thế giới như trước.

Trong bối cảnh đó, Liên Xô và Hoa Kỳ nổi lên như hai siêu cường hàng đầu: 

Hoa Kỳ sở hữu tiềm lực kinh tế vượt trội, khoa học – kỹ thuật phát triển và gần như không bị chiến tranh tàn phá. 
![ảnh đại diện Mỹ](image/card_4/ảnh đại diện mỹ.jpg)
Liên Xô, dù chịu tổn thất nặng nề, lại có uy tín chính trị to lớn nhờ vai trò quyết định trong việc đánh bại chủ nghĩa Phát xít và mở rộng ảnh hưởng sang Đông Âu. 
![ảnh đại diện Liên Xô](image/card_4/ảnh đại diện Liên Xô.jpg)
Sự trỗi dậy của hai quốc gia này đã tạo ra một cục diện thế giới mới, trong đó quan hệ quốc tế bị chi phối bởi sự đối đầu giữa hai hệ tư tưởng chính trị – xã hội đối lập.`
                        },
                        {
                            title: "2. Hội nghị Ianta (1945) và việc phân chia thế giới",
                            image: "image/card_4/Hội nghị Ianta.jpg",
                            content: `Tháng 2 năm 1945, Hội nghị Ianta (Yalta) được tổ chức tại Liên Xô với sự tham gia của ba cường quốc thắng trận là Liên Xô, Hoa Kỳ và Anh. Hội nghị đã thảo luận và đưa ra những quyết định quan trọng về việc tổ chức lại thế giới sau chiến tranh, trong đó có việc phân chia phạm vi ảnh hưởng giữa các cường quốc.  
Các quyết định của Hội nghị đã **đặt nền móng** cho sự hình thành hai khối đối lập sau này.

Khối Tây Âu gồm các quốc gia như Na Uy, Anh, Pháp, Bỉ, Hà Lan, Ý, Thổ Nhĩ Kỳ và Tây Đức. Các nước này lựa chọn con đường phát triển tư bản chủ nghĩa, dựa trên chế độ sở hữu tư nhân về tư liệu sản xuất và nền kinh tế thị trường. 
![Đông Âu](image/card_4/Đông Âu.png)
Khối Đông Âu gồm Liên Xô và các quốc gia như Ba Lan, Tiệp Khắc, Hungary, Nam Tư, Romania và Albania. Các nước này xây dựng xã hội theo mô hình xã hội chủ nghĩa, dựa trên chế độ sở hữu công cộng đối với tư liệu sản xuất.

Nước Đức trở thành biểu tượng rõ nét nhất của sự đối lập này khi bị chia thành hai nhà nước với hai chế độ chính trị – xã hội khác nhau, bị ngăn cách bởi Bức tường Berlin.
![Đông Đức và Tây Đức](image/card_4/Đông Đức và Tây Đức.jpg)
`
                        },
                        {
                            title: "3. Bản chất của “Chiến tranh Lạnh",
                            image: null,
                            content: `Sự đối lập gay gắt giữa hai hệ thống xã hội sau năm 1945 đã dẫn tới một trạng thái xung đột đặc biệt trong quan hệ quốc tế, được gọi là “Chiến tranh Lạnh”. 

Thuật ngữ này phản ánh thực tế rằng không xảy ra chiến tranh trực tiếp quy mô lớn giữa hai siêu cường Liên Xô và Hoa Kỳ, nhưng sự đối đầu vẫn diễn ra liên tục và toàn diện.  
![Đối đầu Mỹ - Liên Xô](image/card_4/Đối đầu mỹ liên xô.jpg)

Chiến tranh Lạnh thể hiện qua các cuộc chạy đua vũ trang, cạnh tranh ảnh hưởng chính trị – kinh tế, chiến tranh tâm lý và tuyên truyền, cũng như việc hai siêu cường hậu thuẫn cho các quốc gia đồng minh trong các cuộc xung đột khu vực, còn gọi là chiến tranh ủy nhiệm.

Bên cạnh đó, Chiến tranh Lạnh còn lan sang các lĩnh vực khoa học – kỹ thuật, quân sự và đặc biệt là cuộc chạy đua chinh phục không gian vũ trụ, trở thành biểu hiện sinh động của sự cạnh tranh toàn diện giữa hai hệ thống xã hội đối lập.`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Sau Chiến tranh thế giới thứ hai, thế giới bước vào một giai đoạn lịch sử mới, được đặc trưng bởi trật tự hai cực do Liên Xô và Hoa Kỳ đứng đầu.   
Hội nghị Ianta năm 1945 đã chính thức hóa sự phân chia đó, tạo nên sự đối đầu lâu dài giữa hai hệ thống xã hội khác biệt về bản chất.  
Thời kỳ Chiến tranh Lạnh không chỉ định hình cục diện chính trị quốc tế trong nhiều thập niên mà còn tác động sâu sắc đến sự phát triển kinh tế, xã hội và tư tưởng của toàn bộ thế giới hiện đại.`
                        }
                    ]
                },
                {
                    id: "4-2",
                    year: "1947",
                    title: "Học thuyết Truman: Khởi đầu của Chiến tranh Lạnh",
                    position: "below",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_4_cover/bìa node 2.jpg",
                    sections: [
                        {
                            title: "Sự lan rộng của chủ nghĩa Marx Lenin",
                            image: null,
                            content: `Sau năm 1945, phần lớn các quốc gia châu Âu lâm vào khủng hoảng sâu sắc: kinh tế kiệt quệ, thất nghiệp gia tăng, đời sống nhân dân khó khăn và hệ thống chính trị thiếu ổn định. Trong bối cảnh đó, các phong trào cánh tả và đảng cộng sản có điều kiện phát triển mạnh, đặc biệt tại những quốc gia chịu tổn thất nặng nề bởi chiến tranh.

Uy tín quốc tế của Liên Xô và chủ nghĩa Marx – Lenin gia tăng đáng kể nhờ vai trò quyết định trong việc đánh bại chủ nghĩa Phát xít. Tại nhiều nước châu Âu và châu Á, các lực lượng cộng sản giành được sự ủng hộ rộng rãi của quần chúng lao động, thậm chí có khả năng tham gia hoặc giành chính quyền thông qua bầu cử và cách mạng.

Sự phát triển đó khiến Hoa Kỳ lo ngại rằng tình trạng nghèo đói và bất ổn hậu chiến sẽ làm suy yếu hệ thống tư bản chủ nghĩa, đặc biệt tại các khu vực vốn thuộc phạm vi ảnh hưởng truyền thống của phương Tây. Đây là tiền đề trực tiếp thúc đẩy Mỹ xây dựng một chiến lược đối ngoại mới nhằm ngăn chặn sự lan rộng của chủ nghĩa Marx – Lenin.`
                        },
                        {
                            title: "Học thuyết Truman (1947)",
                            image: "image/card_4/truman.jpg",
                            content: `Năm 1947, Tổng thống Hoa Kỳ Harry S. Truman công bố Học thuyết Truman, đánh dấu bước ngoặt căn bản trong chính sách đối ngoại của Mỹ. Từ lập trường hạn chế can thiệp, Hoa Kỳ chính thức đảm nhận vai trò lãnh đạo và can dự sâu rộng vào trật tự thế giới hậu chiến.

Nội dung cốt lõi của học thuyết được khái quát bằng nguyên tắc:  
 *Hoa Kỳ sẽ hỗ trợ về kinh tế, chính trị và quân sự cho các quốc gia bị đe dọa bởi chủ nghĩa cộng sản.*  
 Điều này phản ánh quan điểm của Mỹ khi coi sự lan rộng của chủ nghĩa Marx – Lenin là mối đe dọa trực tiếp đối với lợi ích chiến lược và trật tự thế giới tư bản chủ nghĩa. Từ đây, chính sách “ngăn chặn” (containment) trở thành nền tảng lâu dài trong đường lối đối ngoại của Hoa Kỳ.`
                        },
                        {
                            title: "3. Mục tiêu chiến lược của Học thuyết Truman",
                            image: null,
                            content: `Học thuyết Truman không chỉ là một tuyên bố chính trị nhất thời mà là chiến lược toàn diện và dài hạn.

Về chính trị – tư tưởng, Hoa Kỳ hướng tới việc ngăn chặn chủ nghĩa Marx – Lenin, đồng thời bảo vệ và củng cố mô hình dân chủ tự do phương Tây như nền tảng tư tưởng của trật tự thế giới mới.

Về kinh tế, Mỹ hỗ trợ tái thiết các quốc gia tư bản bị tàn phá sau chiến tranh nhằm ổn định xã hội, mở rộng thị trường tiêu thụ và đầu tư, qua đó củng cố vị thế kinh tế toàn cầu của mình.
![Nato](image/card_4/Thành lập nato.webp)
Về quân sự, học thuyết này mở đường cho việc hình thành các liên minh quân sự chống lại Liên Xô và các nước xã hội chủ nghĩa, tiêu biểu là sự ra đời của Tổ chức Hiệp ước Bắc Đại Tây Dương (NATO) năm 1949.`
                        },
                        {
                            title: "4. Ý nghĩa lịch sử và kết luận",
                            image: null,
                            content: `Học thuyết Truman năm 1947 phản ánh rõ nỗi lo chiến lược của Hoa Kỳ trước sự lan rộng của chủ nghĩa Marx – Lenin trong bối cảnh thế giới hậu Chiến tranh thế giới thứ hai. Học thuyết này không chỉ đánh dấu sự khởi đầu chính thức của Chiến tranh Lạnh mà còn đặt nền móng cho cục diện đối đầu lâu dài giữa hai hệ thống xã hội đối lập.

Từ đây, quan hệ quốc tế bước sang một giai đoạn mới, trong đó xung đột ý thức hệ trở thành yếu tố chi phối trung tâm của lịch sử thế giới hiện đại.`
                        }
                    ]
                },
                {
                    id: "4-3",
                    year: "1949–1961",
                    title: "Hình thành thế cân bằng siêu cường Mỹ – Liên Xô",
                    position: "above",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_4_cover/Bìa node 3.png",
                    sections: [
                        {
                            title: "1. Bối cảnh bấy giờ",
                            image: null,
                            content: `Trong những năm đầu Chiến Tranh Lạnh, Hoa Kỳ giữ ưu thế vượt trội về kinh tế, quân sự và độc quyền vũ khí hạt nhân. Tuy nhiên, đến cuối thập niên 1940, Liên Xô từng bước thu hẹp khoảng cách, làm thay đổi tương quan lực lượng giữa hai siêu cường.

Sự cạnh tranh không chỉ giới hạn ở quân sự mà mở rộng sang khoa học – công nghệ, tư tưởng và uy tín quốc tế. Giai đoạn 1949–1961 vì vậy đánh dấu sự chuyển dịch từ thế áp đảo ban đầu của Hoa Kỳ sang trạng thái cân bằng chiến lược tương đối trong trật tự thế giới lưỡng cực.`
                        },
                        {
                            title: "2. Năm 1949 – Liên Xô phá vỡ thế độc quyền hạt nhân của Hoa Kỳ",
                            image: "image/card_4/LX thử hạt nhân.jpg",
                            content: `Ngày 29/8/1949, Liên Xô thử nghiệm thành công bom nguyên tử RDS-1 tại Semipalatinsk, chấm dứt thế độc quyền hạt nhân của Hoa Kỳ. Sự kiện này làm thay đổi căn bản cán cân sức mạnh quân sự toàn cầu trong thời kỳ hậu Chiến tranh thế giới thứ hai.
![Liên Xô thử nghiệm bom nguyên tử](image/card_4/RDS-1.jpg)
Về chính trị – tư tưởng, việc sở hữu vũ khí hạt nhân đã nâng cao vị thế quốc tế của Liên Xô, củng cố vai trò đối trọng của hệ thống xã hội chủ nghĩa trước khối tư bản chủ nghĩa do Hoa Kỳ đứng đầu. Đồng thời, đây cũng là chỗ dựa chiến lược quan trọng cho các phong trào cách mạng và giải phóng dân tộc trên thế giới, cho thấy vai trò quyết định ngày càng lớn của khoa học – công nghệ trong cạnh tranh quyền lực quốc tế.`
                        },
                        {
                            title: "3. 1957–1961 Cuộc chạy đua khoa học – công nghệ và không gian",
                            image: "image/card_4/Yuri Gagarin.jpg",
                            content: `Từ cuối thập niên 1950, cạnh tranh Mỹ – Liên Xô lan sang lĩnh vực khoa học – kỹ thuật, đặc biệt là công nghệ vũ trụ. Năm 1957, Liên Xô phóng thành công Sputnik 1, vệ tinh nhân tạo đầu tiên của loài người, tạo ra cú sốc lớn đối với phương Tây và khẳng định trình độ khoa học vượt trội của mình.
![Khoa học + công nghệ LX](image/card_4/Khoa học + công nghệ LX.jpg)
Năm 1961, chuyến bay vào vũ trụ của Yuri Gagarin tiếp tục củng cố vị thế siêu cường khoa học – công nghệ của Liên Xô. 

Những thành tựu này không chỉ mang ý nghĩa khoa học mà còn có giá trị chính trị – biểu tượng sâu sắc trong Chiến tranh Lạnh, đồng thời mở đầu cho kỷ nguyên chinh phục không gian của nhân loại.`
                        },
                        {
                            title: "4. Ý nghĩa lịch sử và kết luận",
                            image: null,
                            content: `Giai đoạn 1949–1961 đánh dấu sự hình thành thế cân bằng chiến lược giữa Hoa Kỳ và Liên Xô, xác lập cục diện đối đầu lưỡng cực đặc trưng của Chiến tranh Lạnh. Việc Liên Xô phá vỡ độc quyền hạt nhân của Hoa Kỳ và đạt những thành tựu nổi bật trong khoa học – công nghệ đã khẳng định vị thế của Liên Xô như một siêu cường toàn diện.

Thế cân bằng này vừa làm gia tăng nguy cơ xung đột toàn cầu, vừa tạo ra cơ chế răn đe và kiềm chế lẫn nhau, khiến chiến tranh trực tiếp giữa hai siêu cường khó xảy ra. Đồng thời, cạnh tranh Mỹ – Liên Xô trở thành động lực quan trọng thúc đẩy tiến bộ khoa học – công nghệ, góp phần định hình trật tự và diện mạo thế giới hiện đại.`
                        }
                    ]
                },
                {
                    id: "4-4",
                    year: "1959",
                    title: "Cách mạng Cuba thắng lợi",
                    position: "below",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_4_cover/Bìa node 4.jpg",
                    sections: [
                        {
                            title: "Bối cảnh xã hội – chính trị Cuba trước năm 1959",
                            image: "image/card_4/CheyFidel.jpg",
                            content: `Trước năm 1959, Cuba nằm dưới chế độ độc tài quân sự của Fulgencio Batista, được Hoa Kỳ hậu thuẫn và xem như một khu vực ảnh hưởng chiến lược tại Caribe. Mặc dù có vị trí địa – chính trị quan trọng, nền kinh tế Cuba lại phụ thuộc nặng nề vào tư bản Mỹ, đặc biệt trong các lĩnh vực mía đường, khai khoáng và du lịch.

Lợi ích kinh tế chủ yếu tập trung trong tay giới tư sản thân Mỹ, trong khi đại bộ phận nhân dân lao động sống trong nghèo đói và bị loại khỏi đời sống chính trị. Tham nhũng, đàn áp chính trị và vi phạm các quyền dân chủ làm mâu thuẫn giai cấp và mâu thuẫn phụ thuộc dân tộc ngày càng gay gắt, tạo tiền đề cho phong trào cách mạng bùng nổ.`
                        },
                        {
                            title: "2. Diễn biến của Cách mạng Cuba (1953–1959)",
                            image: "image/card_4/fidel lãnh đạo.jpg",
                            content: `Phong trào cách mạng Cuba mở đầu bằng cuộc tấn công trại lính Moncada năm 1953 do Fidel Castro lãnh đạo. Dù thất bại về quân sự, sự kiện này có ý nghĩa mở đường cho đấu tranh vũ trang và đưa Fidel Castro trở thành biểu tượng của phong trào cách mạng.

Năm 1956, Fidel Castro cùng Ernesto “Che” Guevara trở về Cuba trên tàu Granma, xây dựng căn cứ tại Sierra Maestra và tiến hành chiến tranh du kích. Giai đoạn 1956–1958 chứng kiến sự lớn mạnh của lực lượng cách mạng thông qua kết hợp đấu tranh vũ trang với vận động quần chúng, đặc biệt là nông dân và lao động thành thị.
![Diễn biến cách mạng Cuba](/image/card_4/diễn biến cách mạng Cuba.jpg)
Trước sức ép ngày càng tăng, chính quyền Batista rơi vào khủng hoảng toàn diện và sụp đổ hoàn toàn, đưa Cách mạng Cuba đến thắng lợi vào ngày 01/01/1959.`
                        },
                        {
                            title: "3. Ý nghĩa lịch sử và kết luận",
                            image: null,
                            content: `Thắng lợi của Cách mạng Cuba năm 1959 đánh dấu bước ngoặt lịch sử đối với Cuba và toàn khu vực Mỹ Latinh. Lần đầu tiên, một quốc gia tại “sân sau” của Hoa Kỳ lựa chọn con đường xây dựng chủ nghĩa xã hội, thách thức trực tiếp ảnh hưởng chính trị – kinh tế của Mỹ tại Tây Bán Cầu.

Trong bối cảnh Chiến tranh Lạnh, Cách mạng Cuba không chỉ làm thay đổi cục diện chiến lược tại Caribe mà còn mở rộng phạm vi ảnh hưởng của chủ nghĩa Marx – Lenin ra ngoài châu Âu và châu Á. Đây không chỉ là thắng lợi của một dân tộc, mà còn là sự kiện có ý nghĩa chiến lược trong tiến trình lan tỏa của phong trào xã hội chủ nghĩa và cục diện đối đầu toàn cầu thời kỳ Chiến tranh Lạnh.`
                        }
                    ]
                },
                {
                    id: "4-5",
                    year: "1975 – 1976",
                    title: "Kháng chiến thắng lợi - nước CHXHCN Việt Nam ra đời",
                    position: "above",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_4_cover/bìa node 5.webp",
                    sections: [
                        {
                            title: "1. Nguyên nhân dẫn đến cuộc chiến",
                            image: null,
                            content: `Sau Hiệp định Giơ-ne-vơ năm 1954, Việt Nam được công nhận là quốc gia độc lập, song tạm thời bị chia cắt hai miền tại vĩ tuyến 17- ranh giới quân sự để chờ đợi ngày tổng tuyển cử. 

Miền Bắc hoàn toàn giải phóng, tiến hành xây dựng chủ nghĩa xã hội và trở thành hậu phương lớn; trong khi miền Nam nằm dưới sự thống trị của chính quyền Việt Nam Cộng hòa do Hoa Kỳ dựng lên, nhằm biến nơi đây thành tiền đồn chống chủ nghĩa xã hội ở Đông Nam Á.
![Việt Nam chia cắt](image/card_4/Vn bị chia thành 2.jpg)
Chính quyền Mỹ – Diệm công khai phá hoại Hiệp định Giơ-ne-vơ, từ chối tổng tuyển cử thống nhất đất nước, đồng thời đàn áp phong trào yêu nước và lực lượng cách mạng. Điều này làm mâu thuẫn dân tộc và giai cấp ở miền Nam ngày càng gay gắt, khiến đấu tranh vũ trang trở thành con đường tất yếu của cách mạng miền Nam Việt Nam.`
                        },
                        {
                            title: "2. Diễn biến cuộc kháng chiến chống Mỹ cứu nước (1960–1975)",
                            image: null,
                            content: `Trước tiên, nhân dân miền Nam tiến hành đấu tranh chính trị hòa bình đòi thi hành Hiệp định Giơ-ne-vơ, nhưng do sự đàn áp khốc liệt của chính quyền Sài Gòn, phong trào cách mạng buộc phải chuyển sang kết hợp đấu tranh chính trị với đấu tranh vũ trang. 

Từ phong trào Đồng khởi năm 1960, cách mạng miền Nam phát triển mạnh mẽ, hình thành thế trận chiến tranh nhân dân rộng khắp, gắn bó chặt chẽ với hậu phương miền Bắc xã hội chủ nghĩa.
![Đồng khởi](image/card_4/chiến sĩ mặt trận.webp)
Đối diện với nguy cơ thất bại, Hoa Kỳ từng bước leo thang chiến tranh, triển khai các chiến lược chiến tranh khác nhau như “chiến tranh đặc biệt”, “chiến tranh cục bộ” và cuối cùng là chiến tranh phá hoại miền Bắc, nhằm cắt đứt sự chi viện của hậu phương xã hội chủ nghĩa cho tiền tuyến miền Nam.

Trong giai đoạn 1965–1973, nhân dân Việt Nam vừa trực tiếp đối đầu với lực lượng quân sự hùng mạnh bậc nhất thế giới, vừa kiên cường bảo vệ và xây dựng miền Bắc xã hội chủ nghĩa.

Những thắng lợi quân sự và chính trị mang tính bước ngoặt, tiêu biểu là Tổng tiến công và nổi dậy Tết Mậu Thân năm 1968, đã làm lung lay ý chí xâm lược của Hoa Kỳ và gây chấn động mạnh mẽ dư luận quốc tế. 
![Điện Biên Phủ trên không](image/card_4/ĐBP trên không 1.jpg)
Đỉnh cao là chiến thắng “Điện Biên Phủ trên không” tháng 12/1972, đập tan cuộc tập kích chiến lược bằng không quân của Mỹ, buộc Hoa Kỳ phải ký Hiệp định Paris năm 1973, cam kết rút toàn bộ quân viễn chinh và chư hầu khỏi Việt Nam.
![Điện Biên Phủ trên không](image/card_4/ĐBP trên không 2.webp)
Sau khi Mỹ rút quân, chính quyền Sài Gòn ngày càng suy yếu nghiêm trọng, trong khi lực lượng cách mạng không ngừng lớn mạnh. Nắm bắt thời cơ lịch sử, quân và dân Việt Nam mở Tổng tiến công và nổi dậy mùa Xuân năm 1975, với đỉnh cao là Chiến dịch Hồ Chí Minh lịch sử. 
![Chiến dịch Hồ Chí Minh](image/card_4/ảnh xe tăng húc đổ cổng dinh độc lập.webp)
Ngày 30/4/1975, Sài Gòn được giải phóng, chính quyền Việt Nam Cộng hòa hoàn toàn sụp đổ, cuộc kháng chiến chống Mỹ cứu nước kết thúc thắng lợi, đất nước được giải phóng hoàn toàn.
![Hiệp định Paris](image/card_4/hiep-dinh-paris.webp)`
                        },
                        {
                            title: "3. Sự ra đời của nước Cộng hòa Xã hội Chủ nghĩa Việt Nam (1976)",
                            image: null,
                            content: `Sau thắng lợi năm 1975, nhiệm vụ trọng tâm là hoàn thành thống nhất đất nước về mặt nhà nước và pháp lý. Ngày 02/7/1976, Quốc hội khóa VI quyết định thành lập nước Cộng hòa Xã hội Chủ nghĩa Việt Nam, chọn Hà Nội làm Thủ đô và đổi tên Sài Gòn – Gia Định thành Thành phố Hồ Chí Minh.
![Quốc huy Việt Nam](image/card_4/quốc huy VN.jpg)
Sự kiện này đánh dấu sự thống nhất hoàn toàn về lãnh thổ, chính trị và thể chế nhà nước, mở ra thời kỳ mới: cả nước độc lập, thống nhất và đi lên xây dựng chủ nghĩa xã hội trên nền tảng chủ nghĩa Marx – Lenin và tư tưởng Hồ Chí Minh.`
                        }
                    ]
                },
                {
                    id: "4-6",
                    year: "1975",
                    title: "Nước Cộng hòa Dân chủ Nhân dân Lào ra đời",
                    position: "below",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_4_cover/19952Ls030014-600x600.jpg",
                    sections: [
                        {
                            title: "Thành lập nước Lào mới",
                            image: null,
                            content: `Sau Hiệp định Giơ-ne-vơ năm 1954, Lào được công nhận độc lập, song nhanh chóng rơi vào tình trạng chia rẽ chính trị sâu sắc giữa các lực lượng yêu nước, trung lập và cánh hữu thân Mỹ. Trong bối cảnh Chiến tranh Lạnh lan sang Đông Nam Á, Hoa Kỳ gia tăng can thiệp nhằm biến Lào thành tiền đồn chống chủ nghĩa xã hội trên bán đảo Đông Dương.  
![Lào trong thời kì Chiến tranh Lạnh](image/card_4/LÀo ở ww2.jpg)
Chính quyền thân Mỹ đàn áp phong trào yêu nước, phá hoại các nỗ lực hòa hợp dân tộc và liên tục vi phạm các thỏa thuận chính trị. Kinh tế – xã hội lạc hậu lại chịu tác động nặng nề của chiến tranh và can thiệp bên ngoài, đẩy đời sống nhân dân vào khủng hoảng kéo dài, làm mâu thuẫn chính trị – xã hội ngày càng gay gắt và tạo điều kiện cho phong trào cách mạng phát triển.`
                        },
                        {
                            title: "2. Diễn biến cách mạng Lào (1954–1975)",
                            image: null,
                            content: `Trước tình hình đó, lực lượng cách mạng Pathet Lào, dưới sự lãnh đạo của Đảng Nhân dân Lào, đã kiên trì con đường đấu tranh cách mạng, kết hợp chặt chẽ giữa đấu tranh chính trị và đấu tranh vũ trang. Trong những năm 1960 đến đầu thập niên 1970, Pathet Lào từng bước mở rộng vùng giải phóng, xây dựng lực lượng vũ trang và hệ thống chính quyền cách mạng ở nhiều địa phương.

Trong giai đoạn này, Lào trở thành chiến trường ác liệt của Chiến tranh Đông Dương, chịu sự can thiệp sâu rộng của Hoa Kỳ. Dù nhiều hiệp định hòa bình và mô hình chính phủ liên hiệp được thiết lập, các thế lực thân Mỹ liên tục phá hoại, khiến đất nước rơi vào tình trạng bất ổn kéo dài.
![Lực lượng Pathet Lào](image/card_4/pathetlaosolder.jpg)
Sau Hiệp định Paris năm 1973, tương quan lực lượng trên bán đảo Đông Dương chuyển biến có lợi cho cách mạng. Năm 1975, Pathet Lào giành quyền kiểm soát cả nước, chấm dứt chế độ quân chủ. Ngày 02/12/1975, nước Cộng hòa Dân chủ Nhân dân Lào được thành lập, đánh dấu thắng lợi hoàn toàn của cách mạng Lào và mở ra con đường phát triển theo định hướng xã hội chủ nghĩa.`
                        },
                        {
                            title: "3. Ý nghĩa lịch sử và kết luận",
                            image: null,
                            content: `Thắng lợi của cách mạng Lào năm 1975 là bước ngoặt lịch sử, chấm dứt sự thống trị của các thế lực phản động và can thiệp nước ngoài, đưa đất nước bước vào thời kỳ độc lập, tự chủ và xây dựng xã hội mới theo con đường xã hội chủ nghĩa. 

Sự ra đời của nước Cộng Hòa dân chủ Nhân Dân Lào khẳng định vai trò lãnh đạo của Đảng Nhân dân Lào và tính đúng đắn của cách mạng giải phóng dân tộc gắn liền với chủ nghĩa xã hội.

Ở tầm khu vực và quốc tế, thắng lợi của cách mạng Lào gắn bó chặt chẽ với thắng lợi của Việt Nam và Campuchia năm 1975, hoàn tất sự chuyển biến cách mạng trên toàn bán đảo Đông Dương. Trong bối cảnh Chiến tranh Lạnh, sự kiện này làm suy yếu nghiêm trọng chiến lược của Hoa Kỳ tại Đông Nam Á, đồng thời mở rộng ảnh hưởng của chủ nghĩa Marx – Lenin trong phong trào cách mạng thế giới nửa sau thế kỷ XX.`
                        }
                    ]
                }
            ]
        },
        {
            id: 5,
            title: "1980s – 2000s",
            desc: "Khủng hoảng và tan rã của hệ thống XHCN. Tái định hình con đường phát triển",
            cardImage: "image/cover/card_cover/thẻ 5.jpg",
            color: 0xF38181,
            conclusion: `Toàn bộ tiến trình lịch sử của chủ nghĩa xã hội cho thấy vấn đề cốt lõi không nằm ở việc phủ định hay tuyệt đối hóa chủ nghĩa Marx - Lenin, mà ở khả năng vận dụng sáng tạo lý luận này vào điều kiện lịch sử cụ thể. Chủ nghĩa Marx - Lenin không phải là một mô hình bất biến; khi bị giáo điều hóa và tách rời thực tiễn kinh tế – xã hội, nó có thể trở thành lực cản phát triển và dẫn đến khủng hoảng.

Thực tiễn sau Chiến tranh Lạnh chứng minh rằng chủ nghĩa xã hội chỉ duy trì sức sống khi biết tự đổi mới và thích ứng. Việc kết hợp giữa kiên định mục tiêu xã hội chủ nghĩa với sự linh hoạt trong mô hình phát triển, gắn lý luận với kinh tế thị trường, hội nhập quốc tế và quản trị hiện đại, là yêu cầu tất yếu.`,

            timelineNodes: [
                {
                    id: "5-1",
                    year: "Thập niên 1980",
                    title: "Bối cảnh bấy giờ",
                    position: "above",
                    offsetY: 12,
                    image: "image/card_5/sự trì trệ của bộ máy xhcn ở các nước đông âu.jpg",
                    sections: [
                        {
                            title: "1. Khủng hoảng kinh tế của mô hình xã hội chủ nghĩa",
                            image: "image/card_5/khủng hoảng kinh tế.jpg",
                            content: `Bước sang thập niên 1980, các nước xã hội chủ nghĩa, tiêu biểu là Liên Xô và Đông Âu, rơi vào khủng hoảng kinh tế kéo dài.Mô hình kinh tế kế hoạch hóa tập trung quan liêu, bao cấp bộc lộ những hạn chế mang tính cấu trúc, làm suy giảm năng suất lao động, chất lượng sản phẩm thấp và không đáp ứng được nhu cầu xã hội.Tình trạng khan hiếm hàng tiêu dùng, phân phối bình quân cứng nhắc và đời sống nhân dân khó khăn trở nên phổ biến. 

Trong khi đó, các nước tư bản chủ nghĩa phát triển mạnh nhờ cách mạng khoa học – công nghệ, làm gia tăng khoảng cách phát triển và khiến mô hình kinh tế xã hội chủ nghĩa ngày càng tụt hậu so với yêu cầu thời đại`
                        },
                        {
                            title: "2. Khủng hoảng chính trị – xã hội và sự suy giảm niềm tin",
                            image: null,
                            content: `Khủng hoảng kinh tế kéo theo những bất ổn nghiêm trọng về chính trị – xã hội ở nhiều quốc gia xã hội chủ nghĩa.Bộ máy quản lý nhà nước trở nên cồng kềnh, quan liêu, xa rời quần chúng, trong khi cơ chế dân chủ xã hội chủ nghĩa bị hình thức hóa, thiếu các kênh phản biện hiệu quả.

Những sai lầm kéo dài trong quản lý cùng với đời sống khó khăn đã làm suy giảm niềm tin của một bộ phận nhân dân đối với Đảng và Nhà nước, dẫn tới thờ ơ chính trị, bất mãn xã hội và dao động tư tưởng, đặc biệt trong giới trẻ và tầng lớp trí thức.`
                        },
                        {
                            title: "3. Bối cảnh quốc tế và những thách thức mới",
                            image: null,
                            content: `Trên bình diện quốc tế, Chiến tranh Lạnh bước vào giai đoạn biến động sâu sắc, với cuộc chạy đua vũ trang Mỹ – Liên Xô tiêu hao khối lượng lớn nguồn lực kinh tế và xã hội của các nước xã hội chủ nghĩa.

Đồng thời, xu thế toàn cầu hóa và hội nhập kinh tế quốc tế ngày càng rõ nét, đặt ra yêu cầu cấp bách về cải cách thể chế, mở cửa và thích ứng với sự phụ thuộc lẫn nhau giữa các nền kinh tế.Tuy nhiên, nhiều nước xã hội chủ nghĩa chậm thích nghi do tư duy phát triển còn khép kín và bảo thủ.`
                        },
                        {
                            title: "4. Đổi mới – yêu cầu tất yếu và rào cản từ mô hình cũ",
                            content: `Trong bối cảnh đó, mâu thuẫn giữa yêu cầu khách quan của đổi mới với mô hình phát triển cũ ngày càng gay gắt.Thực tiễn đặt ra nhu cầu cải cách toàn diện nhằm vượt qua khủng hoảng và bắt kịp sự vận động của thế giới, song sự chậm trễ, do dự hoặc sai lầm trong quá trình cải cách ở nhiều quốc gia đã làm khủng hoảng thêm trầm trọng. 

Sự khác biệt trong cách thức xử lý mâu thuẫn này dẫn tới những kết cục khác nhau, từ chủ động tái cấu trúc mô hình phát triển đến khủng hoảng chính trị và sụp đổ hệ thống.`
                        },
                        {
                            title: "5. Kết luận",
                            image: null,
                            content: `Thập niên 1980 đánh dấu bước ngoặt lịch sử của hệ thống các nước xã hội chủ nghĩa, khi khủng hoảng toàn diện bộc lộ rõ những hạn chế nội tại của mô hình phát triển kéo dài nhiều thập niên.Trong bối cảnh đó, cải cách và đổi mới không chỉ là lựa chọn, mà trở thành yêu cầu sống còn đối với sự tồn tại và phát triển của các quốc gia xã hội chủ nghĩa.`
                        }
                    ]
                },
                {
                    id: "5-2",
                    year: "1978",
                    title: "Trung Quốc khởi động cải cách và mở cửa",
                    position: "below",
                    offsetY: 12,
                    image: "image/card_5/đặng tiểu bình.jpg",
                    sections: [
                        {
                            title: "1. Bối cảnh Trung Quốc trước cải cách",
                            image: "image/card_5/xã hội TQ trước 1978.webp",
                            content: `Trước năm 1978, Trung Quốc vận hành nền kinh tế theo mô hình kế hoạch hóa tập trung truyền thống.Mô hình này từng có vai trò nhất định trong khôi phục kinh tế và xây dựng nền công nghiệp ban đầu, nhưng đến cuối thập niên 1970 đã bộc lộ rõ những hạn chế nội tại.

Kinh tế tăng trưởng chậm, năng suất lao động thấp, đời sống nhân dân khó khăn, trong khi cơ chế quản lý hành chính – bao cấp kìm hãm động lực phát triển.Những biến động lớn như “Đại nhảy vọt” và “Cách mạng văn hóa” gây tổn thất nghiêm trọng về kinh tế, chính trị và xã hội, khiến yêu cầu cải cách trở thành vấn đề sống còn đối với Trung Quốc.`
                        },
                        {
                            title: "2. Đường lối cải cách và mở cửa",
                            image: null,
                            content: `Năm 1978, dưới sự lãnh đạo của Đặng Tiểu Bình, Trung Quốc khởi xướng đường lối cải cách và mở cửa, đánh dấu sự chuyển biến căn bản trong tư duy phát triển.Trung Quốc từng bước từ bỏ mô hình kế hoạch hóa cứng nhắc, thừa nhận vai trò của cơ chế thị trường như một công cụ điều tiết kinh tế trong khuôn khổ định hướng xã hội chủ nghĩa. 

Nhà nước mở rộng quyền tự chủ cho các đơn vị sản xuất, khuyến khích kinh tế tư nhân, đồng thời thúc đẩy mở cửa, thu hút vốn, công nghệ và kinh nghiệm quản lý từ bên ngoài.Việc hình thành các đặc khu kinh tế ven biển trở thành bước đi thử nghiệm quan trọng, tạo động lực lan tỏa cho toàn bộ nền kinh tế.
![Khu kinh tế hồi đó](image/card_5/khu kinh tế hồi đó.webp)`
                        },
                        {
                            title: "3. Cải cách kinh tế triệt để, giữ vững quyền lãnh đạo chính trị",
                            image: null,
                            content: `Đặc điểm nổi bật trong cải cách của Trung Quốc là tiến hành đổi mới kinh tế mạnh mẽ nhưng không cải cách theo hướng đa nguyên chính trị.Trung Quốc kiên quyết giữ vững vai trò lãnh đạo của Đảng Cộng sản, coi ổn định chính trị là điều kiện tiên quyết cho phát triển. 

Nhà nước chuyển từ bao cấp toàn diện sang điều tiết vĩ mô, để thị trường giữ vai trò ngày càng lớn trong phân bổ nguồn lực, trong khi tập trung hoạch định chiến lược và ổn định kinh tế – xã hội.Phát triển kinh tế được xác định là nhiệm vụ trung tâm, qua đó củng cố cơ sở xã hội và tính chính danh của Đảng cầm quyền.

Cách tiếp cận này phản ánh tư duy cải cách linh hoạt của Trung Quốc: không rập khuôn mô hình cũ, cũng không sao chép nguyên mẫu từ phương Tây, mà tìm kiếm con đường phát triển phù hợp với điều kiện lịch sử – xã hội cụ thể của quốc gia.`
                        },
                        {
                            title: "4. Kết quả và ý nghĩa lịch sử",
                            image: null,
                            content: `Nhờ cải cách và mở cửa, Trung Quốc tránh được khủng hoảng và sụp đổ như ở Liên Xô và Đông Âu cuối thế kỷ XX.Nền kinh tế duy trì tăng trưởng cao trong thời gian dài, đưa Trung Quốc vươn lên thành một trong những nền kinh tế lớn nhất thế giới.Đồng thời, đất nước giữ được ổn định chính trị – xã hội trong bối cảnh hệ thống xã hội chủ nghĩa toàn cầu biến động sâu sắc.Mô hình cải cách của Trung Quốc cho thấy khả năng thích ứng và tự điều chỉnh của chủ nghĩa xã hội khi được vận dụng linh hoạt vào điều kiện cụ thể của quốc gia.`
                        },
                        {
                            title: "5. Kết luận",
                            image: null,
                            content: `Cải cách và mở cửa năm 1978 là bước ngoặt lịch sử trong tiến trình phát triển của Trung Quốc.Việc kết hợp cải cách kinh tế sâu rộng với việc giữ vững vai trò lãnh đạo chính trị của Đảng Cộng sản đã giúp Trung Quốc vượt qua khủng hoảng và tạo nền tảng cho phát triển lâu dài.Trường hợp Trung Quốc cho thấy cải cách kịp thời, đúng hướng và phù hợp với điều kiện quốc gia là nhân tố quyết định để một nhà nước xã hội chủ nghĩa duy trì ổn định và nâng cao vị thế trong trật tự thế giới đang biến đổi.`
                        }
                    ]
                },
                {
                    id: "5-3",
                    year: "1986",
                    title: "Việt Nam phát động công cuộc Đổi mới",
                    position: "above",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_5_cover/bìa node 3.png",
                    sections: [
                        {
                            title: "1. Bối cảnh Việt Nam trước công cuộc Đổi mới",
                            image: "image/card_5/đời sống – kinh tế Việt Nam đầu thập niên 1980.jpg",
                            content: `Trước năm 1986, Việt Nam lâm vào khủng hoảng kinh tế – xã hội kéo dài.Mô hình kinh tế kế hoạch hóa tập trung, quan liêu, bao cấp bộc lộ những hạn chế nghiêm trọng, dẫn tới sản xuất đình trệ, lưu thông ách tắc, lạm phát cao và đời sống nhân dân khó khăn.

 Hậu quả chiến tranh, tình trạng bao vây, cấm vận cùng với cơ chế quản lý kém hiệu quả làm nền kinh tế mất cân đối sâu sắc, khiến yêu cầu đổi mới trở thành điều kiện sống còn để ổn định xã hội và bảo vệ thành quả cách mạng.`
                        },
                        {
                            title: "2. Đường lối Đổi mới: cải cách kinh tế toàn diện gắn với ổn định chính trị",
                            image: "image/card_5/Đại hội VI – năm 1986.webp",
                            content: `Đại hội VI của Đảng Cộng sản Việt Nam(1986) đánh dấu bước ngoặt lịch sử khi khởi xướng công cuộc Đổi mới toàn diện, xuất phát từ yêu cầu thực tiễn trong nước. 

Trọng tâm của Đổi mới là đổi mới tư duy kinh tế: từng bước xóa bỏ cơ chế bao cấp, thừa nhận nền kinh tế nhiều thành phần và xây dựng nền kinh tế thị trường có sự quản lý của Nhà nước theo định hướng xã hội chủ nghĩa.

Cùng với đó, Việt Nam kiên định giữ vững vai trò lãnh đạo của Đảng, không thực hiện đa nguyên chính trị, chuyển Nhà nước từ bao cấp trực tiếp sang quản lý và điều tiết vĩ mô, bảo đảm phát triển kinh tế đi đôi với ổn định chính trị – xã hội.`
                        },
                        {
                            title: "3. Kết quả và ý nghĩa lịch sử",
                            image: null,
                            content: `Nhờ Đổi mới, Việt Nam từng bước thoát khỏi khủng hoảng, kiểm soát lạm phát, phục hồi sản xuất và cải thiện đời sống nhân dân.Đất nước chuyển từ nền kinh tế khép kín sang chủ động hội nhập quốc tế, mở rộng quan hệ kinh tế và đối ngoại.

Quan trọng hơn, Việt Nam giữ vững ổn định chính trị – xã hội trong bối cảnh hệ thống xã hội chủ nghĩa thế giới biến động mạnh, khẳng định khả năng thích ứng và tự điều chỉnh của con đường xã hội chủ nghĩa khi được vận dụng linh hoạt.`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Đổi mới năm 1986 là bước ngoặt chiến lược trong tiến trình phát triển của Việt Nam.Việc kết hợp cải cách kinh tế toàn diện với giữ vững ổn định chính trị và vai trò lãnh đạo của Đảng Cộng sản đã tạo nền tảng cho phát triển lâu dài. 

Thực tiễn Việt Nam cho thấy đổi mới không đồng nghĩa với từ bỏ mục tiêu xã hội chủ nghĩa, mà là con đường phù hợp để vượt qua khủng hoảng, hội nhập và phát triển bền vững.`
                        }
                    ]
                },
                {
                    id: "5-4",
                    year: "1989",
                    title: "Sụp đổ dây chuyền ở Đông Âu",
                    position: "below",
                    offsetY: 12,
                    image: "image/card_5/bản đồ Đông Âu 1989.png",
                    sections: [
                        {
                            title: "Bối cảnh chung của Đông Âu trước năm 1989",
                            image: "image/card_5/Đông Âu 1989.jpg",
                            content: `Bước sang thập niên 1980, các nước xã hội chủ nghĩa Đông Âu rơi vào khủng hoảng toàn diện.Mô hình kinh tế kế hoạch hóa tập trung bộc lộ những hạn chế nghiêm trọng như năng suất thấp, thiếu hụt hàng tiêu dùng, nợ nước ngoài gia tăng và trì trệ đổi mới.

Về chính trị, bộ máy lãnh đạo quan liêu, bảo thủ, xa rời quần chúng, làm suy giảm uy tín của các đảng cộng sản cầm quyền và gia tăng bất mãn xã hội. 

Trong bối cảnh đó, cải tổ ở Liên Xô và việc từ bỏ can thiệp quân sự đã làm các chế độ Đông Âu mất chỗ dựa chiến lược, tạo điều kiện cho sự sụp đổ dây chuyền năm 1989.
Romania: Sụp đổ qua bạo lực.`
                        },
                        {
                            title: "2. Ba Lan (1989): Chuyển giao quyền lực thông qua đàm phán chính trị",
                            image: null,
                            content: `Ba Lan là quốc gia mở đầu làn sóng sụp đổ Đông Âu.Phong trào Công đoàn Đoàn kết trở thành lực lượng đối lập xã hội – chính trị có ảnh hưởng rộng lớn, gây sức ép mạnh mẽ lên chính quyền.
![Phong trào công đoàn Đoàn kết](image/card_5/Phong trào Công đoàn Đoàn.jpg)
        Năm 1989, chính quyền buộc phải đàm phán với đối lập tại “Bàn tròn Ba Lan” và chấp nhận bầu cử tự do một phần.Kết quả là Đảng Cộng sản mất quyền lãnh đạo, chế độ xã hội chủ nghĩa chấm dứt trong một quá trình chuyển giao tương đối hòa bình.`
                        },
                        {
                            title: "3. Hungary (1989): Cải cách ôn hòa và từ bỏ mô hình xã hội chủ nghĩa",
                            image: null,
                            content: `Tại Hungary, sự sụp đổ diễn ra chủ yếu thông qua cải cách chính trị từ bên trong.Giới lãnh đạo sớm nhận thức sự bế tắc của mô hình cũ và chủ động cải tổ.

        Năm 1989, Hungary mở cửa biên giới với phương Tây, chấm dứt vai trò lãnh đạo độc tôn của Đảng Cộng sản và chuyển sang thể chế đa đảng.
![Hungary 1989](image/card_5/Hungary Cải cách ôn hòa và từ bỏ mô hình xã hội chủ nghĩa.jpg)
Quá trình chuyển đổi diễn ra ôn hòa, phản ánh lựa chọn từ bỏ mô hình xã hội chủ nghĩa đã mất tính khả thi.`
                        },
                        {
                            title: "4. Cộng hòa Dân chủ Đức – Đông Đức (1989–1990): Sụp đổ biểu tượng của Chiến tranh Lạnh",
                            image: null,
                            content: `Sự sụp đổ của Đông Đức mang ý nghĩa biểu tượng đặc biệt trong làn sóng 1989 .Khủng hoảng kinh tế, đời sống khó khăn và làn sóng di cư sang phương Tây đã kích thích các cuộc biểu tình quy mô lớn.
        
                            Ngày 9/11/1989, Bức tường Berlin sụp đổ, đánh dấu sự tan rã của chế độ xã hội chủ nghĩa tại Đông Đức.
![Bức tường Berlin sụp đổ](image/card_5/Bức tường Berlin sụp đổ.jpg)
            Năm 1990, Đông Đức bị giải thể và sáp nhập vào Tây Đức, làm thay đổi sâu sắc trật tự chính trị châu Âu.`
                        },
                        {
                            title: "5. Tiệp Khắc (1989): “Cách mạng Nhung” và sự tan rã hòa bình",
                            image: null,
                            content: `Tại Tiệp Khắc, chế độ xã hội chủ nghĩa sụp đổ thông qua “Cách mạng Nhung”, với các cuộc biểu tình lớn của sinh viên, trí thức và quần chúng. 
![Tiệp Khắc (1989)](image/card_5/Tiệp Khắc.jpg)
Trước áp lực xã hội, chính quyền chấp nhận chuyển giao quyền lực một cách hòa bình, không xảy ra đổ máu.Václav Havel trở thành Tổng thống, biểu trưng cho quá trình dân chủ hóa. 

Đến năm 1993, Tiệp Khắc tiếp tục tách ra thành hai quốc gia độc lập: Cộng hòa Séc và Slovakia, cho thấy những hệ quả lâu dài của sự sụp đổ chế độ xã hội chủ nghĩa tại quốc gia này.`
                        },
                        {
                            title: "6. Bulgaria (1989): Cải cách chính trị từ trên xuống",
                            image: null,
                            content: `Ở Bulgaria, sự sụp đổ diễn ra thông qua cải cách chính trị do nội bộ khởi xướng.Năm 1989, lãnh đạo lâu năm Todor Zhivkov bị buộc từ chức, mở đường cho quá trình xóa bỏ vai trò độc quyền của Đảng Cộng sản.
![Todor Zhivkov](image/card_5/lãnh đạo lâu năm Todor Zhivkov bị buộc từ chức.jpg)
Chế độ đa đảng được thiết lập mà không xảy ra xung đột lớn, song phản ánh rõ sự khủng hoảng sâu sắc của hệ thống xã hội chủ nghĩa tại quốc gia này.`
                        },
                        {
                            title: "7. Romania (1989): Sụp đổ bằng bạo lực",
                            image: null,
                            content: `Romania là trường hợp cực đoan nhất trong làn sóng sụp đổ Đông Âu.Chế độ độc tài cá nhân của Nicolae Ceaușescu duy trì sự kiểm soát hà khắc và từ chối cải cách.
![Ceaușescu và vợ bị xử tử](image/card_5/Ceaușescu và vợ bị xử tử.jpg)
Cuối năm 1989, các cuộc nổi dậy nhanh chóng chuyển thành bạo lực vũ trang, dẫn tới sự sụp đổ của chế độ.Ceaușescu và vợ bị xử tử, khiến Romania trở thành quốc gia duy nhất ở Đông Âu mà chế độ xã hội chủ nghĩa tan rã bằng con đường bạo lực.`
                        },
                        {
                            title: "8. Ý nghĩa lịch sử và kết luận",
                            image: null,
                            content: `Làn sóng sụp đổ Đông Âu năm 1989 đánh dấu sự tan rã gần như hoàn toàn của hệ thống xã hội chủ nghĩa tại khu vực này. 
![Sự sụp đổ của các nước Đông Âu](image/card_5/Sự sụp đổ của các nước Cộng Sản Đông Âu.jpg)
Sự kiện phản ánh cuộc khủng hoảng sâu sắc của mô hình xã hội chủ nghĩa kiểu Xô viết và làm thay đổi căn bản cục diện chính trị châu Âu.Đông Âu chuyển khỏi quỹ đạo ảnh hưởng của Liên Xô, gắn kết chặt chẽ hơn với phương Tây.Đồng thời, sự kiện này tạo tiền đề trực tiếp cho sự tan rã của Liên Xô năm 1991, khép lại một chương lịch sử quan trọng của thế kỷ XX.`
                        }
                    ]
                },
                {
                    id: "5-5",
                    year: "1991",
                    title: "Liên Xô tan rã",
                    position: "above",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_5_cover/bìa node 5.jpg",
                    sections: [
                        {
                            title: "1. Khủng hoảng toàn diện của Liên Xô trong thập niên 1980",
                            image: null,
                            content: `Bước vào thập niên 1980, Liên Xô rơi vào khủng hoảng toàn diện mang tính cấu trúc, phản ánh sự bế tắc của mô hình xã hội chủ nghĩa hiện thực

Kinh tế kế hoạch hóa tập trung quan liêu không còn khả năng tạo động lực và thích ứng với cách mạng khoa học – công nghệ, dẫn tới sản xuất trì trệ, năng suất thấp, thiếu hụt hàng tiêu dùng và gánh nặng chi tiêu quân sự lớn. 

Về xã hội, đời sống khó khăn kéo dài, quan liêu và tham nhũng gia tăng làm suy giảm niềm tin của nhân dân.

Đồng thời, hệ tư tưởng Marx – Lenin mất dần sức thuyết phục, tạo điều kiện cho các trào lưu cải cách, dân chủ hóa và dân tộc chủ nghĩa phát triển mạnh.`
                        },
                        {
                            title: "2. Cải tổ của Mikhail Gorbachev: Perestroika và Glasnost",
                            image: null,
                            content: `Năm 1985, Mikhail Gorbachev trở thành Tổng Bí thư Đảng Cộng sản Liên Xô và khởi xướng công cuộc cải tổ với mục tiêu cứu vãn đất nước khỏi khủng hoảng.Hai trụ cột chính của cải tổ là Perestroika(tái cấu trúc) và Glasnost(công khai hóa).
![Mikhail Gorbachev](image/card_5/Mikhail Gorbachev trở thành Tổng Bí thư Đảng Cộng sản Liên Xô.jpg)                           
Perestroika  hướng tới cải cách kinh tế, nới lỏng cơ chế kế hoạch hóa và mở rộng quyền tự chủ cho xí nghiệp

Glasnost thúc đẩy công khai hóa, dân chủ hóa và tự do ngôn luận. 

Tuy nhiên, cải cách chính trị – tư tưởng được tiến hành nhanh hơn cải cách kinh tế, làm phá vỡ cơ chế quản lý cũ khi cơ chế mới chưa hình thành.

Quan trọng hơn, cải tổ làm suy yếu vai trò lãnh đạo của Đảng Cộng sản Liên Xô mà không tạo được trụ cột thay thế, dẫn tới rối loạn chính trị và phân hóa xã hội sâu sắc.`
                        },
                        {
                            title: "3. Suy yếu quyền lực trung ương và khủng hoảng liên bang",
                            image: null,
                            content: `Cùng với cải tổ, quyền lực trung ương Liên Xô suy giảm nghiêm trọng.

Các nước cộng hòa liên bang đòi quyền tự trị ngày càng lớn, thậm chí độc lập hoàn toàn, trong bối cảnh chủ nghĩa dân tộc trỗi dậy mạnh mẽ.Nhiều chính quyền địa phương công khai thách thức trung ương, khiến hệ thống chính trị một đảng bị phá vỡ trên thực tế.

Nhà nước liên bang rơi vào khủng hoảng cấu trúc khi trung ương không còn khả năng kiểm soát và gắn kết các thành phần liên bang.`
                        },
                        {
                            title: "4. Sự kiện chính trị quyết định năm 1991",
                            image: null,
                            content: `Tháng 8 / 1991, cuộc đảo chính của phe bảo thủ nhằm cứu vãn Liên Xô nhanh chóng thất bại, cho thấy cả lực lượng cải tổ lẫn bảo thủ đều không còn đủ quyền lực để duy trì hệ thống.
![Cuộc đảo chính của phe bảo thủ nhằm cứu vãn Liên Xô nhanh chóng thất bại](image/card_5/cuộc đảo chính của phe bảo thủ nhằm cứu vãn Liên Xô nhanh chóng thất bại.jpg)                           
Thất bại này có ý nghĩa đặc biệt: nó cho thấy cả phe cải tổ lẫn phe bảo thủ đều không còn đủ quyền lực và uy tín để cứu vãn hệ thống. Sau đảo chính, uy tín của Đảng Cộng sản Liên Xô sụp đổ hoàn toàn, quyền lực trung ương tan rã trên thực tế. 

Sau đảo chính, uy tín của Đảng Cộng sản Liên Xô sụp đổ hoàn toàn, quyền lực trung ương tan rã.Các nước cộng hòa lần lượt tuyên bố độc lập.

    Ngày 25 / 12 / 1991, Gorbachev từ chức Tổng thống
![Cờ Liên Xô Hạ xuống](image/card_5/cờ lx hạ xuống.jpg)
Ngày 26 / 12 / 1991, Liên Xô – nhà nước xã hội chủ nghĩa đầu tiên trong lịch sử – chính thức tan rã sau 74 năm tồn tại.
![Liên Xô tách thành 15 quốc gia](image/card_5/LX tách thành 15 nước.jpg)`
                        },
                        {
                            title: "5. Hệ quả lịch sử của sự tan rã Liên Xô",
                            image: ["image/card_5/lãnh đạo Cuba trong thập niên 1990 Fidel Castro.jpg", "image/card_5/lãnh đạo Trung Quốc trong thập niên 1990 Giang Trạch Dân.webp", "image/card_5/lãnh đạo Việt Nam trong thập niên 1990 Đỗ Mười .webp"],
                            content: `Sự tan rã của Liên Xô đánh dấu bước ngoặt lớn của lịch sử thế giới hiện đại, chấm dứt trật tự hai cực Xô – Mỹ và làm sụp đổ hệ thống xã hội chủ nghĩa do Liên Xô đứng đầu. 

Sự kiện dẫn tới sự ra đời của 15 quốc gia độc lập, kéo theo nhiều biến động và xung đột trong không gian hậu Xô viết.Về lý luận, sự tan rã này không phủ định tất yếu chủ nghĩa xã hội, mà phản ánh khủng hoảng của một mô hình cụ thể, đặt ra yêu cầu đổi mới tư duy và con đường phát triển đối với phong trào xã hội chủ nghĩa trong bối cảnh mới.`
                        }
                    ]
                },
                {
                    id: "5-6",
                    year: "Đầu thập niên 1990",
                    title: "Tái cấu trúc các nước XHCN còn lại",
                    position: "below",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_5_cover/node cuối.png",
                    sections: [
                        {
                            title: "1. Bối cảnh lịch sử sau sự tan rã của Liên Xô và Đông Âu",
                            image: null,
                            content: `Sự tan rã của Liên Xô năm 1991 và sự sụp đổ của các chế độ xã hội chủ nghĩa Đông Âu tạo ra một đứt gãy lịch sử sâu sắc đối với phong trào xã hội chủ nghĩa thế giới.Chủ nghĩa xã hội hiện thực lần đầu tiên mất đi vị thế như một hệ thống quốc tế thống nhất, kéo theo khủng hoảng niềm tin, khủng hoảng định hướng chiến lược và sự phê phán toàn diện đối với các mô hình xã hội chủ nghĩa truyền thống.

Trong bối cảnh đó, các quốc gia xã hội chủ nghĩa còn tồn tại như Trung Quốc, Việt Nam, Cuba, Lào và Triều Tiên phải đối diện với một thực tế lịch sử đặc biệt khắc nghiệt rằng sự sụp đổ của trung tâm Liên Xô đồng nghĩa với việc chấm dứt chỗ dựa chiến lược toàn diện.

Cụ thể:

* Mất nguồn viện trợ kinh tế – quân sự chủ yếu

    * Mất điểm tựa chính trị – tư tưởng trong hệ thống xã hội chủ nghĩa thế giới

        * Buộc phải tự giải quyết những mâu thuẫn nội tại vốn đã tích tụ kéo dài

Trên bình diện quốc tế, trật tự hai cực tan rã, thay thế bằng một trật tự thế giới mới do các nước tư bản phát triển, đứng đầu là Hoa Kỳ, chi phối.Các nước xã hội chủ nghĩa còn lại rơi vào trạng thái bị bao vây, cấm vận, cô lập hoặc chịu áp lực cải cách theo mô hình phương Tây.`
                        },
                        {
                            title: "2. Khủng hoảng mô hình và yêu cầu sống còn của các nước XHCN còn lại",
                            image: null,
                            content: `Sự sụp đổ của Liên Xô cho thấy khủng hoảng không chỉ nằm ở địa – chính trị mà cốt lõi là khủng hoảng mô hình xây dựng chủ nghĩa xã hội kiểu cũ.Thực tiễn cải tổ thất bại cũng chỉ ra rằng cải cách thiếu định hướng xã hội chủ nghĩa, làm suy yếu vai trò lãnh đạo của Đảng, có thể dẫn tới sự tan rã chế độ. 

Do đó, vấn đề đặt ra với các nước xã hội chủ nghĩa còn lại không phải là từ bỏ hay bảo thủ, mà là tái cấu trúc mô hình phát triển trên cơ sở đổi mới tư duy lý luận, cải cách quản lý kinh tế – xã hội và đồng thời giữ vững nền tảng chính trị của chế độ.`
                        },
                        {
                            title: "3. Nội dung cốt lõi của quá trình tái cấu trúc",
                            image: null,
                            content: `Quá trình tái cấu trúc ở các nước xã hội chủ nghĩa đầu thập niên 1990 diễn ra trên nhiều phương diện, song có thể khái quát thành ba trục cơ bản:

Thứ nhất là cải cách kinh tế theo hướng thừa nhận vai trò của thị trường trong phân bổ nguồn lực, phát triển kinh tế nhiều thành phần, đồng thời chuyển vai trò của Nhà nước sang điều tiết vĩ mô và định hướng chiến lược. 

Thứ hai là cải cách phương thức quản lý nhà nước nhằm nâng cao hiệu lực, xây dựng nhà nước pháp quyền xã hội chủ nghĩa và giảm can thiệp hành chính cứng nhắc. 

Thứ ba là điều chỉnh tư duy lý luận, coi chủ nghĩa xã hội là một quá trình lịch sử linh hoạt, có nhiều hình thức và con đường phát triển phù hợp với điều kiện cụ thể của từng quốc gia`
                        },
                        {
                            title: "4. Những khác biệt trong con đường cải cách của từng quốc gia",
                            image: null,
                            content: `Dù cùng chịu áp lực đổi mới sau năm 1991, các nước xã hội chủ nghĩa còn lại lựa chọn những con đường cải cách khác nhau.

Trung Quốc tiến hành cải cách kinh tế sâu rộng gắn với mô hình kinh tế thị trường xã hội chủ nghĩa, đồng thời kiên quyết giữ ổn định chính trị và vai trò lãnh đạo tuyệt đối của Đảng Cộng sản, coi ổn định là điều kiện tiên quyết cho phát triển. 

Việt Nam tiếp tục công cuộc Đổi mới theo mô hình kinh tế thị trường định hướng xã hội chủ nghĩa, kết hợp cải cách kinh tế từng bước với củng cố nhà nước pháp quyền và đường lối đối ngoại độc lập, tự chủ, đa phương hóa nhằm tạo môi trường thuận lợi cho phát triển.

Cuba lựa chọn con đường kiên trì lý tưởng xã hội chủ nghĩa trong điều kiện đặc biệt khó khăn, tiến hành những điều chỉnh kinh tế có giới hạn để thích nghi với cấm vận và khủng hoảng, đồng thời bảo vệ các thành tựu xã hội cốt lõi như y tế, giáo dục và phúc lợi.

Lào thực hiện cải cách thận trọng, tiệm tiến, đặt ổn định chính trị và đoàn kết dân tộc lên hàng đầu, coi mở cửa kinh tế và hội nhập khu vực là công cụ hỗ trợ phát triển.

Triều Tiên ưu tiên duy trì an ninh – chính trị và tính độc lập tuyệt đối của chế độ, hạn chế cải cách kinh tế ở mức cục bộ, coi ổn định chế độ và chủ quyền quốc gia là mục tiêu tối thượng.`
                        },
                        {
                            title: "5. Ý nghĩa lịch sử và bài học lý luận",
                            image: null,
                            content: `Quá trình tái cấu trúc đầu thập niên 1990 đã mang lại những kết quả quan trọng cho các nước xã hội chủ nghĩa còn lại:

* Thứ nhất, về kinh tế, các nước đã đạt được sự tăng trưởng kinh tế đáng kể, cải thiện đời sống nhân dân và giảm nghèo.

* Thứ hai, về chính trị, các nước đã giữ vững được sự ổn định chính trị và xã hội, tránh được sự sụp đổ như ở Liên Xô và Đông Âu.

* Thứ ba, về tư tưởng, các nước đã khẳng định được con đường phát triển phù hợp với điều kiện cụ thể của mình, đồng thời giữ vững được nền tảng tư tưởng xã hội chủ nghĩa.`
                        }
                    ]
                }
            ]
        },
        {
            id: 6,
            title: "2000s – nay",
            desc: "Tác động đương đại của chủ nghĩa Marx–Lenin trong bối cảnh toàn cầu",
            cardImage: "image/cover/card_cover/thẻ 6.jpg",
            color: 0xAA96DA,
            conclusion: `Từ đầu thế kỷ XXI đến nay, chủ nghĩa Marx – Lenin không còn tồn tại như một mô hình đối lập cứng nhắc với chủ nghĩa tư bản, mà đã chuyển hóa thành một hệ tư tưởng và phương thức tổ chức phát triển có khả năng thích ứng linh hoạt, tham gia điều chỉnh những mâu thuẫn căn bản của trật tự toàn cầu đương đại.

Trong bối cảnh toàn cầu hóa sâu rộng, đa cực hóa quyền lực và gia tăng bất ổn kinh tế – xã hội, thực tiễn của các quốc gia xã hội chủ nghĩa như Trung Quốc, Việt Nam và Cuba cho thấy chủ nghĩa xã hội không “tan rã” sau Chiến tranh Lạnh, mà bước vào giai đoạn tái cấu trúc và vận dụng sáng tạo.Thị trường được thừa nhận như một công cụ phân bổ nguồn lực, nhưng không giữ vai trò tối thượng; Nhà nước tiếp tục giữ vị trí trung tâm trong định hướng phát triển, điều tiết kinh tế và bảo đảm an sinh xã hội.`,
            timelineNodes: [
                {
                    id: "6-1",
                    year: "Hiện đại",
                    title: "Ảnh hưởng về kinh tế: Sự dịch chuyển trọng tâm tăng trưởng toàn cầu",
                    position: "above",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_6_cover/bìa node 1.png",
                    sections: [
                        {
                            title: "1. Bối cảnh kinh tế toàn cầu đầu thế kỷ XXI",
                            image: "image/card_6/khủng hoảng tài chính 2008.png",
                            content: `Đầu thế kỷ XXI, kinh tế thế giới vận hành chủ yếu theo mô hình tư bản chủ nghĩa toàn cầu hóa, chịu sự chi phối của thị trường tự do, các tập đoàn xuyên quốc gia và hệ thống tài chính quốc tế.Mô hình này đạt nhiều thành tựu về khoa học – công nghệ và mở rộng sản xuất, nhưng đồng thời bộc lộ các mâu thuẫn cấu trúc như khủng hoảng tài chính chu kỳ \- điển hình là khủng hoảng năm 2008, bất bình đẳng thu nhập gia tăng và sự tập trung tài sản vào thiểu số. 

Thực tiễn cho thấy cơ chế thị trường tư bản chủ nghĩa không thể tự điều chỉnh triệt để các mâu thuẫn nội tại.Trong bối cảnh đó, các nền kinh tế xã hội chủ nghĩa hiện đại nổi lên như một đối trọng, góp phần đa dạng hóa mô hình phát triển và gợi mở hướng tăng trưởng gắn với công bằng xã hội.`
                        },
                        {
                            title: "2. Các quốc gia xã hội chủ nghĩa đương đại trong việc phát triển kinh tế",
                            image: "image/card_6/GPD TQ.webp",
                            content: `Thực tiễn đầu thế kỷ XXI cho thấy các quốc gia xã hội chủ nghĩa có khả năng thích ứng linh hoạt trong điều kiện toàn cầu hóa và kinh tế thị trường.

Trung Quốc là ví dụ tiêu biểu với mô hình “kinh tế thị trường xã hội chủ nghĩa”, kết hợp cơ chế thị trường với vai trò điều tiết của nhà nước.Nhờ đó, GDP Trung Quốc tăng từ khoảng 8.000 tỷ USD năm 2011 lên 16.640 tỷ USD năm 2021, duy trì tốc độ tăng trưởng cao và đóng góp khoảng 30 % vào tăng trưởng kinh tế toàn cầu, đồng thời đạt thành tựu xóa nghèo quy mô lớn với gần 100 triệu người thoát nghèo.

Tại Việt Nam, mô hình kinh tế thị trường định hướng xã hội chủ nghĩa được triển khai từ sau Đổi mới và tiếp tục hoàn thiện trong thế kỷ XXI.Giai đoạn 2000–2020, GDP tăng bình quân 6–7 %/năm; quy mô GDP tăng từ khoảng 31 tỷ USD lên hơn 360 tỷ USD năm 2021\. Mô hình này kết hợp tăng trưởng kinh tế với bảo đảm tiến bộ và công bằng xã hội, thể hiện rõ tư tưởng đặt con người làm trung tâm phát triển.
![](image/card_6/VN so với quá khứ.webp)
Cuba, dù chịu cấm vận kéo dài và hạn chế nguồn lực, vẫn duy trì nền kinh tế định hướng xã hội với vai trò trung tâm của nhà nước trong bảo đảm các nhu cầu thiết yếu.Dù tăng trưởng GDP thấp, Cuba giữ được ổn định xã hội và đạt chỉ số phát triển con người cao nhờ ưu tiên giáo dục, y tế và an sinh xã hội, cho thấy một cách tiếp cận phát triển coi tăng trưởng là phương tiện phục vụ con người.

Từ những dẫn chứng trên có thể thấy, hiệu quả kinh tế của các quốc gia xã hội chủ nghĩa đương đại không chỉ được đo bằng tốc độ hay quy mô tăng trưởng GDP, mà còn bằng khả năng phân phối thành quả phát triển, mở rộng an sinh xã hội và duy trì ổn định xã hội lâu dài.Đây chính là những yếu tố cốt lõi tạo nên bản sắc và sức sống của mô hình kinh tế xã hội chủ nghĩa trong thế giới hiện đại.`
                        },
                        {
                            title: "3. Vai trò điều tiết và định hướng xã hội của nhà nước xã hội chủ nghĩa trong phát triển kinh tế",
                            image: "image/card_6/nhà nước xhcn 1.jpg",
                            content: `Nhà nước giữ vai trò chủ đạo trong định hướng và điều tiết phát triển kinh tế xã hội chủ nghĩa, tham gia sâu vào phân bổ nguồn lực và hoạch định chiến lược dài hạn. 

Khác với các nước tư bản thường can thiệp chủ yếu để cứu trợ tài chính khi khủng hoảng, các quốc gia xã hội chủ nghĩa ưu tiên sử dụng nguồn lực nhà nước để ổn định kinh tế – xã hội và bảo vệ đời sống nhân dân. 

Cách tiếp cận này thể hiện mục tiêu phát triển gắn tăng trưởng kinh tế với tiến bộ và công bằng xã hội, qua đó hạn chế các cú sốc xã hội và duy trì ổn định chính trị.`
                        },
                        {
                            title: "4. Ý nghĩa và tác động của Xã hội chủ nghĩa lên nền kinh tế toàn cầu",
                            image: null,
                            content: `Sự phát triển của các nền kinh tế xã hội chủ nghĩa đã góp phần phá vỡ tính đơn nhất của mô hình tư bản chủ nghĩa, chứng minh rằng tăng trưởng kinh tế có thể gắn với công bằng xã hội và phát triển con người. 

Những thành tựu trong xóa đói giảm nghèo và an sinh xã hội tạo áp lực buộc các nước tư bản phải điều chỉnh chính sách phúc lợi và tăng cường vai trò nhà nước. 

Từ góc độ Marx – Lenin, thực tiễn này khẳng định chủ nghĩa xã hội không lỗi thời mà vẫn là một phương án phát triển thay thế có ý nghĩa trong bối cảnh bất ổn kinh tế toàn cầu gia tăng.`
                        }
                    ]
                },
                {
                    id: "6-2",
                    year: "Hiện đại",
                    title: "Ảnh hưởng chính trị – ngoại giao",
                    position: "below",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_6_cover/bìa node 2.jpg",
                    sections: [
                        {
                            title: "1. Bối cảnh về chính trị - ngoại giao toàn cầu bấy giờ",
                            image: null,
                            content: `Đầu thế kỷ XXI, quyền lực chính trị – ngoại giao không còn dựa chủ yếu vào sức mạnh quân sự hay ưu thế kinh tế tuyệt đối, mà mang tính đa tầng, kết hợp giữa năng lực thể chế, khả năng định hình diễn ngôn, mức độ tham gia các cơ chế đa phương và uy tín quốc tế.Trật tự quốc tế vì vậy vận hành theo mô hình mạng lưới, nơi nhiều chủ thể cùng tác động và điều chỉnh lẫn nhau, thay vì bị chi phối bởi một trung tâm quyền lực duy nhất.

Trong bối cảnh đó, các quốc gia duy trì được quyền tự chủ chiến lược và tham gia linh hoạt vào nhiều cấu trúc hợp tác thường sở hữu lợi thế chính trị – ngoại giao rõ rệt.Quyền lực không chỉ nằm ở khả năng áp đặt, mà còn ở năng lực tạo đồng thuận, định hình luật chơi và bảo đảm tính chính danh.Sự chuyển biến này mở ra không gian để các quốc gia xã hội chủ nghĩa, với nền tảng tư tưởng đề cao độc lập dân tộc, chủ quyền và bình đẳng quốc gia, khẳng định vai trò và tập hợp sự ủng hộ từ các nước đang phát triển.`
                        },
                        {
                            title: "2. Vai trò chính trị của các quốc gia xã hội chủ nghĩa trong trật tự quốc tế đương đại",
                            image: null,
                            content: `Trong trật tự quốc tế đa cực và đa tầng, các quốc gia xã hội chủ nghĩa không tìm cách áp đặt mô hình phát triển ra bên ngoài, mà chủ yếu khẳng định vai trò thông qua bảo vệ quyền tự chủ chiến lược, duy trì ổn định thể chế và tham gia có chọn lọc vào các cấu trúc quyền lực toàn cầu. 

Trong đó Việt Nam, Trung Quốc và Triều Tiên phản ánh ba cách tiếp cận khác nhau, nhưng đều xuất phát từ nền tảng tư tưởng Marx–Lenin về chủ quyền quốc gia và vai trò trung tâm của Nhà nước.

** Việt Nam: Chính trị ổn định, tự chủ và thích ứng **

** Việt Nam ** nổi bật với khả năng duy trì ổn định chính trị trong quá trình chuyển đổi kinh tế và hội nhập sâu rộng.Đường lối đối ngoại độc lập, tự chủ, đa phương hóa và đa dạng hóa giúp Việt Nam duy trì dư địa chiến lược trong bối cảnh cạnh tranh nước lớn gia tăng.Việc thiết lập quan hệ đối tác chiến lược toàn diện với 15 quốc gia, bao gồm toàn bộ 5 Ủy viên Thường trực Hội đồng Bảo an Liên Hợp Quốc, cho thấy mức độ tin cậy chính trị cao và năng lực cân bằng quan hệ hiệu quả. 

![](image/card_6/ngoại giao cây tre.jpg)

Thành tựu này gắn liền với việc Việt Nam vận dụng nhất quán đường lối ngoại giao “cây tre”: gốc rễ vững chắc là độc lập, chủ quyền và ổn định chính trị; thân tre linh hoạt trong phương thức tiếp cận; và cành lá mềm dẻo trong ứng xử đối ngoại.Về bản chất, tư duy này kế thừa trực tiếp nguyên lý Marx–Lenin về quyền tự quyết dân tộc và vai trò chủ động của quốc gia trong quan hệ quốc tế, đồng thời được phát triển phù hợp với bối cảnh toàn cầu hóa và đa cực hóa hiện nay.

** Trung Quốc: Quyền lực thể chế và năng lực kiến tạo trật tự **

** Trung Quốc ** không chỉ là cường quốc kinh tế mà còn ngày càng khẳng định vai trò trung tâm quyền lực chính trị có khả năng tham gia kiến tạo trật tự quốc tế. 

Nền tảng ảnh hưởng chính trị của Trung Quốc nằm ở mô hình thể chế tập trung, ổn định và có tính liên tục cao dưới sự lãnh đạo của Đảng Cộng sản Trung Quốc, cho phép theo đuổi các chiến lược quốc gia dài hạn trong các lĩnh vực then chốt như quân sự, năng lượng, công nghệ và mở rộng ảnh hưởng thể chế. 

![](image/card_6/tập cận bình cùng cờ đcs.jpg)

Trên bình diện quốc tế, Trung Quốc chủ động tham gia và tái cấu trúc các cơ chế đa phương như BRICS, AIIB, đồng thời thúc đẩy Sáng kiến Vành đai và Con đường, qua đó mở rộng ảnh hưởng thể chế và không gian chính trị cho các quốc gia ngoài phương Tây.Lập trường đề cao chủ quyền, phát triển bình đẳng và đa dạng mô hình phát triển giúp Trung Quốc thu hút sự ủng hộ từ nhiều nước đang phát triển.

![](image/card_6/Brics.jpg)

    ** Triều Tiên: Quyền lực răn đe và ảnh hưởng chính trị phi đối xứng trong trật tự quốc tế **

        Triều Tiên là một trường hợp đặc biệt khi ảnh hưởng chính trị không xuất phát từ tiềm lực kinh tế hay vị thế thể chế, mà từ năng lực răn đe chiến lược.Trong điều kiện bị trừng phạt và bao vây, mô hình quyền lực tập trung cao độ cho phép Triều Tiên duy trì ổn định nội bộ và theo đuổi nhất quán mục tiêu an ninh sinh tồn.

![](image/card_6/Kim Jong Un nắm quyền lực tuyệt đối.jpg)

Trên trường quốc tế, chương trình hạt nhân và tên lửa được sử dụng như công cụ răn đe và mặc cả chính trị, buộc các cường quốc phải điều chỉnh chính sách, từ đó gián tiếp nâng cao vị thế chính trị của Triều Tiên. 

![](image/card_6/hwangsong.jpg)

Dù không tìm cách kiến tạo trật tự mới, chiến lược tạo bất định chiến lược đã giúp Triều Tiên trở thành một biến số an ninh lâu dài tại Đông Bắc Á.Mô hình này phản ánh sự vận dụng đặc thù tư tưởng Marx–Lenin kết hợp với tự lực tự cường, trong đó quyền lực Nhà nước được đặt ở vị trí tuyệt đối để bảo vệ sự tồn tại của chế độ.`
                        },
                        {
                            title: "3. Vai trò ngoại giao của các quốc gia xã hội chủ nghĩa trong trật tự quốc tế đương đại",
                            image: null,
                            content: `Trong bối cảnh đa cực hóa và cạnh tranh chiến lược gia tăng, ngoại giao của các quốc gia xã hội chủ nghĩa ngày càng đa dạng, phản ánh sự khác biệt về vị thế và mục tiêu chiến lược. 

Việt Nam, Trung Quốc và Triều Tiên đại diện cho ba mô hình ngoại giao tiêu biểu:

### ** a) Việt Nam: Ngoại giao đa phương, nhân đạo và uy tín quốc tế **

    Ngoại giao Việt Nam nổi bật với đường lối đa phương hóa, kết hợp ngoại giao nhà nước, ngoại giao nhân dân và ngoại giao quốc phòng.

Việt Nam tích cực tham gia Liên Hợp Quốc, ASEAN và các diễn đàn đa phương, đặc biệt thông qua ngoại giao nhân đạo và gìn giữ hòa bình. 
![](image/card_6/quân đội VN tham gia cứu trợ + tham gia lực lượng gìn giữ hòa bình Liên Hợp Quốc.jpg)
Việc cử lực lượng cứu hộ, quân y hỗ trợ các quốc gia chịu thiên tai tại Lào, Campuchia, Indonesia và Thổ Nhĩ Kỳ, cùng với tham gia lực lượng gìn giữ hòa bình Liên Hợp Quốc tại châu Phi, đã tạo dựng uy tín thực chất dựa trên hành động và trách nhiệm.

 Cách tiếp cận này giúp Việt Nam mở rộng ảnh hưởng ngoại giao vượt lên trên quy mô kinh tế và quân sự, khẳng định hình ảnh một quốc gia yêu chuộng hòa bình và có năng lực đóng góp cho các vấn đề toàn cầu.

### ** b) Trung Quốc: Ngoại giao thể chế và năng lực định hình trật tự quốc tế **

    Ngoại giao Trung Quốc phản ánh sự chuyển dịch từ hội nhập sang kiến tạo trật tự, gắn với sự trỗi dậy toàn diện của quốc gia này.Hệ thống chính trị ổn định cho phép Trung Quốc triển khai các chiến lược ngoại giao dài hạn, nhất quán, đặc biệt trong việc mở rộng quan hệ với thế giới đang phát triển và thúc đẩy hợp tác.
![](image/card_6/Trung Quốc ở G20.png)
 Thông qua các cơ chế như BRICS, SCO, G20.Trung Quốc thúc đẩy quan điểm về trật tự đa cực, bình đẳng và phản đối áp đặt mô hình chính trị từ bên ngoài.Đồng thời, việc tham gia điều phối các vấn đề khu vực, đóng góp cho gìn giữ hòa bình và đề xuất các sáng kiến an ninh – phát triển toàn cầu cho thấy tham vọng nâng tầm từ “người tham gia” lên “người kiến tạo” trong môi trường ngoại giao quốc tế.

### ** c) Triều Tiên: Ngoại giao răn đe và quản lý khủng hoảng trong môi trường bị bao vây **

    Ngoại giao Triều Tiên được hình thành trong bối cảnh bị cô lập và áp lực an ninh cao, với mục tiêu cốt lõi là bảo đảm sự tồn tại của chế độ.Đặc trưng của mô hình này là sự kết hợp giữa răn đe quân sự và đàm phán chính trị, sử dụng khủng hoảng như công cụ tạo đòn bẩy ngoại giao. 
![](image/card_6/Kim Jong Un bắt tay Hàn.jpg)
![](image/card_6/Kim Jong Un bắt tay Nga.webp)
![](image/card_6/Kim Jong Un bắt tay TQ .webp)
Ngoại giao song phương và tiếp xúc chọn lọc được ưu tiên nhằm tối đa hóa lợi ích trong đàm phán, phản ánh tư duy sinh tồn trong chính sách đối ngoại.Dù không đóng vai trò kiến tạo trật tự, Triều Tiên vẫn là một biến số chiến lược quan trọng, làm gia tăng tính bất định của an ninh khu vực Đông Bắc Á.`
                        },
                        {
                            title: "4. Kết luận",
                            image: null,
                            content: `Phân tích cho thấy, ảnh hưởng chính trị – ngoại giao của các quốc gia xã hội chủ nghĩa trong trật tự quốc tế đương đại không còn dựa trên đối đầu ý thức hệ, mà thể hiện thông qua khả năng bảo vệ quyền tự chủ chiến lược và thích ứng linh hoạt với cấu trúc quyền lực đa cực.Điều góp phần làm trật tự quốc tế trở nên đa trung tâm, phức tạp và linh hoạt hơn, đồng thời cho thấy chủ nghĩa Marx–Lenin vẫn giữ ý nghĩa thực tiễn như một nền tảng tư duy được vận dụng linh hoạt trong quan hệ quốc tế hiện đại.`
                        }
                    ]
                },
                {
                    id: "6-3",
                    year: "Hiện đại",
                    title: "Ảnh hưởng xã hội: Con người là trung tâm",
                    position: "above",
                    offsetY: 12,
                    image: "image/cover/node_cover/card_6_cover/ChatGPT Image 05_21_16 5 thg 2, 2026.png",
                    sections: [
                        {
                            title: "1. Bối cảnh hình thành và tranh luận về mô hình xã hội xã hội chủ nghĩa trong thời kỳ hậu Chiến tranh Lạnh",
                            image: null,
                            content: `Sau sự sụp đổ của Liên Xô và các nước xã hội chủ nghĩa Đông Âu đầu thập niên 1990, mô hình xã hội xã hội chủ nghĩa từng bị nhiều học giả và lực lượng chính trị phương Tây cho là đã “lỗi thời” hoặc “không còn khả năng tồn tại”. Tuy nhiên, thực tiễn lịch sử cho thấy chủ nghĩa xã hội không chấm dứt, mà bước vào giai đoạn điều chỉnh, thích nghi và tái cấu trúc để phù hợp với bối cảnh toàn cầu hóa và kinh tế tri thức.

Trong bối cảnh đó, các quốc gia xã hội chủ nghĩa còn tồn tại đã từng bước hình thành mô hình xã hội xã hội chủ nghĩa hiện đại, trong đó nhấn mạnh phát triển kinh tế đi đôi với tiến bộ và công bằng xã hội, lấy con người làm trung tâm thay vì chạy theo lợi nhuận thuần túy.`
                        },
                        {
                            title: "2. Đặc trưng cốt lõi của mô hình xã hội xã hội chủ nghĩa hiện đại",
                            image: null,
                            content: `Từ thực tiễn các nước xã hội chủ nghĩa, có thể khái quát một số đặc trưng cơ bản của mô hình xã hội xã hội chủ nghĩa trong thời kỳ hiện đại:

- ** Con người là mục tiêu tối thượng của phát triển **, không coi tăng trưởng kinh tế là đích đến cuối cùng mà là phương tiện để nâng cao chất lượng sống.  
- ** Nhà nước giữ vai trò chủ đạo trong bảo đảm an sinh xã hội **, đặc biệt trong các lĩnh vực thiết yếu như giáo dục, y tế, bảo hiểm xã hội.  
- ** Kết hợp linh hoạt giữa cơ chế thị trường và định hướng xã hội **, cho phép khai thác hiệu quả các nguồn lực kinh tế nhưng vẫn kiểm soát các hệ quả tiêu cực của phân hóa giàu nghèo.  
- ** Đề cao công bằng xã hội và đoàn kết quốc tế **, coi đây là giá trị nền tảng của mô hình phát triển xã hội chủ nghĩa.

Những đặc trưng này tạo nên sự khác biệt căn bản giữa mô hình xã hội xã hội chủ nghĩa và mô hình xã hội tư bản chủ nghĩa, vốn đặt lợi nhuận và tích lũy tư bản làm trung tâm.`
                        },
                        {
                            title: "3. Ảnh hưởng thực tiễn thông qua các mô hình tiêu biểu",
                            image: null,
                            content: `3.1.Trung Quốc: Phát triển kinh tế gắn với xóa đói giảm nghèo và an sinh xã hội

Trung Quốc là ví dụ điển hình cho khả năng thích ứng và vận dụng sáng tạo mô hình xã hội xã hội chủ nghĩa trong điều kiện mới.Từ sau cải cách mở cửa, đặc biệt giai đoạn từ năm 2012 đến nay, Trung Quốc đạt được tốc độ tăng trưởng kinh tế cao và ổn định, với GDP tăng từ khoảng 8 nghìn tỷ USD(2011) lên hơn 16 nghìn tỷ USD(2021).

Điểm nổi bật của mô hình xã hội Trung Quốc không chỉ nằm ở tăng trưởng kinh tế, mà ở thành tựu xóa đói giảm nghèo mang tính lịch sử.Trong vòng một thập niên, gần 100 triệu người dân đã thoát nghèo, giúp Trung Quốc xóa bỏ tình trạng nghèo tuyệt đối trên phạm vi toàn quốc.Song song với đó, hệ thống an sinh xã hội được mở rộng nhanh chóng: bảo hiểm y tế cơ bản bao phủ hơn 1, 3 tỷ người dân, bảo hiểm hưu trí xã hội tiếp cận khoảng 900 triệu người.
![](image/card_6/xóa đói giảm nghèo ở TQ.jpg)
Thực tiễn này cho thấy mô hình xã hội xã hội chủ nghĩa có khả năng kết hợp hiệu quả giữa tăng trưởng kinh tế và cải thiện phúc lợi xã hội – điều mà nhiều quốc gia tư bản phát triển vẫn gặp khó khăn trong bối cảnh bất bình đẳng ngày càng gia tăng.

3.2. Cuba: Mô hình xã hội lấy phúc lợi con người làm trung tâm

Trong điều kiện bị bao vây, cấm vận kéo dài và nguồn lực kinh tế hạn chế, Cuba vẫn duy trì được một mô hình xã hội mang đậm bản chất nhân văn của chủ nghĩa xã hội.Nhà nước Cuba bảo đảm quyền tiếp cận giáo dục và y tế miễn phí cho toàn dân, coi đây là quyền cơ bản của con người chứ không phải hàng hóa.
![](image/card_6/thumb_660_156b923e-ef42-421e-91df-bbae9ae76809.jpg)
Về giáo dục, Cuba đã xóa mù chữ gần như hoàn toàn, với tỷ lệ mù chữ chỉ còn khoảng 0, 2 % dân số.Quốc gia này được UNESCO công nhận là nước đầu tiên ở Mỹ Latinh hoàn thành mục tiêu “Giáo dục cho mọi người”, đồng thời có hệ thống đào tạo đại học và sau đại học được đánh giá cao trong khu vực.

Trong lĩnh vực y tế, Cuba sở hữu tỷ lệ bác sĩ trên đầu người thuộc nhóm cao nhất thế giới(khoảng 1 bác sĩ / 150 người), với toàn bộ dịch vụ y tế cơ bản được cung cấp miễn phí.Đặc biệt, mô hình y tế Cuba còn mang tính quốc tế hóa, thông qua các hoạt động hỗ trợ nhân đạo, cử bác sĩ sang nhiều quốc gia đang phát triển – thể hiện rõ tinh thần đoàn kết quốc tế, một giá trị cốt lõi của tư tưởng Mác – Lênin.`
                        },
                        {
                            title: "4. Nhận xét khái quát",
                            image: null,
                            content: `Có thể khẳng định rằng, trong thời kỳ hiện đại, các nước xã hội chủ nghĩa đã tạo ra ảnh hưởng rõ nét về mô hình xã hội, thông qua việc nhấn mạnh phát triển vì con người, bảo đảm công bằng xã hội và đề cao trách nhiệm của nhà nước đối với phúc lợi cộng đồng.Dù còn tồn tại những hạn chế và thách thức, mô hình xã hội xã hội chủ nghĩa đã chứng minh được tính thực tiễn và giá trị nhân văn sâu sắc, đồng thời trở thành nguồn tham khảo quan trọng cho quá trình tìm kiếm những con đường phát triển bền vững và công bằng hơn của nhân loại.`
                        }
                    ]
                }

            ]
        },
    ],

    // ==========================================
    // Legacy nodes (for backward compatibility)
    // Đây là các node hiển thị trên timeline 3D tổng quan
    // ==========================================
    nodes: [
        { id: 1, label: "Ra đời", year: "1840s-1890s", desc: "Sự ra đời của chủ nghĩa Marx", x: -200, position: "above", offsetY: 40, image: null, color: 0xFF6B6B },
        { id: 2, label: "Thực tiễn", year: "1900s-1920s", desc: "Từ lý luận đến thực tiễn", x: -120, position: "below", offsetY: 45, image: null, color: 0x4ECDC4 },
        { id: 3, label: "Củng cố", year: "1920s-1945", desc: "Củng cố mô hình XHCN", x: -40, position: "above", offsetY: 50, image: null, color: 0xFFE66D },
        { id: 4, label: "Mở rộng", year: "1947-1970s", desc: "Mở rộng hệ thống XHCN", x: 40, position: "below", offsetY: 55, image: null, color: 0x95E1D3 },
        { id: 5, label: "Tái định hình", year: "1980s-2000s", desc: "Khủng hoảng và đổi mới", x: 120, position: "above", offsetY: 45, image: null, color: 0xF38181 },
        { id: 6, label: "Đương đại", year: "2000s-nay", desc: "Tác động đương đại", x: 200, position: "below", offsetY: 50, image: null, color: 0xAA96DA }
    ],

    // Các đường nối giữa các mốc thời gian chính để thể hiện tiến trình lịch sử liên tục
    connections: [
        { from: 1, to: 2 },
        { from: 2, to: 3 },
        { from: 3, to: 4 },
        { from: 4, to: 5 },
        { from: 5, to: 6 }
    ]
};
