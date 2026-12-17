import type { StageId } from './curriculum';

export type GlossaryCategory = 'basics' | 'layers' | 'yolo-geo' | 'crnn-data';

export interface GlossaryTerm {
  id: string;
  term: string;
  fullName: string;
  category: GlossaryCategory;
  categoryLabel: string;
  plainMeaning: string;
  analogy: string;
  usedInStage: StageId;
  usedInLabel: string;
}

export interface CorePillar {
  id: string;
  index: string;
  name: string;
  tagline: string;
  problemSolved: string;
  howItWorks: string;
  analogy: string;
  keyWords: string[];
  linkedStage: StageId;
  linkedStageLabel: string;
}

export const CORE_PILLARS: CorePillar[] = [
  {
    id: 'cnn',
    index: '01',
    name: 'CNN — Mạng nơ-ron tích chập (Convolutional Neural Network)',
    tagline: 'Đôi mắt của máy tính giúp hiểu hình ảnh từ nét nhỏ đến vật thể hoàn chỉnh',
    problemSolved:
      'Nếu đưa thẳng hàng triệu con số pixel vào công thức thông thường, máy tính không biết hai pixel nằm cạnh nhau tạo thành nét gạch hay vòng tròn. CNN sinh ra để giữ nguyên cấu trúc không gian 2D của bức ảnh.',
    howItWorks:
      'CNN xếp chồng nhiều tầng lặp lại: Conv (quét tìm đặc trưng) → BN (cân bằng số) → ReLU (lọc tín hiệu dương) → Pooling (thu gọn ảnh). Tầng đầu phát hiện các nét thẳng/cong cơ bản; tầng giữa ghép thành góc vuông, vòng số; tầng sâu nhận ra hẳn chữ số hay cả tấm biển số.',
    analogy:
      'Giống cách trẻ nhỏ học nhận mặt chữ: đầu tiên nhìn nét sổ thẳng, nét móc cong; rồi ghép thành chữ cái "A", "2"; sau đó nhìn lướt là nhận ra cả dãy biển số.',
    keyWords: ['Conv (Tích chập)', 'BN (Chuẩn hóa)', 'ReLU (Kích hoạt)', 'Pooling (Gom nhóm)', 'Feature Map'],
    linkedStage: 'stage3',
    linkedStageLabel: 'Xem 5 CNN Blocks ở Slide 03',
  },
  {
    id: 'yolo',
    index: '02',
    name: 'YOLO & YOLOv8n-pose — Phát hiện vật thể & 4 điểm góc chỉ trong 1 lần nhìn',
    tagline: 'You Only Look Once: Tìm biển số ở đâu và chấm luôn 4 góc siêu nhanh',
    problemSolved:
      'Một bức ảnh đường phố rất rộng, biển số xe máy chỉ chiếm một góc nhỏ và có thể bị nghiêng. Các cách cũ phải quét hàng nghìn khung cửa sổ rất chậm và chỉ vẽ được hình chữ nhật đứng thẳng.',
    howItWorks:
      'YOLO chia ảnh thành lưới ô (P3: 112×112, P4: 56×56, P5: 28×28) rồi chạy MỘT lượt duy nhất qua 3 phần: Backbone (nhìn ảnh lấy đặc trưng), Neck PAN-FPN (trộn thông tin xa & gần), Head (xuất khung "Bienso" + 4 tọa độ góc [TL, TR, BR, BL]). Chữ "n" là bản Nano siêu nhẹ, còn "-pose" là khả năng chấm thêm các điểm mốc (keypoints).',
    analogy:
      'Như một trọng tài liếc mắt đúng một lần là chỉ ngay "biển số ở kia" đồng thời dùng 4 chiếc ghim đánh dấu chính xác 4 góc của tấm biển.',
    keyWords: ['Letterbox 896×896', 'Backbone CSPDarknet', 'Neck PAN-FPN', 'Keypoints (4 góc)', 'NMS & conf ≥ 0.4'],
    linkedStage: 'stage1',
    linkedStageLabel: 'Xem mô hình YOLOv8n-pose (Slide 01)',
  },
  {
    id: 'homography',
    index: '03',
    name: 'Thuật toán bẻ phẳng (Homography — Biến đổi phối cảnh 4 điểm)',
    tagline: 'Biến tấm biển số chụp nghiêng hình thang thành ảnh phẳng vuông vức nhìn trực diện',
    problemSolved:
      'Camera giao thông thường gắn trên cao hoặc lệch bên lề đường, nên biển số trong ảnh bị méo xiên (cạnh gần dài hơn cạnh xa). Nếu đưa thẳng ảnh méo vào đọc chữ, máy rất dễ nhầm chữ hoặc cắt lệch dòng.',
    howItWorks:
      'Vì biển số là một mặt phẳng cứng, chỉ cần biết vị trí 4 góc méo (P_src) và 4 góc hình chữ nhật đích (P_dst), toán học cho phép giải ra một ma trận 3×3 gọi là Homography H (bằng phương pháp DLT/SVD). Hàm cv2.warpPerspective dùng ma trận H này để ánh xạ ngược từng pixel và nội suy song tuyến tính (bilinear) tạo ra tấm ảnh phẳng I_rect.',
    analogy:
      'Giống tính năng "Scan tài liệu" trên điện thoại: bạn chụp tờ giấy từ góc xiên trên bàn, bấm chọn 4 góc giấy, ứng dụng lập tức bẻ phẳng tờ giấy vuông vắn như máy scan.',
    keyWords: ['Nới lề 6%', 'Ma trận H (3×3, 8 DoF)', 'DLT / SVD', 'cv2.warpPerspective', 'Nội suy Bilinear'],
    linkedStage: 'stage2',
    linkedStageLabel: 'Xem mô hình Homography (Slide 02)',
  },
  {
    id: 'crnn-ctc',
    index: '04',
    name: 'CRNN + BiGRU + CTC — Đọc trọn chuỗi ký tự không cần cắt từng chữ',
    tagline: 'Kết hợp mắt nhìn ảnh (CNN) + trí nhớ chuỗi hai chiều (BiGRU) + bộ căn chỉnh tự động (CTC)',
    problemSolved:
      'Cách đọc biển số cổ điển phải cắt riêng từng chữ cái một (chữ "2", chữ "9", dấu "-"...) rồi nhận dạng từng mảnh. Chỉ cần biển mờ, dính bùn hoặc có ốc vít nối hai chữ với nhau là bước cắt chữ hỏng ngay.',
    howItWorks:
      'CRNN không cắt chữ! 5 khối CNN biến dòng ảnh 32×128 thành 32 lát dọc từ trái sang phải. Sau đó 2 lớp BiGRU đọc chuỗi 32 lát theo cả hai chiều (trái→phải và phải→trái) để hiểu ngữ cảnh. Cuối cùng CTC dùng ký hiệu rỗng đặc biệt gọi là blank (ε) để tự động gộp các lát lặp và xuất ra chuỗi sạch như "29-A2" hay "8888".',
    analogy:
      'Như mắt người đọc một dòng chữ liền mạch: bạn không lấy kéo cắt từng chữ cái ra để đọc, mà lướt mắt từ trái sang phải, dựa vào ngữ cảnh các chữ xung quanh để nhận ra cả biển số kể cả khi có chữ hơi mờ.',
    keyWords: ['Pool(2,1) giữ W=32', 'Map-to-Sequence', 'BiGRU 2 lớp', '39 lớp (38 ký tự + blank)', 'CTC Greedy Decode'],
    linkedStage: 'stage3',
    linkedStageLabel: 'Xem mô hình CRNN + CTC (Slide 03)',
  },
  {
    id: 'data-onnx',
    index: '05',
    name: 'Huấn luyện, Chống rò rỉ dữ liệu (dHash) & Triển khai ONNX',
    tagline: 'Cách dạy mô hình công bằng, không "lộ đề thi" và đóng gói chạy nhanh ngoài thực tế',
    problemSolved:
      'Một mô hình có thể đạt điểm rất cao trên máy thí nghiệm nhưng chạy tệ ngoài đường nếu ta vô tình để ảnh cùng một chiếc xe xuất hiện ở cả tập học (Train) lẫn tập kiểm tra (Test) — gọi là rò rỉ dữ liệu (Data Leakage).',
    howItWorks:
      'Dữ liệu chia 3 phần: Train (học), Val (thi thử tinh chỉnh), Test (thi thật chấm điểm). Để đạt 0% rò rỉ, hệ thống gom mọi ảnh cùng mã biển số VÀ mọi cặp ảnh gần giống nhau (so bằng mã vân tay ảnh 64-bit dHash ≤ 25) vào chung một tập. Sau khi huấn luyện xong, mô hình được xuất sang định dạng ONNX (như plate_ocr_line.onnx) để chạy siêu nhẹ, không phụ thuộc công cụ huấn luyện cồng kềnh.',
    analogy:
      'Train là sách bài tập ôn ở nhà, Val là đề thi thử, Test là đề thi tốt nghiệp. Chống rò rỉ bằng dHash giống kiểm duyệt đề thi để chắc chắn không có câu nào trùng y hệt sách ôn!',
    keyWords: ['Train / Val / Test', 'Ảnh nền âm (512 ảnh)', 'Data Leakage', 'dHash ≤ 25', 'ONNX'],
    linkedStage: 'stage4',
    linkedStageLabel: 'Xem dữ liệu & chống rò rỉ (Slide 04)',
  },
];

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  // Cơ bản CV
  {
    id: 'g-pixel',
    term: 'Pixel & RGB / Grayscale',
    fullName: 'Điểm ảnh · Ảnh màu 3 kênh & Ảnh xám 1 kênh',
    category: 'basics',
    categoryLabel: 'Cơ bản CV',
    plainMeaning:
      'Mỗi bức ảnh là một lưới ô vuông nhỏ gọi là pixel. Ảnh màu RGB có 3 lớp số (Đỏ, Xanh lá, Xanh dương), mỗi ô từ 0 (tối đen) đến 255 (sáng nhất). Ảnh xám (Grayscale) chỉ có 1 lớp độ sáng duy nhất.',
    analogy: 'Ảnh màu giống 3 tờ giấy bóng kính màu đỏ-lục-lam chồng lên nhau; ảnh xám giống ảnh đen trắng chỉ đo sáng-tối.',
    usedInStage: 'stage1',
    usedInLabel: 'Slide 01 & 02',
  },
  {
    id: 'g-tensor',
    term: 'Tensor (B, C, H, W)',
    fullName: 'Mảng số nhiều chiều trong Deep Learning',
    category: 'basics',
    categoryLabel: 'Cơ bản CV',
    plainMeaning:
      'Cách máy tính đóng gói ảnh thành khối số 4 chiều: B (Batch — số lượng ảnh xử lý cùng lúc), C (Channels — số kênh/độ sâu đặc trưng), H (Height — chiều cao), W (Width — chiều rộng). Ví dụ (1, 3, 896, 896) là 1 ảnh màu 3 kênh cỡ 896×896.',
    analogy: 'Giống một chồng hồ sơ: B là số tập hồ sơ, C là số trang trong mỗi tập, còn H×W là kích thước từng trang giấy.',
    usedInStage: 'stage1',
    usedInLabel: 'Slide 01, 02 & 03',
  },
  {
    id: 'g-norm',
    term: 'Chuẩn hóa [0, 1] và [-1, 1]',
    fullName: 'Normalization — Đưa số pixel về thang nhỏ ổn định',
    category: 'basics',
    categoryLabel: 'Cơ bản CV',
    plainMeaning:
      'Số pixel gốc từ 0–255 khá lớn và dễ làm phép tính trong mạng bị lệch. Chia cho 255 sẽ đưa về [0, 1] (dùng ở YOLOv8n-pose); trừ 0.5 rồi chia 0.5 sẽ đưa về [-1, 1] cân đối quanh 0 (dùng ở CRNN).',
    analogy: 'Giống quy đổi mọi thang điểm (100, 255) về thang chuẩn [0, 1] hoặc [-1, 1] trước khi cộng trừ.',
    usedInStage: 'stage2',
    usedInLabel: 'Slide 01 & 02',
  },
  {
    id: 'g-letterbox',
    term: 'Letterbox & Padding = 114',
    fullName: 'Co ảnh giữ nguyên tỷ lệ và chèn viền xám',
    category: 'basics',
    categoryLabel: 'Cơ bản CV',
    plainMeaning:
      'Khi ảnh gốc là hình chữ nhật (ví dụ 1920×1080) nhưng mô hình cần ảnh vuông 896×896, Letterbox thu nhỏ đều hai cạnh để không méo hình rồi điền viền xám có giá trị 114 vào khoảng trống còn lại.',
    analogy: 'Giống xem phim màn ảnh rộng trên TV vuông có hai dải viền xám trên dưới để nhân vật không bị kéo dẹt.',
    usedInStage: 'stage1',
    usedInLabel: 'Slide 01',
  },

  // Các lớp mạng (Layers)
  {
    id: 'g-conv',
    term: 'Conv (3×3, p=1, s=2)',
    fullName: 'Convolution — Lớp tích chập trích xuất đặc trưng',
    category: 'layers',
    categoryLabel: 'Các lớp mạng',
    plainMeaning:
      'Dùng các bộ lọc nhỏ (thường cỡ 3×3) trượt khắp ảnh, nhân từng ô rồi cộng lại để phát hiện nét cạnh, góc, hình dạng. "p=1" là padding thêm 1 viền 0 để giữ nguyên kích thước; "s=2" là bước nhảy stride 2 làm giảm một nửa kích thước ảnh.',
    analogy: 'Như cây kính lúp 3×3 quét từng ô trên ảnh để tìm xem chỗ nào có nét gạch ngang, nét cong hay góc vuông.',
    usedInStage: 'stage3',
    usedInLabel: 'Slide 01 & 03',
  },
  {
    id: 'g-bn',
    term: 'BN (BatchNorm)',
    fullName: 'Batch Normalization — Chuẩn hóa theo lô',
    category: 'layers',
    categoryLabel: 'Các lớp mạng',
    plainMeaning:
      'Đặt ngay sau lớp Conv để đưa các giá trị đầu ra về phân bố ổn định (trung bình ~0, phương sai ~1). Giúp mô hình học nhanh hơn nhiều và ít bị ảnh hưởng khi ảnh biển số lúc quá sáng, lúc quá tối.',
    analogy: 'Giống bộ ổn áp điện trong nhà: dù dòng điện bên ngoài lúc mạnh lúc yếu, đi qua ổn áp luôn ra đúng mức chuẩn.',
    usedInStage: 'stage3',
    usedInLabel: 'Slide 01 & 03',
  },
  {
    id: 'g-relu',
    term: 'ReLU',
    fullName: 'Rectified Linear Unit — Hàm kích hoạt f(x) = max(0, x)',
    category: 'layers',
    categoryLabel: 'Các lớp mạng',
    plainMeaning:
      'Hàm siêu đơn giản đặt sau BN: nếu con số nhỏ hơn 0 thì gán bằng 0, nếu lớn hơn 0 thì giữ nguyên. Nếu không có bước phi tuyến tính như ReLU, xếp chồng 100 lớp Conv cũng chỉ tương đương 1 phép nhân thẳng, không học được hình dạng chữ phức tạp.',
    analogy: 'Giống van một chiều: chỉ cho tín hiệu dương (có đặc trưng) đi qua, chặn toàn bộ tín hiệu âm (nhiễu).',
    usedInStage: 'stage3',
    usedInLabel: 'Slide 03',
  },
  {
    id: 'g-pool',
    term: 'Pool(2,2) & Pool(2,1)',
    fullName: 'Max Pooling — Gộp lấy giá trị lớn nhất để thu gọn kích thước',
    category: 'layers',
    categoryLabel: 'Các lớp mạng',
    plainMeaning:
      'Pool(2,2) nhìn mỗi ô vuông 2×2 và giữ lại số lớn nhất → giảm một nửa cả chiều cao H lẫn chiều rộng W. Riêng Pool(2,1) trong Block 4 & 5 của CRNN chỉ nhìn ô dọc 2×1 → giảm nửa chiều cao H nhưng GIỮ NGUYÊN chiều rộng W = 32 để đọc từng chữ từ trái sang phải.',
    analogy: 'Pool(2,2) thu nhỏ đều cả bức ảnh; Pool(2,1) chỉ ép dẹt chiều cao dòng chữ mà không làm dính các chữ ngang.',
    usedInStage: 'stage3',
    usedInLabel: 'Slide 03',
  },
  {
    id: 'g-linear',
    term: 'Linear (FC) & Permute / Reshape',
    fullName: 'Fully Connected Layer & Đổi thứ tự trục Tensor',
    category: 'layers',
    categoryLabel: 'Các lớp mạng',
    plainMeaning:
      'Permute đổi vị trí các chiều của khối số (ví dụ đưa chiều rộng W=32 lên làm trục thời gian); Reshape gộp các chiều lại (192×2 = 384). Linear (FC — kết nối đầy đủ) nhân ma trận để đổi số chiều vector (ví dụ 384→128 hoặc 256→39 lớp ký tự).',
    analogy: 'Permute giống xoay chiều cuốn sổ từ ngang sang dọc; Linear giống bảng quy đổi điểm từ 256 tiêu chí thành điểm của 39 chữ cái.',
    usedInStage: 'stage3',
    usedInLabel: 'Slide 03',
  },

  // YOLO & Hình học
  {
    id: 'g-backbone',
    term: 'Backbone, C2f, SPPF & PAN-FPN',
    fullName: 'Bộ khung trích xuất đặc trưng đa tỷ lệ của YOLOv8',
    category: 'yolo-geo',
    categoryLabel: 'YOLO & Hình học',
    plainMeaning:
      'Backbone (CSPDarknet) là thân mạng chính rút trích đặc trưng ảnh qua các khối C2f nhẹ và hiệu quả; SPPF (Pool 5×5) mở rộng tầm nhìn ở tầng sâu P5. Neck PAN-FPN trộn chéo 2 chiều giữa P3 (biển nhỏ), P4 (vừa) và P5 (lớn).',
    analogy: 'Backbone là mắt nhìn, SPPF giúp nhìn bao quát cả đuôi xe, còn PAN-FPN là bộ điều phối kết hợp giữa tầm nhìn xa và độ nét cận cảnh.',
    usedInStage: 'stage1',
    usedInLabel: 'Slide 01',
  },
  {
    id: 'g-head-loss',
    term: 'Decoupled Head · CIoU, DFL, BCE, OKS/L2',
    fullName: 'Đầu dự đoán tách nhánh và các hàm đo sai số (Loss) khi học',
    category: 'yolo-geo',
    categoryLabel: 'YOLO & Hình học',
    plainMeaning:
      'Loss là thước đo "mô hình đoán sai bao nhiêu" để tự sửa trọng số lúc học. Nhánh Box/Cls dùng CIoU + DFL (sửa khung hình chữ nhật) và BCE (sửa xác suất đúng là "Bienso"). Nhánh Keypoint dùng OKS / L2 (đo khoảng cách giữa 4 góc dự đoán và 4 góc thật).',
    analogy: 'Loss giống điểm chấm bài của thầy giáo: sai càng nhiều Loss càng cao, mô hình tự điều chỉnh để lần sau điểm phạt nhỏ nhất.',
    usedInStage: 'stage1',
    usedInLabel: 'Slide 01',
  },
  {
    id: 'g-nms',
    term: 'conf ≥ 0.4, IoU & NMS',
    fullName: 'Ngưỡng tin cậy & Loại bỏ khung trùng lặp (Non-Maximum Suppression)',
    category: 'yolo-geo',
    categoryLabel: 'YOLO & Hình học',
    plainMeaning:
      'YOLO thường vẽ ra vài khung hơi lệch nhau trên cùng một biển số. Đầu tiên bỏ mọi khung yếu (conf < 0.4). Tiếp theo tính độ chồng lấn (IoU — diện tích giao chia diện tích hợp): nếu hai khung đè lên nhau nhiều, NMS giữ lại khung có điểm conf cao nhất và xóa khung thừa.',
    analogy: 'Như khi 5 người cùng khoanh một đáp án hơi lệch nhau, NMS chỉ giữ lại nét khoanh tự tin nhất (0.98) và tẩy các nét trùng.',
    usedInStage: 'stage1',
    usedInLabel: 'Slide 01',
  },
  {
    id: 'g-homography',
    term: 'Homography H · DLT / SVD · Bilinear',
    fullName: 'Phép chiếu phẳng 4 điểm & Nội suy song tuyến tính',
    category: 'yolo-geo',
    categoryLabel: 'YOLO & Hình học',
    plainMeaning:
      'Homography là ma trận 3×3 (8 bậc tự do, h₃₃=1) mô tả phép biến đổi giữa hai góc nhìn của cùng một mặt phẳng. Dùng 4 cặp điểm góc lập hệ A·h=0 và giải bằng DLT/SVD. Khi tạo ảnh phẳng (cv2.warpPerspective), nội suy Bilinear pha màu mượt từ 4 pixel lân cận để nét chữ không bị răng cưa.',
    analogy: 'DLT/SVD là phép giải phương trình tìm công thức bẻ phẳng; Bilinear là kỹ thuật tô màu mượt cho các điểm ảnh mới.',
    usedInStage: 'stage2',
    usedInLabel: 'Slide 02',
  },

  // CRNN & Dữ liệu
  {
    id: 'g-bigru',
    term: 'BiGRU (2 lớp, hidden=128, dropout=0.2)',
    fullName: 'Bidirectional Gated Recurrent Unit — Mạng hồi quy 2 chiều',
    category: 'crnn-data',
    categoryLabel: 'CRNN & Dữ liệu',
    plainMeaning:
      'Mạng xử lý dữ liệu dạng chuỗi (như chữ viết theo thứ tự trái-phải). "Bi" nghĩa là đọc cả xuôi lẫn ngược rồi ghép 128 + 128 = 256 chiều ngữ cảnh. "dropout = 0.2" là tạm tắt ngẫu nhiên 20% kết nối lúc học để mô hình không học vẹt.',
    analogy: 'Đọc biển số hai lượt đi và về; nhờ thấy chữ trước và chữ sau nên dù một nét bị mờ vẫn đoán đúng.',
    usedInStage: 'stage3',
    usedInLabel: 'Slide 03',
  },
  {
    id: 'g-ctc',
    term: 'CTC Loss, Blank (ε) & Greedy Decode',
    fullName: 'Connectionist Temporal Classification — Giải mã chuỗi không cần cắt chữ',
    category: 'crnn-data',
    categoryLabel: 'CRNN & Dữ liệu',
    plainMeaning:
      'Vì mỗi dòng có 32 lát dọc nhưng biển số chỉ dài 4–6 ký tự, một chữ số sẽ lặp qua vài lát liên tiếp. CTC giải mã theo đúng 2 bước: (1) Gộp các chữ giống nhau đứng sát nhau, (2) Xóa ký hiệu rỗng blank (ε). Muốn có 2 số giống nhau đứng cạnh (như "88"), mạng chèn ε ở giữa ("8ε8").',
    analogy: 'Blank (ε) như khoảng nghỉ nhấc bút giữa hai chữ số giống hệt nhau để người đọc biết đó là hai số riêng biệt.',
    usedInStage: 'stage3',
    usedInLabel: 'Slide 03',
  },
  {
    id: 'g-onnx',
    term: 'ONNX (opset 13 / plate_ocr_line.onnx)',
    fullName: 'Open Neural Network Exchange — Định dạng mô hình mở',
    category: 'crnn-data',
    categoryLabel: 'CRNN & Dữ liệu',
    plainMeaning:
      'Sau khi huấn luyện bằng PyTorch, mô hình được xuất ra tệp .onnx chuẩn hóa. Tệp ONNX rất gọn, tối ưu tốc độ suy luận và có thể chạy trên CPU, GPU hay thiết bị nhúng mà không cần cài cả thư viện huấn luyện nặng nề.',
    analogy: 'PyTorch giống file thiết kế gốc (Photoshop/Word); xuất sang ONNX giống xuất ra file PDF chuẩn để mở nhanh ở mọi máy.',
    usedInStage: 'stage1',
    usedInLabel: 'Slide 01 & 03',
  },
  {
    id: 'g-dhash',
    term: 'Data Leakage, Ảnh nền âm & dHash ≤ 25',
    fullName: 'Rò rỉ dữ liệu, Mẫu âm tính & Băm cảm nhận 64-bit',
    category: 'crnn-data',
    categoryLabel: 'CRNN & Dữ liệu',
    plainMeaning:
      'Data Leakage là lỗi để ảnh giống nhau hoặc cùng một xe lọt vào cả Train và Test làm điểm ảo. dHash chuyển mỗi ảnh thành 64 bit (0/1) bằng cách so sánh độ sáng pixel liền kề — hai ảnh cách nhau ≤ 25 bit được gom chung 1 tập. Ảnh nền âm (512 ảnh không có biển) giúp YOLO không báo nhầm.',
    analogy: 'dHash là "mã vân tay thị giác" của bức ảnh; còn ảnh nền âm là các câu hỏi bẫy giúp mô hình biết khi nào nên trả lời "không có biển số".',
    usedInStage: 'stage4',
    usedInLabel: 'Slide 04',
  },
];
