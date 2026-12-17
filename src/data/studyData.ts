import type { StageId } from './curriculum';

export interface FlashcardItem {
  id: string;
  stageId: StageId;
  stageName: string;
  front: string;
  back: string;
  detail: string;
}

export interface QuizQuestion {
  id: string;
  stageId: StageId;
  stageName: string;
  difficulty: 'Cơ bản' | 'Hiểu sâu' | 'Thực chiến';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DefensePrompt {
  id: string;
  stageId: StageId;
  stageName: string;
  question: string;
  keyPoints: string[];
  modelAnswer: string;
}

export const FLASHCARDS: FlashcardItem[] = [
  // Stage 1
  {
    id: 'fc-1',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    front: 'Kích thước Input Tensor, chuẩn hóa pixel và giá trị padding của YOLOv8n-pose là gì?',
    back: 'X ∈ ℝ^(1 × 3 × 896 × 896), Letterbox, RGB [0, 1], Padding = 114',
    detail: 'Độ phân giải 896×896 giúp phát hiện biển xe máy nhỏ rõ hơn 640×640; padding 114 là màu xám trung tính tránh tạo biên tương phản giả.',
  },
  {
    id: 'fc-2',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    front: 'Kích thước bản đồ đặc trưng P3, P4, P5 của Backbone CSPDarknet ứng với đầu vào 896×896?',
    back: 'P3: 112×112 (stride 8) · P4: 56×56 (stride 16) · P5: 28×28 (stride 32)',
    detail: 'Công thức: 896/8 = 112 (C2f × 2), 896/16 = 56 (C2f × 2), 896/32 = 28 (C2f × 1 + SPPF Pool 5×5).',
  },
  {
    id: 'fc-3',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    front: 'Stem + C2f đầu Backbone CSPDarknet thực hiện phép biến đổi nào?',
    back: 'Conv(3 → 32, s=2) tiếp nối bởi C2f × 1 (đạt tổng stride 4)',
    detail: 'Giảm kích thước không gian xuống 224×224 nhanh chóng để tiết kiệm FLOPs cho các tầng P3, P4, P5 phía sau.',
  },
  {
    id: 'fc-4',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    front: 'Hai luồng xử lý trong Neck PAN-FPN là gì?',
    back: 'Top-Down FPN: Upsample + Concat (P5→P4→P3) và Bottom-Up PAN: Conv(s=2) + Concat (P3→P4→P5)',
    detail: 'FPN truyền ngữ nghĩa mức cao xuống bản đồ sắc nét; PAN truyền tọa độ không gian chính xác từ dưới lên.',
  },
  {
    id: 'fc-5',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    front: 'Decoupled Pose Head gồm hai nhánh nào và dùng các hàm Loss nào?',
    back: 'Box & Cls Branch: CIoU + DFL + BCE · Keypoint Branch (4 góc x, y, vis): OKS / L2 Loss',
    detail: 'Tách nhánh giúp tối ưu song song hộp "Bienso" và 4 điểm góc mà không xung đột đặc trưng.',
  },
  {
    id: 'fc-6',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    front: 'Điều kiện lọc đầu ra của Giai đoạn 1 và quy ước thứ tự 4 góc là gì?',
    back: 'Lọc conf ≥ 0.4 + NMS → Hộp "Bienso" + 4 góc chuẩn hóa [TL, TR, BR, BL]',
    detail: 'Xuất mô hình ở định dạng ONNX opset 13. Thứ tự góc thuận chiều kim đồng hồ: Top-Left, Top-Right, Bottom-Right, Bottom-Left.',
  },

  // Stage 2
  {
    id: 'fc-7',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    front: 'Tại sao phải nới lề 6% quanh tâm tứ giác trước khi tính Homography?',
    back: 'Mở rộng [TL, TR, BR, BL] thêm 6% quanh tâm để tránh mất nét ký tự sát viền khi biến đổi phối cảnh',
    detail: 'Bù trừ sai số nhỏ vài pixel từ nhánh keypoint của YOLOv8n-pose để chữ số đầu và cuối không bị cắt cụt.',
  },
  {
    id: 'fc-8',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    front: 'Ma trận Homography H có kích thước, số bậc tự do và cách giải như thế nào?',
    back: 'H ∈ ℝ^(3×3), 8 bậc tự do (chuẩn hóa h33 = 1), giải hệ A·h = 0 từ 4 cặp điểm bằng DLT / phân rã SVD',
    detail: '4 cặp điểm tương ứng P_src ↔ P_dst tạo đúng 8 phương trình tuyến tính độc lập xác định duy nhất H.',
  },
  {
    id: 'fc-9',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    front: 'Bước biến đổi phối cảnh sử dụng kỹ thuật ánh xạ, nội suy và hàm OpenCV nào?',
    back: 'Ánh xạ ngược (u, v)ᵀ ~ H · (x, y, 1)ᵀ + Nội suy song tuyến tính (bilinear) + cv2.warpPerspective → I_rect',
    detail: 'Ánh xạ ngược kết hợp nội suy bilinear tránh tạo lỗ hổng pixel đen và giữ mượt nét ký tự.',
  },
  {
    id: 'fc-10',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    front: 'Tách dòng thích ứng khắc phục nhược điểm gì của phương pháp cũ?',
    back: 'Thử song song 1 dòng & 2 dòng (cắt h/2) để khắc phục lỗi ngưỡng tỷ lệ cứng w/h < 2.2',
    detail: 'Thay vì phán quyết cứng bằng tỷ lệ khung hình vốn dễ sai khi biển méo, cả 2 phương án được OCR chấm xác suất P.',
  },
  {
    id: 'fc-11',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    front: 'Kích thước và miền chuẩn hóa của Tensor OCR đầu ra Giai đoạn 2 là gì?',
    back: 'Ảnh xám resize 32×128, chuẩn hóa về [-1, 1], đầu ra X_line ∈ ℝ^(B × 1 × 32 × 128)',
    detail: 'Khác với Giai đoạn 1 (RGB [0, 1]), đầu vào CRNN là ảnh 1 kênh xám chuẩn hóa đối xứng [-1, 1].',
  },

  // Stage 3
  {
    id: 'fc-12',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    front: 'Liệt kê kích thước đầu ra lần lượt sau 5 CNN Blocks của CRNN (từ đầu vào B×1×32×128)?',
    back: 'B1: (B,32,16,64) → B2: (B,64,8,32) → B3: (B,128,8,32) → B4: (B,128,4,32) → B5: (B,192,2,32)',
    detail: 'Tất cả 5 khối đều dùng Conv 3×3, p=1 + BN + ReLU; khác biệt nằm ở Pooling: (2,2), (2,2), Không Pool, (2,1), (2,1).',
  },
  {
    id: 'fc-13',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    front: 'Tại sao Block 4 và Block 5 của CRNN lại dùng Pool(2, 1) mà không dùng Pool(2, 2)?',
    back: 'Để chỉ giảm chiều cao H (8→4→2) và GIỮ NGUYÊN chiều rộng W = 32 làm 32 bước thời gian T cho BiGRU & CTC',
    detail: 'Nếu nén W xuống nhỏ hơn, CTC sẽ thiếu bước thời gian để chèn blank phân tách các ký tự liền kề.',
  },
  {
    id: 'fc-14',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    front: 'Khối Map-to-Sequence biến đổi tensor (B, 192, 2, 32) thành (B, 32, 128) như thế nào?',
    back: 'Permute(0, 3, 1, 2) + Reshape (192×2 = 384) → Linear(384 → 128) + ReLU → (B, 32, 128)',
    detail: 'Đưa chiều rộng W=32 thành chiều chuỗi T=32, giữ cả đặc trưng nửa trên và nửa dưới (H=2) của ký tự trước khi chiếu về 128.',
  },
  {
    id: 'fc-15',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    front: 'Cấu hình và kích thước đầu ra của khối BiGRU trong Giai đoạn 3?',
    back: '2 lớp GRU(in=128, hidden=128, dropout=0.2), Hai chiều (Bidirectional) → (B, T=32, 256)',
    detail: 'Ghép 2 chiều xuôi và ngược: 128 + 128 = 256 chiều tại mỗi bước thời gian.',
  },
  {
    id: 'fc-16',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    front: 'Vì sao lớp Transcription (FC) có đầu ra 39 lớp và kích thước (32, B, 39)?',
    back: 'Linear(256 → 39) + Permute(1, 0, 2); 39 lớp = 38 ký tự (0-9, A-Z, ".", "-") + 1 ký tự blank (ε)',
    detail: 'Hoán vị (1,0,2) đưa trục thời gian T=32 lên đầu (T, B, C) đúng chuẩn hàm CTCLoss.',
  },
  {
    id: 'fc-17',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    front: 'Thứ tự bắt buộc của thuật toán giải mã CTC Greedy Decode là gì?',
    back: '1. Argmax từng bước → 2. Gộp ký tự lặp liên tiếp → 3. Bỏ token blank → 4. Chọn P cao nhất & Khớp mẫu biển số VN',
    detail: 'Tuyệt đối gộp lặp TRƯỚC khi bỏ blank để giữ nguyên các cặp chữ số giống nhau liên tiếp như "8888" (từ "8ε8ε8ε8").',
  },
  {
    id: 'fc-18',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    front: 'Tên tệp mô hình ONNX của Giai đoạn 3 và phiên bản opset của Giai đoạn 1?',
    back: 'Giai đoạn 3: plate_ocr_line.onnx · Giai đoạn 1: YOLOv8n-pose (ONNX opset 13)',
    detail: 'Chuẩn hóa cả hai mô hình học sâu sang ONNX giúp triển khai nhẹ, đồng nhất và tốc độ cao.',
  },

  // Stage 4
  {
    id: 'fc-19',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    front: 'Số lượng và tỷ lệ Train / Val / Test của tập dữ liệu YOLOv8n-pose là bao nhiêu?',
    back: 'Tổng 5.489 ảnh: Train 4.256 (77,5%) · Val 798 (14,5%) · Test 435 (8,0%)',
    detail: 'Tập Test gồm 266 ảnh test chung + 169 ảnh Q9; ngoài ra có 512 ảnh nền âm (không chứa biển số).',
  },
  {
    id: 'fc-20',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    front: 'Vai trò của 512 ảnh nền âm trong tập dữ liệu YOLOv8n-pose là gì?',
    back: 'Ảnh không chứa biển số giúp mô hình học cách từ chối nền phức tạp và giảm báo động giả (False Positives)',
    detail: 'Đặc biệt hữu ích với các bảng hiệu, tem xe hoặc họa tiết hình chữ nhật ngoài đường phố.',
  },
  {
    id: 'fc-21',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    front: 'Số lượng và tỷ lệ Train / Val / Test của tập dữ liệu CRNN + CTC (tn_E) là bao nhiêu?',
    back: 'Tổng 27.000 ảnh: Train 25.504 (94,5%) · Val 1.113 (4,1%) · Test 383 (1,4%) + 1.631 ảnh test phụ',
    detail: 'Có 0% rò rỉ biển số giữa các tập; 1.631 ảnh test phụ tăng mạnh độ tin cậy đánh giá ngoài thực tế.',
  },
  {
    id: 'fc-22',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    front: 'Hai tiêu chí chống rò rỉ dữ liệu được áp dụng khi chia tập là gì?',
    back: 'Gom nhóm theo biển số xe máy (Plate Grouping) kết hợp băm cảm nhận dHash với khoảng cách Hamming ≤ 25',
    detail: 'Đảm bảo các khung hình chụp cùng một xe hoặc gần trùng lặp thị giác không bao giờ tách ra nằm ở cả Train và Test.',
  },
  {
    id: 'fc-23',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    front: 'Tập Test 435 ảnh của YOLOv8n-pose được cấu thành từ hai nguồn nào?',
    back: '266 ảnh test chung + 169 ảnh khu vực Q9 (266 + 169 = 435 ảnh)',
    detail: 'Giúp kiểm chứng cả độ chính xác tổng quát lẫn khả năng thích ứng trên một miền bối cảnh thực địa riêng biệt.',
  },
  {
    id: 'fc-24',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    front: 'So sánh chuẩn hóa đầu vào giữa YOLOv8n-pose (GĐ1) và CRNN (GĐ3)?',
    back: 'GĐ1 (YOLO): RGB 3 kênh, 896×896, miền [0, 1] · GĐ3 (CRNN): Xám 1 kênh, 32×128, miền [-1, 1]',
    detail: 'Mỗi mô hình có yêu cầu tiền xử lý riêng; đồng bộ chính xác miền giá trị là điều kiện bắt buộc khi xuất ONNX.',
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    difficulty: 'Cơ bản',
    question: 'Với đầu vào Letterbox 896×896 trong YOLOv8n-pose, kích thước bản đồ đặc trưng của P3 (stride 8), P4 (stride 16) và P5 (stride 32) lần lượt là bao nhiêu?',
    options: [
      '80×80, 40×40 và 20×20',
      '112×112, 56×56 và 28×28',
      '224×224, 112×112 và 56×56',
      '128×128, 64×64 và 32×32',
    ],
    correctIndex: 1,
    explanation: 'Chia kích thước đầu vào 896 cho từng stride: 896/8 = 112 (P3), 896/16 = 56 (P4) và 896/32 = 28 (P5). Các giá trị 80/40/20 chỉ đúng với đầu vào 640×640.',
  },
  {
    id: 'q2',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    difficulty: 'Hiểu sâu',
    question: 'Trong Giai đoạn 1, giá trị Padding = 114 khi thực hiện Letterbox có mục đích chính là gì?',
    options: [
      'Tạo khung viền đen tuyệt đối giúp mạng dễ nhận diện biên ảnh',
      'Tăng kích thước kênh màu từ 1 lên 3 kênh RGB',
      'Giữ nguyên tỷ lệ khung hình ảnh gốc bằng màu xám trung tính, không gây méo góc biển số và tránh biên tương phản giả',
      'Đánh dấu vị trí 4 điểm góc của biển số trước khi đưa vào CSPDarknet',
    ],
    correctIndex: 2,
    explanation: 'Letterbox bảo toàn tỷ lệ hình học (không kéo méo biển số) và điền viền bằng giá trị xám trung tính 114 (≈ 0.447 sau chuẩn hóa), tránh cạnh nhân tạo sắc nét như 0 hay 255.',
  },
  {
    id: 'q3',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    difficulty: 'Cơ bản',
    question: 'Cặp hàm mất mát (Loss) nào được sử dụng trong Decoupled Pose Head của YOLOv8n-pose?',
    options: [
      'Box & Cls: CIoU + DFL + BCE | Keypoint: OKS / L2 Loss',
      'Box & Cls: CTC Loss | Keypoint: Cross-Entropy Loss',
      'Box & Cls: MSE Loss | Keypoint: Softmax Loss',
      'Box & Cls: Dice Loss + Focal Loss | Keypoint: Cosine Similarity',
    ],
    correctIndex: 0,
    explanation: 'Decoupled Pose Head tách riêng nhánh Box & Cls (CIoU + DFL + BCE) cho hộp "Bienso" và nhánh Keypoint (OKS / L2 Loss) cho 4 điểm góc (x, y, vis).',
  },
  {
    id: 'q4',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    difficulty: 'Thực chiến',
    question: 'Nếu ở đầu ra Giai đoạn 1, hai góc BR (Bottom-Right) và BL (Bottom-Left) bị đảo ngược thứ tự so với chuẩn [TL, TR, BR, BL], điều gì sẽ xảy ra ở Giai đoạn 2?',
    options: [
      'Không ảnh hưởng vì Homography tự động sắp xếp lại 4 điểm',
      'Biển số chỉ bị lật gương nhẹ nhưng CRNN vẫn đọc đúng 100%',
      'Phép ánh xạ tứ giác bị xoắn chéo (hình nơ thắt), ma trận Homography sai lệch làm ảnh I_rect bị biến dạng hỏng hoàn toàn',
      'OpenCV tự động chuyển sang dùng biến đổi Affine thay thế',
    ],
    correctIndex: 2,
    explanation: 'Ước lượng Homography phụ thuộc chặt chẽ vào cặp điểm tương ứng P_src ↔ P_dst. Đảo BR và BL làm cạnh dưới bị lật ngược, tạo biến dạng xoắn chéo không thể đọc được.',
  },
  {
    id: 'q5',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    difficulty: 'Cơ bản',
    question: 'Mục đích trực tiếp của bước "Nới lề 6%" quanh tâm tứ giác ở đầu Giai đoạn 2 là gì?',
    options: [
      'Tăng độ phân giải ảnh lên 6 lần trước khi nội suy',
      'Tránh mất nét ký tự sát viền khi biến đổi phối cảnh (bù sai số nhỏ của 4 keypoint)',
      'Chuyển tỷ lệ w/h của biển số về lớn hơn 2.2',
      'Làm mờ phần nền ngoài biển số để giảm nhiễu',
    ],
    correctIndex: 1,
    explanation: 'Mở rộng 4 góc [TL, TR, BR, BL] thêm 6% quanh tâm tứ giác giúp giữ trọn vẹn nét chữ số sát mép ngoài khi keypoint dự đoán hơi lấn vào trong.',
  },
  {
    id: 'q6',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    difficulty: 'Hiểu sâu',
    question: 'Tại sao cần đúng 4 cặp điểm tương ứng P_src ↔ P_dst để ước lượng ma trận Homography H ∈ ℝ^(3×3)?',
    options: [
      'Vì ma trận 3×3 có 4 phần tử khác 0',
      'Vì H có 8 bậc tự do (chuẩn hóa h33 = 1), mỗi cặp điểm cho 2 phương trình tuyến tính nên 4 cặp điểm tạo đúng hệ 8 phương trình A·h = 0 (giải bằng DLT/SVD)',
      'Vì OpenCV không cho phép truyền 3 điểm vào bất kỳ hàm nào',
      'Vì biển số xe máy Việt Nam luôn có 4 chữ số ở dòng dưới',
    ],
    correctIndex: 1,
    explanation: 'Ma trận xạ ảnh 3×3 bất biến theo hệ số tỷ lệ nên có 9 − 1 = 8 bậc tự do (h33 = 1). 4 cặp điểm không có 3 điểm thẳng hàng cung cấp đủ 8 phương trình độc lập để giải DLT/SVD.',
  },
  {
    id: 'q7',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    difficulty: 'Thực chiến',
    question: 'Tại sao hệ thống áp dụng "Tách dòng thích ứng — thử song song 1 dòng & 2 dòng (h/2)" thay vì kiểm tra điều kiện cứng w/h < 2.2?',
    options: [
      'Vì công thức w/h < 2.2 chạy quá chậm trên CPU',
      'Vì khi biển bị nghiêng/cắt lệch gần ngưỡng tỷ lệ 2.2, luật cứng dễ chọn sai số dòng; thử song song cả hai và chọn theo xác suất P ở GĐ3 khắc phục triệt để lỗi này',
      'Vì tất cả biển số xe máy Việt Nam chỉ có 1 dòng duy nhất',
      'Vì mạng CRNN bắt buộc đầu vào phải có batch B = 3',
    ],
    correctIndex: 1,
    explanation: 'Ngưỡng tỷ lệ cứng w/h < 2.2 dễ gãy ở các ca biên khi góc chụp hoặc bước cắt làm tỷ lệ khung hình dao động quanh 2.2. Thử song song hai nhánh và để CRNN+CTC quyết định bằng xác suất P và mẫu biển VN an toàn hơn nhiều.',
  },
  {
    id: 'q8',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    difficulty: 'Cơ bản',
    question: 'Đầu ra Tensor OCR cuối Giai đoạn 2 có kích thước và miền giá trị pixel chính xác là gì?',
    options: [
      'X_line ∈ ℝ^(B × 3 × 32 × 128), miền [0, 1]',
      'X_line ∈ ℝ^(B × 1 × 32 × 128), miền [-1, 1]',
      'X_line ∈ ℝ^(1 × 3 × 896 × 896), miền [0, 255]',
      'X_line ∈ ℝ^(B × 1 × 64 × 256), miền [0, 1]',
    ],
    correctIndex: 1,
    explanation: 'Ảnh dòng sau khi chuyển ảnh xám (1 kênh) và resize về 32×128 được chuẩn hóa về đoạn đối xứng [-1, 1], tạo tensor X_line ∈ ℝ^(B × 1 × 32 × 128).',
  },
  {
    id: 'q9',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    difficulty: 'Hiểu sâu',
    question: 'Trong 5 CNN Blocks của mạng CRNN, khối nào KHÔNG dùng Pooling và những khối nào dùng Pool(2, 1)?',
    options: [
      'Block 1 không Pool; Block 2 & 3 dùng Pool(2, 1)',
      'Block 3 không Pool; Block 4 & 5 dùng Pool(2, 1)',
      'Block 5 không Pool; Block 1 & 2 dùng Pool(2, 1)',
      'Cả 5 khối đều dùng Pool(2, 2) giống hệt nhau',
    ],
    correctIndex: 1,
    explanation: 'Block 1 & 2 dùng Pool(2,2) đưa W từ 128 → 64 → 32; Block 3 không Pool (giữ 8×32, tăng kênh lên 128); Block 4 & 5 dùng Pool(2,1) để nén chiều cao H (8→4→2) nhưng bảo toàn W = 32.',
  },
  {
    id: 'q10',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    difficulty: 'Hiểu sâu',
    question: 'Trong khối Map-to-Sequence, con số 384 trong lớp Linear(384 → 128) đến từ đâu?',
    options: [
      'Từ 32 bước thời gian × 12 kênh màu',
      'Từ kích thước đầu ra Block 5 là (B, 192, 2, 32): sau Permute(0,3,1,2) và Reshape gộp 192 kênh × chiều cao 2 = 384',
      'Từ tổng số tham số của lớp BiGRU (128 × 3)',
      'Từ tích 32 × 128 chia cho 10',
    ],
    correctIndex: 1,
    explanation: 'Đầu ra Block 5 có shape (B, C=192, H=2, W=32). Khi đưa W=32 lên làm chiều thời gian T, mỗi lát cắt thời gian có C × H = 192 × 2 = 384 đặc trưng, sau đó chiếu qua Linear(384 → 128) + ReLU.',
  },
  {
    id: 'q11',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    difficulty: 'Cơ bản',
    question: 'Lớp Transcription (FC) có 39 nút đầu ra tương ứng với thành phần nào?',
    options: [
      '26 chữ cái A–Z + 10 chữ số 0–9 + 3 dấu cách',
      '38 ký tự (0–9, A–Z, ".", "-") + 1 ký tự blank (ε)',
      '39 tỉnh thành lớn nhất Việt Nam',
      '32 bước thời gian + 7 ký tự đặc biệt',
    ],
    correctIndex: 1,
    explanation: '10 chữ số (0–9) + 26 chữ cái (A–Z) + 2 ký tự dấu (".", "-") = 38 ký tự thực, cộng thêm 1 ký tự blank cho CTC = 39 lớp.',
  },
  {
    id: 'q12',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    difficulty: 'Thực chiến',
    question: 'Áp dụng CTC Greedy Decode đúng chuẩn cho chuỗi argmax thô: "5, 5, ε, 9, -, -, ε, S, S, 1, ε, ε, 8, 8, ε, 8, ε, 8, 8, ε, 8", kết quả giải mã là gì?',
    options: [
      '59-S18',
      '559-S18888',
      '59-S18888',
      '59-S188',
    ],
    correctIndex: 2,
    explanation: 'Bước 1 (Gộp lặp liên tiếp): "5, ε, 9, -, ε, S, 1, ε, 8, ε, 8, ε, 8, ε, 8". Bước 2 (Bỏ toàn bộ ε): "59-S18888". Nhờ có ε ngăn cách nên 4 chữ số 8 được bảo toàn nguyên vẹn!',
  },
  {
    id: 'q13',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    difficulty: 'Hiểu sâu',
    question: 'Tại sao đầu ra khối BiGRU (2 lớp, hidden = 128) lại có kích thước (B, T=32, 256) thay vì (B, T=32, 128)?',
    options: [
      'Vì có 2 lớp xếp chồng nên nhân đôi 128 × 2 = 256',
      'Vì kiến trúc Hai chiều (Bidirectional) ghép nối trạng thái ẩn chiều xuôi (128) và chiều ngược (128) thành 256',
      'Vì dropout = 0.2 làm tăng số chiều lên gấp đôi',
      'Vì ảnh đầu vào có chiều rộng 128 × 2 = 256',
    ],
    correctIndex: 1,
    explanation: 'Trong mạng Bidirectional GRU, số lớp (num_layers = 2) chỉ tăng chiều sâu không làm đổi chiều đầu ra; chính việc ghép nối (concatenate) hướng trái→phải (128) và phải→trái (128) tạo ra 256 chiều.',
  },
  {
    id: 'q14',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    difficulty: 'Cơ bản',
    question: 'Tập dữ liệu YOLOv8n-pose (5.489 ảnh) có cơ cấu tập Test và ảnh nền âm như thế nào?',
    options: [
      'Test: 383 ảnh + 1.631 ảnh test phụ; không có ảnh nền âm',
      'Test: 435 ảnh (8,0%, gồm 266 test chung + 169 Q9) và bổ sung 512 ảnh nền âm (không chứa biển số)',
      'Test: 798 ảnh (14,5%) và 256 ảnh nền âm',
      'Test: 1.000 ảnh chia đều 50/50',
    ],
    correctIndex: 1,
    explanation: 'Theo Slide 04: tập YOLOv8n-pose có 4.256 Train (77,5%), 798 Val (14,5%), 435 Test (8,0%, gồm 266 test chung + 169 Q9) cùng 512 ảnh nền âm.',
  },
  {
    id: 'q15',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    difficulty: 'Thực chiến',
    question: 'Vì sao khi chia dữ liệu lại phải kết hợp cả "gom nhóm theo biển số" VÀ "dHash ≤ 25" thay vì chỉ chia ngẫu nhiên (random split)?',
    options: [
      'Để tăng tốc độ đọc ảnh từ ổ cứng khi huấn luyện',
      'Để ngăn cùng một chiếc xe hoặc các ảnh gần trùng lặp (chụp liên tiếp từ video) xuất hiện đồng thời ở Train và Val/Test, đạt 0% rò rỉ dữ liệu',
      'Để cân bằng tỷ lệ Train/Val/Test thành đúng 33% / 33% / 33%',
      'Để tự động cắt biển số thành 2 dòng trước khi huấn luyện CRNN',
    ],
    correctIndex: 1,
    explanation: 'Chia ngẫu nhiên gây rò rỉ dữ liệu nghiêm trọng khi cùng một biển số hoặc khung hình liền kề nằm ở cả Train và Test. Kết hợp nhóm theo biển số + Hamming(dHash) ≤ 25 chặn đứng cả rò rỉ theo định danh lẫn tương đồng hình ảnh.',
  },
  {
    id: 'q16',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    difficulty: 'Cơ bản',
    question: 'Tập dữ liệu CRNN + CTC (tn_E) gồm tổng cộng bao nhiêu ảnh chính và ảnh test phụ?',
    options: [
      '5.489 ảnh chính + 512 ảnh nền âm',
      '27.000 ảnh chính (Train 25.504 · Val 1.113 · Test 383) + 1.631 ảnh test phụ',
      '25.504 ảnh chính + 383 ảnh test phụ',
      '30.000 ảnh chia đều 80/10/10',
    ],
    correctIndex: 1,
    explanation: 'Tập tn_E gồm 27.000 ảnh chính (Train 94,5% = 25.504; Val 4,1% = 1.113; Test 1,4% = 383) cộng thêm 1.631 ảnh test phụ với 0% rò rỉ biển số giữa các tập.',
  },
];

export const DEFENSE_PROMPTS: DefensePrompt[] = [
  {
    id: 'def-1',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    question: 'Tại sao hệ thống sử dụng mô hình 3 giai đoạn (YOLOv8n-pose → Homography → CRNN+CTC) thay vì nhận dạng trực tiếp End-to-End bằng một mô hình duy nhất?',
    keyPoints: [
      'Tách biệt rõ bài toán hình học/định vị (GĐ1 & GĐ2) với bài toán đọc chuỗi ký tự (GĐ3).',
      'Cho phép sử dụng hai tập dữ liệu độc lập quy mô khác nhau (5.489 ảnh phát hiện vs 27.000 ảnh OCR) dễ thu thập và gán nhãn hơn nhiều.',
      'Bước nắn phẳng Homography loại bỏ biến dạng phối cảnh trước khi đọc chữ, giúp mạng CRNN siêu nhẹ (chỉ 5 CNN + 2 BiGRU) vẫn đạt độ chính xác rất cao.',
      'Dễ gỡ lỗi, bảo trì và nâng cấp riêng từng mô hình ONNX (YOLOv8n-pose opset 13 & plate_ocr_line.onnx).',
    ],
    modelAnswer:
      'Kiến trúc 3 giai đoạn tách rời nhiệm vụ định vị hình học khỏi nhiệm vụ nhận dạng ký tự. Nhờ YOLOv8n-pose cung cấp 4 điểm góc và Homography nắn phẳng ảnh về trực diện, mạng CRNN+CTC chỉ cần tập trung giải quyết bài toán đọc chuỗi trên ảnh xám phẳng 32×128, nhờ vậy mô hình rất nhẹ, dễ triển khai ONNX và tận dụng hiệu quả 27.000 ảnh cắt dòng mà không cần toàn bộ 27.000 ảnh đều phải gắn nhãn khung xe đầy đủ.',
  },
  {
    id: 'def-2',
    stageId: 'stage1',
    stageName: 'Giai đoạn 1 · YOLOv8n-pose',
    question: 'Hãy giải thích vai trò của từng thành phần: Backbone CSPDarknet, SPPF, Neck PAN-FPN và Decoupled Pose Head trong Giai đoạn 1.',
    keyPoints: [
      'CSPDarknet trích xuất đặc trưng đa tỷ lệ P3 (112×112, stride 8), P4 (56×56, stride 16), P5 (28×28, stride 32).',
      'SPPF (Pool 5×5) ở cuối P5 mở rộng trường tiếp nhận đa quy mô với chi phí tính toán thấp.',
      'PAN-FPN kết hợp Top-Down (truyền ngữ nghĩa) và Bottom-Up (truyền định vị không gian sắc nét).',
      'Decoupled Pose Head tách nhánh Box/Cls (CIoU + DFL + BCE) và nhánh 4 Keypoints (OKS / L2 Loss).',
    ],
    modelAnswer:
      'Ảnh Letterbox 896×896 đi qua CSPDarknet tạo 3 bản đồ đặc trưng đa tỷ lệ P3, P4, P5 kèm SPPF để nắm bắt bối cảnh rộng. Neck PAN-FPN trộn đặc trưng hai chiều giúp tầng P3 đủ ngữ nghĩa nhận ra biển nhỏ ở xa còn P4/P5 giữ độ chính xác cạnh cho biển lớn. Cuối cùng, Decoupled Pose Head tách nhánh dự đoán hộp "Bienso" (CIoU+DFL+BCE) và hồi quy 4 điểm góc (OKS/L2), lọc qua conf ≥ 0.4 và NMS để trả về [TL, TR, BR, BL].',
  },
  {
    id: 'def-3',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    question: 'Trình bày cơ sở toán học của bước Ước lượng Homography 4 điểm và lý do dùng ánh xạ ngược + nội suy song tuyến tính.',
    keyPoints: [
      'Ma trận Homography H ∈ ℝ^(3×3) có 8 bậc tự do vì bất biến theo hệ số tỷ lệ (chuẩn hóa h33 = 1).',
      '4 cặp điểm tương ứng P_src ↔ P_dst tạo hệ tuyến tính thuần nhất A·h = 0 gồm 8 phương trình, giải bằng DLT / SVD.',
      'Ánh xạ ngược tra từ từng pixel nguyên của ảnh đích về ảnh nguồn bằng H⁻¹ để tránh lỗ hổng pixel đen.',
      'Nội suy song tuyến tính (bilinear) tính giá trị pixel mượt mà tại tọa độ thực trong cv2.warpPerspective.',
    ],
    modelAnswer:
      'Vì biển số là một mặt phẳng cứng, phép biến đổi từ tứ giác bị nghiêng phối cảnh sang hình chữ nhật trực diện W_out × H_out được biểu diễn bởi ma trận xạ ảnh H ∈ ℝ^(3×3) có 8 bậc tự do (h33 = 1). Từ 4 cặp điểm góc đã nới lề 6%, ta lập hệ thuần nhất A·h = 0 và giải bằng DLT/SVD. Khi tạo ảnh phẳng I_rect bằng cv2.warpPerspective, thuật toán dùng ánh xạ ngược kết hợp nội suy song tuyến tính (bilinear) để đảm bảo mọi pixel trên ảnh đích đều có giá trị mượt và không bị rỗ lỗ hổng.',
  },
  {
    id: 'def-4',
    stageId: 'stage2',
    stageName: 'Giai đoạn 2 · Homography',
    question: 'Tại sao không dùng tỷ lệ w/h < 2.2 để quyết định biển 1 dòng hay 2 dòng? Tách dòng thích ứng làm việc ra sao?',
    keyPoints: [
      'Biển xe máy bị méo, chụp xiên hoặc cắt biên sai vài phần trăm có thể khiến tỷ lệ w/h rơi sai phía so với ngưỡng cứng 2.2.',
      'Nếu quyết định sai ngay ở GĐ2, GĐ3 chắc chắn đọc hỏng hoàn toàn.',
      'Giải pháp: thử song song cả hai phương án — giữ nguyên 1 dòng và cắt đôi theo h/2 thành 2 dòng.',
      'Cả hai nhánh đều chuyển xám, resize 32×128, chuẩn hóa [-1, 1] đưa vào CRNN để chọn kết quả có xác suất P cao nhất và khớp mẫu biển VN.',
    ],
    modelAnswer:
      'Ngưỡng cứng w/h < 2.2 là một điểm gãy mong manh: chỉ cần góc chụp hoặc nới lề làm tỷ lệ biển số lệch nhẹ qua mốc 2.2, hệ thống sẽ cắt đôi biển 1 dòng hoặc giữ nguyên biển 2 dòng làm CRNN không thể đọc. Tách dòng thích ứng khắc phục bằng cách tạo song song cả ứng viên 1 dòng và ứng viên 2 dòng (cắt tại h/2), đóng gói cùng batch B × 1 × 32 × 128 chạy qua CRNN rồi chọn nhánh có xác suất CTC cao hơn và khớp cú pháp biển số Việt Nam.',
  },
  {
    id: 'def-5',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    question: 'Phân tích sự thay đổi kích thước Tensor từ đầu vào (B, 1, 32, 128) cho đến đầu ra (32, B, 39) trong mạng CRNN.',
    keyPoints: [
      'Block 1 (Pool 2,2): (B, 32, 16, 64) → Block 2 (Pool 2,2): (B, 64, 8, 32).',
      'Block 3 (Không Pool): (B, 128, 8, 32) → Block 4 (Pool 2,1): (B, 128, 4, 32) → Block 5 (Pool 2,1): (B, 192, 2, 32).',
      'Map-to-Sequence: Permute(0,3,1,2) + Reshape(192×2=384) → Linear(384→128)+ReLU → (B, 32, 128).',
      'BiGRU 2 lớp (h=128, 2 chiều): (B, 32, 256) → Transcription Linear(256→39) + Permute(1,0,2) → (32, B, 39).',
    ],
    modelAnswer:
      'Tensor đầu vào (B,1,32,128) đi qua Block 1 và 2 dùng Pool(2,2) giảm xuống (B,64,8,32). Từ đây chiều rộng W=32 được cố định làm trục thời gian: Block 3 không Pool tăng lên 128 kênh; Block 4 và 5 dùng Pool bất đối xứng (2,1) nén chiều cao về 4 rồi 2, đạt (B,192,2,32). Map-to-Sequence hoán vị trục rộng lên trước, gộp 192×2=384 và chiếu về 128 → (B,32,128). 2 lớp BiGRU hai chiều tạo (B,32,256), cuối cùng Linear(256→39) và Permute(1,0,2) xuất tensor (32,B,39) phục vụ CTC.',
  },
  {
    id: 'def-6',
    stageId: 'stage3',
    stageName: 'Giai đoạn 3 · CRNN + CTC',
    question: 'Tại sao chọn BiGRU thay vì RNN thường hay LSTM, và tại sao từ điển OCR có đúng 39 lớp?',
    keyPoints: [
      'RNN thường bị tiêu biến gradient; BiGRU khắc phục bằng cổng reset/update và nhìn được ngữ cảnh cả trái lẫn phải.',
      'So với LSTM, GRU gọn nhẹ hơn (ít hơn ~25% tham số, không có cell state riêng), chạy nhanh hơn khi xuất ONNX cho chuỗi ngắn T = 32.',
      '39 lớp = 10 chữ số (0–9) + 26 chữ cái (A–Z) + 2 ký tự định dạng (".", "-") + 1 token blank của CTC.',
    ],
    modelAnswer:
      'BiGRU hai chiều cho phép mạng tận dụng đồng thời ngữ cảnh ký tự đứng trước và đứng sau (ví dụ nhận biết cấu trúc mã tỉnh/seri để phân biệt các ký tự dễ nhầm) nhưng nhẹ và suy luận nhanh hơn LSTM trên chuỗi ngắn T = 32. Đầu ra gồm 39 lớp vì bảng ký tự biển số Việt Nam cần 38 ký tự thực (0–9, A–Z, dấu chấm "." cho biển 5 số và dấu gạch ngang "-") cộng thêm đúng 1 ký tự blank chuyên dụng cho hàm mất mát và giải mã CTC.',
  },
  {
    id: 'def-7',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    question: 'Làm thế nào nhóm nghiên cứu chứng minh kết quả đánh giá không bị rò rỉ dữ liệu (Data Leakage)?',
    keyPoints: [
      'Không dùng chia ngẫu nhiên (random split) trên ảnh lẻ.',
      'Lớp 1: Gom nhóm toàn bộ ảnh mang cùng một biển số xe máy vào chung một tập duy nhất.',
      'Lớp 2: Tính mã băm cảm nhận dHash và gom chung các ảnh có khoảng cách Hamming ≤ 25 bit để loại ảnh gần trùng lặp về mặt thị giác.',
      'Đánh giá mở rộng trên các tập độc lập: 169 ảnh Q9 (YOLO) và +1.631 ảnh test phụ (CRNN), cam kết 0% rò rỉ biển số giữa các tập.',
    ],
    modelAnswer:
      'Chúng tôi áp dụng quy trình phân chia chống rò rỉ hai lớp: trước hết gom toàn bộ ảnh chụp cùng một biển số xe máy vào chung một nhóm để cùng một xe không bao giờ vừa nằm trong Train vừa nằm trong Val/Test; tiếp theo dùng thuật toán băm cảm nhận dHash với ngưỡng khoảng cách Hamming ≤ 25 để gom luôn các khung hình gần giống nhau về thị giác (chẳng hạn cắt liên tiếp từ video). Nhờ đó đảm bảo 0% rò rỉ biển số giữa các tập, đồng thời kiểm chứng thêm trên 169 ảnh thực địa Q9 (YOLO) và 1.631 ảnh test phụ (CRNN).',
  },
  {
    id: 'def-8',
    stageId: 'stage4',
    stageName: 'Dữ liệu thực nghiệm',
    question: 'Tại sao tỷ lệ Train/Val/Test của YOLOv8n-pose (77,5% / 14,5% / 8,0%) lại khác khá xa tỷ lệ của CRNN (94,5% / 4,1% / 1,4%)?',
    keyPoints: [
      'Tập YOLO chỉ có 5.489 ảnh nên cần dành 14,5% (798 ảnh) cho Val và 8,0% (435 ảnh) cho Test để đảm bảo đủ mẫu đánh giá ổn định.',
      'Tập CRNN tn_E lớn gấp ~5 lần (27.000 ảnh), nên chỉ riêng 4,1% Val đã có 1.113 ảnh và 1,4% Test chính có 383 ảnh — lại được bổ sung thêm 1.631 ảnh test phụ (tổng 2.014 ảnh test).',
      'Nhờ vậy CRNN có thể dồn tới 94,5% (25.504 ảnh) cho tập huấn luyện để bao phủ tối đa biến thể ký tự.',
    ],
    modelAnswer:
      'Tỷ lệ chia phụ thuộc trực tiếp vào kích thước tuyệt đối của tập dữ liệu. Với 5.489 ảnh của YOLOv8n-pose, mức 14,5% Val (798 ảnh) và 8,0% Test (435 ảnh) là cần thiết để chỉ số mAP/OKS ổn định. Ngược lại, tập CRNN tn_E có quy mô 27.000 ảnh kèm +1.631 ảnh test phụ, nên 1.113 ảnh Val và tổng 2.014 ảnh kiểm thử đã rất đủ tin cậy thống kê; dành 94,5% (25.504 ảnh) cho tập Train giúp mô hình học phong phú tối đa các tổ hợp ký tự và điều kiện ánh sáng.',
  },
];
