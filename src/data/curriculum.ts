export type StageId = 'stage1' | 'stage2' | 'stage3' | 'stage4';

export interface SubBlock {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  tensorIn: string;
  tensorOut: string;
  specs: string[];
  formula: string;
  explanation: string;
  whyItMatters: string;
  commonPitfall: string;
}

export interface StageDefenseQA {
  question: string;
  answer: string;
}

export interface StageCurriculum {
  id: StageId;
  slideLabel: string;
  shortName: string;
  title: string;
  subtitle: string;
  modelArtifact: string;
  accentHex: string;
  accentTextClass: string;
  accentBgSoftClass: string;
  accentBorderClass: string;
  summary: string;
  keyTakeaways: string[];
  blocks: SubBlock[];
  defenseQAs: StageDefenseQA[];
}

export interface TraceStep {
  id: string;
  stepNumber: number;
  stageId: StageId;
  stageLabel: string;
  name: string;
  tensorShape: string;
  operation: string;
  rationale: string;
}

export const STAGES_CURRICULUM: StageCurriculum[] = [
  {
    id: 'stage1',
    slideLabel: 'Slide 01 / 04 · Giai đoạn 1',
    shortName: 'YOLOv8n-pose',
    title: 'Phát hiện biển số & 4 góc — YOLOv8n-pose',
    subtitle: 'Mô hình 3 giai đoạn · Phát hiện vùng biển số và 4 điểm góc xe máy Việt Nam (ONNX opset 13)',
    modelArtifact: 'ONNX opset 13 · 1 lớp ("Bienso") + 4 keypoints',
    accentHex: '#1D4ED8',
    accentTextClass: 'text-blue-700',
    accentBgSoftClass: 'bg-blue-50/70',
    accentBorderClass: 'border-blue-200',
    summary:
      'Giai đoạn 1 giải đồng thời hai bài toán trên một lượt suy luận duy nhất: định vị hộp giới hạn (Bounding Box) của biển số và hồi quy chính xác tọa độ 4 góc tứ giác [TL, TR, BR, BL] bất kể xe nghiêng góc hay khoảng cách xa gần.',
    keyTakeaways: [
      'Tiền xử lý Letterbox 896×896 với giá trị đệm (padding) = 114 bảo toàn tỷ lệ khung hình, không làm biến dạng góc của biển số.',
      'Backbone CSPDarknet kết hợp Neck PAN-FPN hợp nhất thông tin ngữ nghĩa sâu (P5) và vị trí không gian sắc nét (P3) ở 3 stride: 8, 16, 32.',
      'Decoupled Pose Head tách riêng nhánh Box/Class (CIoU + DFL + BCE) và nhánh Keypoint 4 góc (OKS / L2 Loss) để tránh xung đột gradient.',
      'Hậu xử lý lọc độ tin cậy conf ≥ 0.4 kết hợp NMS và chuẩn hóa thứ tự 4 góc [TL, TR, BR, BL] làm đầu vào trực tiếp cho Homography.',
    ],
    blocks: [
      {
        id: 's1-b1',
        index: '01',
        title: 'Input Tensor (Letterbox 896×896)',
        shortTitle: 'Input Tensor',
        tensorIn: 'Ảnh RGB gốc (H × W × 3), pixel ∈ [0, 255]',
        tensorOut: 'X ∈ ℝ^(1 × 3 × 896 × 896), RGB ∈ [0, 1]',
        specs: [
          'Resize giữ nguyên tỷ lệ (Letterbox) về khung vuông 896 × 896',
          'Chuyển đổi hệ màu RGB và chuẩn hóa pixel từ [0, 255] về [0, 1]',
          'Điền viền đệm Padding = 114 (màu xám trung tính)',
          'Chuyển thứ tự trục HWC → NCHW thành X ∈ ℝ^(1 × 3 × 896 × 896)',
        ],
        formula: 'scale = min(896 / W, 896 / H)  |  X_norm = X_rgb / 255.0  |  pad_val = 114',
        explanation:
          'Thay vì kéo dãn ép ảnh gốc vào 896×896 (gây méo hình chữ nhật và sai lệch góc biển số), Letterbox co giãn đồng đều theo cạnh dài nhất rồi chèn viền xám có giá trị 114 ở hai phía còn lại. Độ phân giải 896×896 cao hơn chuẩn 640×640 giúp phát hiện rõ biển số xe máy nhỏ ở xa.',
        whyItMatters:
          'Giá trị đệm 114 (~0.447 sau chuẩn hóa) nằm gần trung bình phân bố ảnh tự nhiên (ImageNet/COCO), tránh tạo cạnh nhân tạo quá tương phản như viền đen (0) hay viền trắng (255) vốn dễ làm nhiễu các bộ lọc tích chập biên.',
        commonPitfall:
          'Nếu quên trừ phần pad (dx, dy) và chia lại cho hệ số scale khi quy đổi tọa độ 4 góc về ảnh gốc, điểm góc sẽ bị lệch hẳn ra ngoài biển số.',
      },
      {
        id: 's1-b2',
        index: '02',
        title: 'Backbone: CSPDarknet (Đa tỷ lệ P3, P4, P5)',
        shortTitle: 'CSPDarknet',
        tensorIn: '(1, 3, 896, 896)',
        tensorOut: 'P3: (1, C3, 112, 112) · P4: (1, C4, 56, 56) · P5: (1, C5, 28, 28)',
        specs: [
          'Stem + C2f: Conv(3 → 32, s=2) → Conv(s=2) + C2f × 1 (đạt stride 4)',
          'Stage P3 (stride 8): kích thước 112 × 112 | C2f × 2 (896 / 8 = 112)',
          'Stage P4 (stride 16): kích thước 56 × 56 | C2f × 2 (896 / 16 = 56)',
          'Stage P5 (stride 32): kích thước 28 × 28 | C2f × 1 + SPPF (Pool 5×5)',
        ],
        formula: 'H_out = 896 / stride  ⇒  P3 = 112×112, P4 = 56×56, P5 = 28×28',
        explanation:
          'Backbone trích xuất bản đồ đặc trưng theo tháp đa tỷ lệ. Khối C2f (Cross Stage Partial with 2 convolutions & bottleneck fusion) giúp dòng gradient phong phú hơn và nhẹ tham số hơn (bản "n" — nano). Cuối Stage P5, khối SPPF nối tiếp 3 lớp MaxPool 5×5 để gom bối cảnh đa vùng tiếp nhận (5×5, 9×9, 13×13) với tốc độ tính toán cực nhanh.',
        whyItMatters:
          'Biển số xe máy trên đường phố có kích thước biến thiên rất lớn: xe ở xa chỉ chiếm vài chục pixel (cần P3 độ phân giải 112×112), còn xe đi sát camera chiếm diện tích lớn (cần P5 độ phân giải 28×28 có trường tiếp nhận rộng).',
        commonPitfall:
          'Nhầm lẫn kích thước bản đồ đặc trưng với đầu vào 640×640 (80, 40, 20). Với đầu vào 896×896, ba mức lưới chính xác là 112×112, 56×56 và 28×28.',
      },
      {
        id: 's1-b3',
        index: '03',
        title: 'Neck: PAN-FPN (Trộn đặc trưng hai chiều)',
        shortTitle: 'PAN-FPN',
        tensorIn: 'P3 (112×112), P4 (56×56), P5 (28×28)',
        tensorOut: 'P3_out (112×112), P4_out (56×56), P5_out (28×28)',
        specs: [
          'Nhánh Top-Down FPN: Upsample + Concat (P5 → P4 → P3)',
          'Nhánh Bottom-Up PAN: Conv(s=2) + Concat (P3 → P4 → P5)',
          'Tạo cầu nối đồng thời ngữ nghĩa toàn cục và vị trí góc chính xác',
        ],
        formula: 'FPN: P_i ← Concat(Upsample(P_{i+1}), P_i)  |  PAN: N_{i+1} ← Concat(Conv_{s=2}(N_i), P_{i+1})',
        explanation:
          'FPN đi từ trên xuống (P5 → P4 → P3) để truyền hiểu biết ngữ nghĩa ("đây là biển số gắn đuôi xe máy, không phải biển quảng cáo") xuống tầng phân giải cao. Ngược lại, PAN đi từ dưới lên (P3 → P4 → P5) bằng phép tích chập bước nhảy s=2 để truyền thông tin vị trí cạnh và góc sắc nét ngược lên các tầng sâu.',
        whyItMatters:
          'Phát hiện 4 điểm góc (keypoints) cực kỳ nhạy với sai số định vị từng pixel. Nếu thiếu nhánh Bottom-Up PAN, các biển số lớn dự đoán ở P4/P5 sẽ bị mờ tọa độ góc.',
        commonPitfall:
          'Nghĩ rằng FPN một chiều đã đủ cho cả phân loại lẫn định vị góc; thực tế PAN rút ngắn đường truyền thông tin không gian từ tầng nông lên tầng sâu từ hàng chục lớp xuống chỉ vài bước.',
      },
      {
        id: 's1-b4',
        index: '04',
        title: 'Decoupled Pose Head (P3, P4, P5)',
        shortTitle: 'Pose Head',
        tensorIn: '3 Feature Maps: P3, P4, P5',
        tensorOut: 'Box (cx, cy, w, h) + Cls ("Bienso") + 4 Keypoints (x, y, vis)',
        specs: [
          'Kiến trúc tách nhánh (Decoupled) hoạt động độc lập tại P3, P4, P5',
          'Box & Cls Branch: Dự đoán (cx, cy, w, h) + xác suất lớp "Bienso"',
          'Hàm mất mát Box & Cls: Loss = CIoU + DFL + BCE',
          'Keypoint Branch: Dự đoán 4 điểm góc (x, y, vis) cho mỗi ứng viên',
          'Hàm mất mát Keypoint: Loss = OKS / L2 Loss',
        ],
        formula: 'L_total = λ_box·CIoU + λ_dfl·DFL + λ_cls·BCE + λ_kpt·OKS(x,y) + L_vis',
        explanation:
          'Nhánh Box/Cls và nhánh Keypoint có các lớp tích chập riêng biệt. CIoU tối ưu độ chồng lấn, khoảng cách tâm và tỷ lệ khung hình; DFL (Distribution Focal Loss) mô hình hóa biên hộp dưới dạng phân bố xác suất rời rạc giúp biên sắc nét hơn; BCE đánh giá xác suất lớp "Bienso". Nhánh Keypoint dùng OKS (Object Keypoint Similarity — chuẩn hóa sai số Euclide theo diện tích biển) hoặc L2 Loss để hồi quy 4 góc cùng cờ hiển thị vis.',
        whyItMatters:
          'Bài toán phân loại (bất biến tịnh tiến) và bài toán hồi quy tọa độ góc (cực kỳ nhạy tịnh tiến) đòi hỏi đặc trưng khác nhau. Tách nhánh giúp hai đầu dự đoán hội tụ nhanh và chính xác hơn nhiều so với head gộp chung.',
        commonPitfall:
          'YOLOv8 là kiến trúc Anchor-Free (không dùng khung neo cố định trước). Mỗi ô lưới trên P3/P4/P5 trực tiếp dự đoán khoảng cách tới 4 cạnh hộp và tọa độ 4 góc.',
      },
      {
        id: 's1-b5',
        index: '05',
        title: 'Đầu ra (Output): Lọc conf ≥ 0.4 & NMS',
        shortTitle: 'Output & NMS',
        tensorIn: 'Hàng nghìn dự đoán thô từ 112² + 56² + 28² = 16.464 điểm lưới',
        tensorOut: 'Hộp "Bienso" + 4 góc chuẩn hóa [TL, TR, BR, BL]',
        specs: [
          'Lọc bỏ các ứng viên có độ tin cậy conf < 0.4 (giữ conf ≥ 0.4)',
          'Áp dụng NMS (Non-Maximum Suppression) loại bỏ các hộp trùng lặp trên cùng biển số',
          'Xuất Hộp "Bienso" (ví dụ: conf = 0.98)',
          'Chuẩn hóa thứ tự 4 góc: [TL, TR, BR, BL] (Top-Left → Top-Right → Bottom-Right → Bottom-Left)',
        ],
        formula: 'Keep iff conf ≥ 0.4  ∧  IoU(B_i, B_best) < τ_nms  ⇒  P = [TL, TR, BR, BL]',
        explanation:
          'Từ tổng cộng 112² + 56² + 28² = 12.544 + 3.136 + 784 = 16.464 vị trí lưới ứng viên, bước hậu xử lý nhanh chóng loại nền bằng ngưỡng conf ≥ 0.4, sau đó chạy NMS để giữ lại đúng một dự đoán tốt nhất cho mỗi biển số và sắp xếp 4 góc đúng quy ước chiều kim đồng hồ bắt đầu từ góc trên-trái.',
        whyItMatters:
          'Chuẩn hóa đúng thứ tự [TL, TR, BR, BL] là điều kiện sống còn trước khi tính Homography. Nếu đảo nhầm BR và BL, phép biến đổi phối cảnh sẽ tạo ra hình nơ thắt (self-intersecting) làm hỏng hoàn toàn ảnh biển số.',
        commonPitfall:
          'Đặt ngưỡng conf quá cao (ví dụ 0.8) sẽ bỏ sót biển mờ/tối (False Negative); đặt quá thấp (0.1) sẽ kéo nhiều vùng nhiễu vào Giai đoạn 2 và 3 gây tốn thời gian suy luận.',
      },
    ],
    defenseQAs: [
      {
        question: 'Tại sao chọn YOLOv8n-pose thay vì chỉ dùng YOLOv8 phát hiện hộp chữ nhật (Bounding Box) rồi cắt thẳng đưa vào OCR?',
        answer:
          'Hộp chữ nhật song song trục tọa độ (AABB) không thể loại bỏ góc nghiêng phối cảnh khi camera đặt lệch hoặc trên cao. YOLOv8n-pose dự đoán luôn 4 điểm góc tứ giác [TL, TR, BR, BL] trong cùng một lượt chạy ONNX duy nhất, cho phép nắn phẳng hình học bằng Homography trước khi OCR đọc ký tự.',
      },
      {
        question: 'Vì sao dùng kích thước đầu vào 896×896 với padding = 114 thay vì 640×640 chuẩn?',
        answer:
          'Biển số xe máy Việt Nam có kích thước nhỏ hơn biển ô tô và thường đứng xa camera giao thông. Tăng đầu vào lên 896×896 nâng độ phân giải bản đồ đặc trưng P3 từ 80×80 lên 112×112, giúp định vị 4 góc nhỏ chính xác hơn hẳn. Padding = 114 (màu xám trung tính) giữ nguyên tỷ lệ hình học mà không tạo biên giả có độ tương phản cực đoan.',
      },
    ],
  },
  {
    id: 'stage2',
    slideLabel: 'Slide 02 / 04 · Giai đoạn 2',
    shortName: 'Homography & Tách dòng',
    title: 'Hiệu chỉnh phối cảnh & Tách dòng',
    subtitle: '4-Point Planar Homography Estimation & Tách dòng thích ứng biển số xe máy',
    modelArtifact: 'Hình học xạ ảnh (DLT / SVD) · OpenCV warpPerspective',
    accentHex: '#0F766E',
    accentTextClass: 'text-teal-700',
    accentBgSoftClass: 'bg-teal-50/70',
    accentBorderClass: 'border-teal-200',
    summary:
      'Giai đoạn 2 đóng vai trò cầu nối hình học giữa Phát hiện và Nhận dạng: biến một tứ giác biển số bị chụp nghiêng, xoay hoặc méo phối cảnh thành ảnh phẳng trực diện, sau đó xử lý bài toán đặc thù biển 1 dòng / 2 dòng của xe máy Việt Nam mà không rơi vào bẫy ngưỡng tỷ lệ cứng.',
    keyTakeaways: [
      'Nới rộng 4 góc thêm 6% quanh tâm tứ giác trước khi cắt giúp bảo vệ nét ký tự sát viền khỏi sai số nhỏ của keypoint.',
      'Ma trận Homography H ∈ ℝ^(3×3) có 8 bậc tự do (h33 = 1), xác định duy nhất từ 4 cặp điểm tương ứng qua hệ A·h = 0 và giải bằng DLT / SVD.',
      'Biến đổi phối cảnh dùng ánh xạ ngược (inverse mapping) kết hợp nội suy song tuyến tính (bilinear) thông qua cv2.warpPerspective để tạo ảnh phẳng I_rect không bị lỗ hổng pixel.',
      'Tách dòng thích ứng chạy song song cả nhánh 1 dòng và nhánh 2 dòng (cắt h/2), khắc phục triệt để lỗi phân loại nhầm của ngưỡng cứng w/h < 2.2.',
    ],
    blocks: [
      {
        id: 's2-b1',
        index: '01',
        title: 'Nới lề 6% quanh tâm tứ giác',
        shortTitle: 'Nới lề 6%',
        tensorIn: '4 điểm góc gốc P = [TL, TR, BR, BL]',
        tensorOut: '4 điểm góc mở rộng P_src = [TL\', TR\', BR\', BL\'] (+6%)',
        specs: [
          'Tính tâm tứ giác (centroid) C = (TL + TR + BR + BL) / 4',
          'Mở rộng mỗi góc ra xa tâm thêm 6%: P\'_i = C + 1.06 · (P_i − C)',
          'Tránh mất nét ký tự sát viền (số đầu, số cuối, viền trên/dưới) khi biến đổi phối cảnh',
        ],
        formula: 'C = ¼ Σ P_i   |   P\'_i = C + (1 + 0.06) · (P_i − C)',
        explanation:
          'Keypoint do YOLOv8n-pose dự đoán luôn có một độ lệch nhỏ vài pixel, đặc biệt ở biển mờ hoặc góc nghiêng gắt. Phép vị tự tâm C với hệ số 1.06 đẩy đều 4 đỉnh ra ngoài 6% theo đúng hướng phối cảnh của biển.',
        whyItMatters:
          'Mạng CRNN ở Giai đoạn 3 rất nhạy nếu chữ số đầu tiên (như "2" trong "29-A2") hay số cuối cùng bị cắt mất nửa nét; ngược lại thêm một khoảng lề nhỏ 6% lại cung cấp ngữ cảnh biên rõ ràng giúp CNN định vị ký tự tốt hơn.',
        commonPitfall:
          'Nếu nới lề quá lớn (ví dụ 20%–25%), chi tiết chắn bùn, ốc vít hoặc nền đường sẽ lọt vào ảnh nắn phẳng và làm nhiễu bước tách dòng h/2.',
      },
      {
        id: 's2-b2',
        index: '02',
        title: 'Ước lượng ma trận Homography H',
        shortTitle: 'Homography H',
        tensorIn: '4 cặp điểm tương ứng P_src ↔ P_dst (W_out × H_out)',
        tensorOut: 'Ma trận xạ ảnh H ∈ ℝ^(3×3) (8 bậc tự do, h33 = 1)',
        specs: [
          'Thiết lập 4 cặp điểm tương ứng: P_src (tứ giác nghiêng) ↔ P_dst (hình chữ nhật W_out × H_out)',
          'Ma trận H ∈ ℝ^(3×3) có 9 phần tử nhưng bất biến theo tỷ lệ vô hướng ⇒ còn 8 bậc tự do (chuẩn hóa h33 = 1)',
          'Biến đổi về hệ phương trình tuyến tính thuần nhất A · h = 0 (A ∈ ℝ^(8×9))',
          'Giải bằng thuật toán DLT (Direct Linear Transform) và phân rã giá trị kỳ dị SVD',
        ],
        formula: 'A · h = 0  (8 phương trình, 8 bậc tự do, h₃₃ = 1)  |  A = U Σ Vᵀ ⇒ h = cột cuối của V',
        explanation:
          'Vì biển số là một mặt phẳng cứng trong không gian 3D, mọi phép chiếu từ camera sang mặt phẳng trực diện đều là một phép biến đổi xạ ảnh phẳng (Planar Homography). Mỗi cặp điểm (x, y) ↔ (u, v) cung cấp 2 phương trình tuyến tính theo các phần tử của H, nên đúng 4 điểm không có 3 điểm nào thẳng hàng là đủ xác định duy nhất H.',
        whyItMatters:
          'Giải bằng DLT + SVD ổn định số học hơn nhiều so với nghịch đảo ma trận trực tiếp và dễ dàng mở rộng khi cần chuẩn hóa tọa độ (Hartley normalization) để giảm sai số điều kiện số.',
        commonPitfall:
          'Nhầm Homography (8 DoF — bảo toàn đường thẳng, xử lý được méo phối cảnh) với phép biến đổi Affine (chỉ 6 DoF — chỉ dùng 3 điểm, giữ song song nên KHÔNG khử được hiệu ứng gần to xa nhỏ của góc chụp nghiêng).',
      },
      {
        id: 's2-b3',
        index: '03',
        title: 'Biến đổi phối cảnh (Inverse Warp & Bilinear)',
        shortTitle: 'Biến đổi phối cảnh',
        tensorIn: 'Ảnh gốc I_src + Ma trận H ∈ ℝ^(3×3)',
        tensorOut: 'Ảnh phẳng trực diện I_rect (W_out × H_out)',
        specs: [
          'Ánh xạ ngược (Inverse Mapping): (u, v)ᵀ ~ H · (x, y, 1)ᵀ (tra ngược từ đích về nguồn qua H⁻¹)',
          'Nội suy song tuyến tính (Bilinear Interpolation) tính cường độ pixel tại tọa độ thực không nguyên',
          'Thực thi bằng hàm cv2.warpPerspective tạo ra ảnh phẳng I_rect sắc nét',
        ],
        formula: '[u\', v\', w\']ᵀ = H⁻¹ · [x_dst, y_dst, 1]ᵀ  ⇒  (u, v) = (u\'/w\', v\'/w\')',
        explanation:
          'Thay vì ánh xạ xuôi từ ảnh nguồn sang ảnh đích (dễ để lại các điểm ảnh đen trống — holes — do làm tròn tọa độ), cv2.warpPerspective duyệt từng pixel nguyên (x_dst, y_dst) trên ảnh đích, nhân với H⁻¹ để tìm vị trí thực (u, v) trên ảnh nguồn rồi lấy trung bình có trọng số 4 pixel lân cận (nội suy song tuyến tính).',
        whyItMatters:
          'Nội suy song tuyến tính mượt hơn Nearest-Neighbor (tránh răng cưa nét chữ) nhưng nhanh hơn Bicubic, cân bằng tối ưu giữa tốc độ thời gian thực và độ rõ nét ký tự cho CRNN.',
        commonPitfall:
          'Quên chia tọa độ đồng nhất (homogeneous coordinates) cho thành phần thứ ba w\' khi tự cài đặt công thức xạ ảnh.',
      },
      {
        id: 's2-b4',
        index: '04',
        title: 'Tách dòng thích ứng (Song song 1 dòng & 2 dòng)',
        shortTitle: 'Tách dòng thích ứng',
        tensorIn: 'Ảnh phẳng trực diện I_rect',
        tensorOut: 'Các ảnh dòng xám kích thước 32 × 128 (B = 1 hoặc 2 dòng)',
        specs: [
          'Thử song song cả hai phương án: giữ nguyên 1 dòng VÀ cắt đôi theo chiều cao h/2 thành 2 dòng',
          'Khắc phục triệt để lỗi của ngưỡng tỷ lệ cứng w/h < 2.2',
          'Chuyển sang ảnh xám (Grayscale — 1 kênh) và resize từng dòng về đúng 32 × 128',
          'Ví dụ: Biển "29-A2 / 3523" → Dòng 1: "29-A2" (32×128), Dòng 2: "3523" (32×128)',
        ],
        formula: 'Line_1 = I_rect[0 : h/2, :]  |  Line_2 = I_rect[h/2 : h, :]  →  Gray + Resize(32, 128)',
        explanation:
          'Biển số xe máy Việt Nam chuẩn có 2 dòng (ví dụ 29-A2 ở trên, 3523 ở dưới), nhưng một số trường hợp góc chụp méo, biển bị cắt lệch hoặc biển dài có thể khiến tỷ lệ chiều rộng/chiều cao w/h rơi sát ngưỡng 2.2. Thay vì đặt luật cứng "if w/h < 2.2 then 2 lines else 1 line", hệ thống đưa song song cả 2 giả thuyết qua bộ giải mã OCR để chọn phương án có xác suất P và độ khớp mẫu biển số Việt Nam cao nhất.',
        whyItMatters:
          'Chi phí chạy thêm 1–2 dòng ảnh xám nhỏ 32×128 qua CRNN rất thấp (chỉ vài mili-giây theo batch), nhưng loại bỏ hoàn toàn một nguồn lỗi hệ thống phổ biến của các hệ thống ALPR truyền thống.',
        commonPitfall:
          'Nếu chuyển sang ảnh xám không đồng nhất kênh (ví dụ nhầm thứ tự BGR của OpenCV và RGB) hoặc không giữ chuẩn kích thước cao 32 × rộng 128, khối CNN ở Giai đoạn 3 sẽ lỗi chiều hoặc giảm độ chính xác.',
      },
      {
        id: 's2-b5',
        index: '05',
        title: 'Tensor OCR chuẩn hóa [-1, 1]',
        shortTitle: 'Tensor OCR',
        tensorIn: 'Batch B ảnh dòng xám 32 × 128, pixel ∈ [0, 255]',
        tensorOut: 'X_line ∈ ℝ^(B × 1 × 32 × 128), giá trị ∈ [-1, 1]',
        specs: [
          'Chuẩn hóa tuyến tính giá trị điểm ảnh từ [0, 255] về đoạn đối xứng [-1, 1]',
          'Đóng gói thành tensor 4 chiều X_line ∈ ℝ^(B × 1 × 32 × 128)',
          'Chiều B (batch) gom đồng thời các dòng ứng viên để suy luận song song trên một lượt gọi ONNX',
          'Sẵn sàng nạp trực tiếp vào mạng CRNN (plate_ocr_line.onnx)',
        ],
        formula: 'X_line = (X_gray / 255.0 − 0.5) / 0.5  ∈ [-1, 1]   |   shape = (B, 1, 32, 128)',
        explanation:
          'Đưa phân bố cường độ ảnh về trung tâm 0 trong khoảng [-1, 1] giúp các lớp tích chập đầu tiên và BatchNorm hoạt động cân bằng ngay từ bước đầu, tăng tốc hội tụ khi huấn luyện và đồng bộ chính xác giữa lúc train và lúc suy luận ONNX.',
        whyItMatters:
          'Chú ý sự khác biệt then chốt giữa hai giai đoạn: Giai đoạn 1 (YOLOv8n-pose) dùng ảnh RGB 3 kênh chuẩn hóa [0, 1], còn Giai đoạn 3 (CRNN) dùng ảnh xám 1 kênh chuẩn hóa [-1, 1]. Nhầm chuẩn hóa là lỗi triển khai thực tế rất hay gặp!',
        commonPitfall:
          'Nếu cấp ảnh [0, 1] thay vì [-1, 1] cho mô hình CRNN đã huấn luyện với [-1, 1], toàn bộ phân bố đặc trưng bị dịch dương làm xác suất CTC tụt mạnh.',
      },
    ],
    defenseQAs: [
      {
        question: 'Tại sao phải dùng phép biến đổi Homography (4 điểm) mà không dùng phép xoay 2D hay biến đổi Affine (3 điểm)?',
        answer:
          'Phép xoay 2D hay Affine chỉ bảo toàn tính song song nên không thể khử biến dạng phối cảnh khi camera nhìn chéo từ trên xuống hoặc lệch ngang (cạnh gần dài hơn cạnh xa). Homography có 8 bậc tự do, ánh xạ chính xác một tứ giác bất kỳ trên mặt phẳng 3D về hình chữ nhật chuẩn.',
      },
      {
        question: 'Cơ chế "thử song song 1 dòng & 2 dòng" giải quyết vấn đề gì so với luật tỷ lệ w/h < 2.2?',
        answer:
          'Luật cứng w/h < 2.2 rất dễ phân loại sai khi biển bị méo nhẹ hoặc cắt biên lệch ở ngưỡng giáp ranh (ví dụ w/h = 2.18 so với 2.25). Chạy song song cả nhánh 1 dòng và 2 dòng (cắt h/2) rồi chọn kết quả có xác suất CTC cao hơn và khớp mẫu biển số Việt Nam giúp khôi phục hoàn toàn các ca biên khó.',
      },
    ],
  },
  {
    id: 'stage3',
    slideLabel: 'Slide 03 / 04 · Giai đoạn 3',
    shortName: 'CRNN + CTC',
    title: 'Nhận dạng chuỗi ký tự — CRNN + CTC',
    subtitle: 'Mô hình mạng tích chập tuần tự (plate_ocr_line.onnx) & giải mã CTC cho biển số xe máy',
    modelArtifact: 'plate_ocr_line.onnx · 5 CNN + 2-Layer BiGRU + 39-Class CTC',
    accentHex: '#4338CA',
    accentTextClass: 'text-indigo-700',
    accentBgSoftClass: 'bg-indigo-50/70',
    accentBorderClass: 'border-indigo-200',
    summary:
      'Giai đoạn 3 đọc trọn vẹn chuỗi ký tự trên từng dòng biển số mà KHÔNG cần cắt tách từng ký tự rời rạc (segmentation-free). 5 khối CNN với pooling bất đối xứng nén chiều cao nhưng bảo toàn trục thời gian T = 32; 2 lớp BiGRU học ngữ cảnh hai chiều; và CTC căn chỉnh chuỗi tự động theo 39 lớp ký tự.',
    keyTakeaways: [
      'Block 1 & 2 dùng Pool(2,2) giảm cả H và W; Block 3 không Pool; Block 4 & 5 dùng Pool(2,1) chỉ giảm chiều cao H để giữ cố định chiều rộng W = 32 làm 32 bước thời gian T.',
      'Map-to-Sequence hoán vị trục (0,3,1,2), gộp chiều kênh × chiều cao (192 × 2 = 384) rồi chiếu Linear(384 → 128) + ReLU thành chuỗi (B, 32, 128).',
      '2 lớp BiGRU (hidden = 128, dropout = 0.2) ghép xuôi + ngược thành (B, T=32, 256), sau đó Linear(256 → 39) + Permute(1,0,2) ra (32, B, 39).',
      'Từ điển gồm 38 ký tự (0-9, A-Z, ".", "-") + 1 ký tự blank = 39 lớp; CTC Greedy Decode gộp lặp liên tiếp, bỏ blank và khớp mẫu biển số Việt Nam.',
    ],
    blocks: [
      {
        id: 's3-b1',
        index: '01',
        title: 'CNN Block 1 (32 kênh, Pool 2×2)',
        shortTitle: 'Block 1',
        tensorIn: '(B, 1, 32, 128)',
        tensorOut: '(B, 32, 16, 64)',
        specs: [
          'Conv2d(1 → 32, kernel 3×3, padding = 1)',
          'BatchNorm2d + ReLU',
          'MaxPool2d(2, 2): giảm đôi cả H (32 → 16) và W (128 → 64)',
        ],
        formula: '(B, 1, 32, 128) → Conv(3×3, p=1) → Pool(2,2) → (B, 32, 16, 64)',
        explanation:
          'Lớp tích chập đầu tiên học các đặc trưng cấp thấp như cạnh ngang, cạnh dọc, góc cong và nét gạch của chữ số/chữ cái trên ảnh xám. Padding = 1 giữ nguyên kích thước không gian trước khi MaxPool(2,2) giảm một nửa theo cả hai chiều.',
        whyItMatters:
          'BatchNorm sau mỗi lớp Conv ổn định phân bố kích hoạt khi độ sáng và độ tương phản giữa biển số ban ngày/ban đêm chênh lệch rất lớn.',
        commonPitfall:
          'Vì kernel 3×3 có padding = 1 và stride = 1, chỉ riêng phép Pool mới làm thay đổi H và W.',
      },
      {
        id: 's3-b2',
        index: '02',
        title: 'CNN Block 2 (64 kênh, Pool 2×2)',
        shortTitle: 'Block 2',
        tensorIn: '(B, 32, 16, 64)',
        tensorOut: '(B, 64, 8, 32)',
        specs: [
          'Conv2d(32 → 64, kernel 3×3, padding = 1)',
          'BatchNorm2d + ReLU',
          'MaxPool2d(2, 2): giảm H (16 → 8) và đưa W về đúng 32 (64 → 32)',
        ],
        formula: '(B, 32, 16, 64) → Conv(3×3, p=1) → Pool(2,2) → (B, 64, 8, 32)',
        explanation:
          'Block 2 tăng gấp đôi số kênh lên 64 để biểu diễn các bộ phận ký tự phức tạp hơn (vòng khép kín của số 0/8/9, nét chéo của chữ A/K/X). Quan trọng nhất: chiều rộng W chạm mốc 32 và sẽ được GIỮ NGUYÊN từ đây đến cuối CNN.',
        whyItMatters:
          'Mỗi cột trong 32 cột ngang tương ứng với một dải dọc rộng 4 pixel trên ảnh 128 pixel gốc (nhưng có trường tiếp nhận rộng hơn nhiều nhờ các lớp Conv 3×3 xếp chồng).',
        commonPitfall:
          'Nếu tiếp tục dùng Pool(2,2) ở các khối sau, W sẽ tụt xuống 16 hoặc 8 — quá ngắn để CTC chèn token blank giữa các ký tự giống nhau (ví dụ biển "88888" cần ít nhất 9 bước thời gian!).',
      },
      {
        id: 's3-b3',
        index: '03',
        title: 'CNN Block 3 (128 kênh, Không Pool)',
        shortTitle: 'Block 3',
        tensorIn: '(B, 64, 8, 32)',
        tensorOut: '(B, 128, 8, 32)',
        specs: [
          'Conv2d(64 → 128, kernel 3×3, padding = 1)',
          'BatchNorm2d + ReLU',
          'Không Pool: giữ nguyên hoàn toàn không gian (8 × 32), chỉ tăng độ sâu ngữ nghĩa lên 128 kênh',
        ],
        formula: '(B, 64, 8, 32) → Conv(3×3, p=1) → No Pool → (B, 128, 8, 32)',
        explanation:
          'Việc bỏ qua Pooling ở Block 3 giúp mạng tăng độ sâu biểu diễn (64 → 128 kênh) và mở rộng trường tiếp nhận mà không làm mất thông tin không gian dọc/ngang quá sớm.',
        whyItMatters:
          'Phân biệt các ký tự dễ nhầm như "B" và "8", "D" và "0", "F" và "E" đòi hỏi bảo toàn cấu trúc chi tiết ở độ phân giải trung gian 8×32 trước khi nén dọc tiếp.',
        commonPitfall:
          'Nhiều người đọc lướt tưởng cả 5 khối CNN đều có Pooling; thực tế Block 3 là khối duy nhất KHÔNG Pool.',
      },
      {
        id: 's3-b4',
        index: '04',
        title: 'CNN Block 4 (128 kênh, Pool bất đối xứng 2×1)',
        shortTitle: 'Block 4',
        tensorIn: '(B, 128, 8, 32)',
        tensorOut: '(B, 128, 4, 32)',
        specs: [
          'Conv2d(128 → 128, kernel 3×3, padding = 1)',
          'BatchNorm2d + ReLU',
          'MaxPool2d(2, 1): nén chiều cao H từ 8 → 4, GIỮ NGUYÊN chiều rộng W = 32',
        ],
        formula: '(B, 128, 8, 32) → Pool(2, 1) → (B, 128, 4, 32)',
        explanation:
          'Pooling hình chữ nhật (2, 1) là kỹ thuật kinh điển của kiến trúc CRNN: nó chỉ gom đặc trưng theo trục dọc (chiều cao ký tự) và hoàn toàn giữ nguyên mật độ lấy mẫu theo trục ngang (thứ tự đọc từ trái sang phải).',
        whyItMatters:
          'Chiều rộng W = 32 chính là độ dài chuỗi T = 32 cho BiGRU và CTC. Bảo toàn W = 32 đảm bảo mỗi ký tự trên biển số chiếm nhiều bước thời gian, dễ căn chỉnh CTC kể cả với các nét mảnh như số "1" hay dấu ".".',
        commonPitfall:
          'Viết nhầm Pool(1, 2) thay vì Pool(2, 1) sẽ làm giảm W còn 16 và giữ H = 8 — đi ngược hoàn toàn mục đích của CRNN.',
      },
      {
        id: 's3-b5',
        index: '05',
        title: 'CNN Block 5 (192 kênh, Pool bất đối xứng 2×1)',
        shortTitle: 'Block 5',
        tensorIn: '(B, 128, 4, 32)',
        tensorOut: '(B, 192, 2, 32)',
        specs: [
          'Conv2d(128 → 192, kernel 3×3, padding = 1)',
          'BatchNorm2d + ReLU',
          'MaxPool2d(2, 1): nén tiếp chiều cao H từ 4 → 2, giữ nguyên W = 32',
        ],
        formula: '(B, 128, 4, 32) → Conv(128→192) → Pool(2, 1) → (B, 192, 2, 32)',
        explanation:
          'Kết thúc phần trích xuất đặc trưng ảnh, mỗi dòng biển số 32×128 được cô đọng thành bản đồ 192 kênh × cao 2 × rộng 32. Lưu ý chiều cao H = 2 (chưa về 1) giúp giữ lại sự phân biệt nửa trên và nửa dưới của từng ký tự (rất hữu ích phân biệt "6" vs "9", "P" vs "b").',
        whyItMatters:
          'Giữ H = 2 thay vì nén về H = 1 giúp bảo tồn cấu trúc trên/dưới của ký tự khi trải phẳng 192 × 2 = 384 ở bước Map-to-Sequence ngay sau đó.',
        commonPitfall:
          'Tưởng rằng CRNN luôn phải nén H về đúng 1. Ở kiến trúc tối ưu này, H dừng ở 2 rồi gộp kênh × cao thành 192 × 2 = 384.',
      },
      {
        id: 's3-b6',
        index: '06',
        title: 'Map-to-Sequence (Chuyển bản đồ 2D thành chuỗi 1D)',
        shortTitle: 'Map-to-Seq',
        tensorIn: '(B, 192, 2, 32)',
        tensorOut: '(B, 32, 128)',
        specs: [
          'Permute(0, 3, 1, 2): đưa trục rộng W=32 lên làm trục thời gian T → (B, 32, 192, 2)',
          'Reshape: gộp hai trục (C=192, H=2) thành một vector 192 × 2 = 384 chiều → (B, 32, 384)',
          'Linear(384 → 128) + ReLU: nén chiều đặc trưng mỗi bước thời gian về 128 → (B, 32, 128)',
        ],
        formula: '(B, 192, 2, 32) —Permute→ (B, 32, 192, 2) —Reshape→ (B, 32, 384) —Linear+ReLU→ (B, 32, 128)',
        explanation:
          'Đây là cây cầu toán học nối mạng tích chập 2D (CNN) với mạng hồi quy 1D (BiGRU). Ta đọc bản đồ đặc trưng theo từng lát cắt dọc từ trái sang phải (32 lát cắt), ghép nửa trên và nửa dưới của 192 kênh thành vector 384 chiều rồi chiếu tuyến tính về 128 chiều gọn nhẹ.',
        whyItMatters:
          'Chiếu giảm từ 384 xuống 128 trước khi vào BiGRU giúp giảm đáng kể số lượng tham số ma trận trọng số của GRU, giữ file plate_ocr_line.onnx siêu nhẹ và chạy nhanh.',
        commonPitfall:
          'Nếu Reshape trước khi Permute sẽ làm trộn lẫn tọa độ thời gian (trái-phải) với chiều kênh, khiến chuỗi hoàn toàn vô nghĩa.',
      },
      {
        id: 's3-b7',
        index: '07',
        title: 'BiGRU 2 lớp (Mạng hồi quy hai chiều)',
        shortTitle: 'BiGRU (2 lớp)',
        tensorIn: '(B, T=32, 128)',
        tensorOut: '(B, T=32, 256)',
        specs: [
          'GRU(input_size=128, hidden_size=128, num_layers=2, dropout=0.2, bidirectional=True)',
          'Xử lý hai chiều đồng thời: trái → phải (forward) và phải → trái (backward)',
          'Ghép trạng thái ẩn 2 chiều: 128 + 128 = 256 chiều tại mỗi bước t ∈ [1..32]',
        ],
        formula: 'h_t = [ h_t^(→) ∥ h_t^(←) ] ∈ ℝ²⁵⁶   (với h_t^(→), h_t^(←) ∈ ℝ¹²⁸)',
        explanation:
          'BiGRU mô hình hóa sự phụ thuộc ngữ cảnh giữa các bước thời gian lân cận. Khi gặp một ký tự bị mờ, xước hoặc dính bụi (ví dụ đứng ở vị trí mã tỉnh 2 số đầu hoặc seri chữ cái), BiGRU kết hợp thông tin từ cả phía trước và phía sau để suy luận chính xác ký tự đó là gì.',
        whyItMatters:
          'Chọn GRU thay vì LSTM giảm từ 3 cổng (input, forget, output) xuống 2 cổng (reset, update) và bỏ cell state riêng biệt — giảm ~25% tham số và tăng tốc độ suy luận ONNX trong khi vẫn giữ độ chính xác tương đương trên chuỗi ngắn T=32.',
        commonPitfall:
          'Quên rằng hidden_size = 128 cho MỖI chiều, nên đầu ra của BiGRU hai chiều là 2 × 128 = 256 (không phải 128). Dropout = 0.2 áp dụng giữa lớp GRU thứ nhất và lớp thứ hai trong quá trình huấn luyện.',
      },
      {
        id: 's3-b8',
        index: '08',
        title: 'Transcription (Lớp kết nối đầy đủ FC)',
        shortTitle: 'Transcription',
        tensorIn: '(B, T=32, 256)',
        tensorOut: '(T=32, B, 39)',
        specs: [
          'Linear(256 → 39): ánh xạ mỗi bước thời gian thành logits cho 39 lớp',
          'Permute(1, 0, 2): chuyển từ (B, 32, 39) về (32, B, 39) theo chuẩn CTCLoss',
          'Bảng ký tự 39 lớp = 38 ký tự thực (0–9 [10], A–Z [26], "." [1], "-" [1]) + 1 token blank (ε)',
        ],
        formula: '39 lớp = 10 (chữ số) + 26 (chữ cái A-Z) + 2 (".", "-") + 1 (CTC blank ε)',
        explanation:
          'Lớp Transcription dịch vector ngữ cảnh 256 chiều tại từng lát cắt t thành phân bố xác suất trên toàn bộ từ điển 39 lớp. Thứ tự trục (T, B, C) = (32, B, 39) tương thích trực tiếp với hàm torch.nn.CTCLoss.',
        whyItMatters:
          'Token blank (ε) KHÔNG phải dấu cách (space); nó là ký hiệu đặc biệt của CTC để đánh dấu "không phát ra ký tự mới tại bước này" và để phân tách hai ký tự giống hệt nhau đứng liền kề (như "8888" trong "59-S1 8888").',
        commonPitfall:
          'Đếm sót dấu chấm "." và dấu gạch ngang "-" (cần thiết cho biển 5 số kiểu "29-A2 / 123.45") hoặc quên cộng thêm 1 cho token blank (38 + 1 = 39).',
      },
      {
        id: 's3-b9',
        index: '09',
        title: 'CTC Loss / Greedy Decode & Khớp mẫu VN',
        shortTitle: 'CTC Decode',
        tensorIn: 'Logits (32, B, 39) cho cả nhánh 1 dòng & 2 dòng',
        tensorOut: 'Chuỗi biển số cuối cùng (vd: "29-A2 3523")',
        specs: [
          'Greedy Decode: Tại mỗi bước t = 1..32, chọn lớp có xác suất cao nhất (argmax)',
          'Quy tắc CTC: (1) Gộp các ký tự lặp liên tiếp → (2) Loại bỏ toàn bộ token blank (ε)',
          'So sánh xác suất P giữa nhánh 1 dòng và nhánh 2 dòng → Chọn phương án P cao nhất',
          'Hậu kiểm khớp mẫu cú pháp biển số xe máy Việt Nam (mã tỉnh, seri, nhóm số)',
          'Tỷ lệ chia dữ liệu huấn luyện CRNN: Train 94.5% | Val 4.1% | Test 1.4%',
        ],
        formula: 'B("22ε99-εAAε22") → gộp lặp: "2ε9-εAε2" → bỏ ε: "29-A2"',
        explanation:
          'Khi huấn luyện, CTC Loss cộng xác suất của MỌI đường căn chỉnh hợp lệ ánh xạ về nhãn đúng (bằng thuật toán quy hoạch động Forward-Backward) mà không cần nhãn vị trí từng ký tự. Khi suy luận, Greedy Decode lấy argmax từng bước, gộp lặp rồi xóa blank, sau đó ghép 2 dòng (nếu nhánh 2 dòng thắng) và xác thực theo quy tắc biển số Việt Nam.',
        whyItMatters:
          'Giải thích tại sao ký tự "8888" không bị gộp thành "8": CTC bắt buộc chèn ít nhất một token blank giữa hai số 8 liền kề ("8ε8ε8ε8"), nên bước gộp lặp giữ lại đủ bốn số 8 trước khi xóa ε!',
        commonPitfall:
          'Thực hiện sai thứ tự giải mã CTC: nếu xóa blank TRƯỚC khi gộp lặp, chuỗi "8ε8" sẽ biến thành "88" rồi bị gộp sai thành một chữ "8" duy nhất!',
      },
    ],
    defenseQAs: [
      {
        question: 'Tại sao Block 4 và Block 5 của CRNN lại dùng Pool(2, 1) thay vì Pool(2, 2) như Block 1 và 2?',
        answer:
          'Chiều rộng W của bản đồ đặc trưng sẽ trở thành trục thời gian T của BiGRU và CTC. Sau Block 2, W đã giảm từ 128 xuống 32. Nếu tiếp tục Pool(2,2) ở Block 4 và 5, W sẽ bị nén còn 8 — quá ít bước thời gian để CTC biểu diễn một dòng có 5–6 ký tự kèm các token blank ngăn cách. Dùng Pool(2,1) chỉ nén chiều cao H (8→4→2) trong khi bảo toàn hoàn toàn T = 32.',
      },
      {
        question: 'Giải thích cơ chế CTC giúp nhận dạng chính xác biển số có các số lặp liên tiếp như "59-S1 8888"?',
        answer:
          'CTC sử dụng một token đặc biệt gọi là blank (ε). Quy tắc giải mã bắt buộc thực hiện theo đúng thứ tự: (1) Gộp các ký tự giống nhau đứng liền kề, sau đó (2) Xóa toàn bộ token blank. Do đó, chuỗi "8, 8, ε, 8, ε, 8, 8, ε, 8" sau bước 1 thành "8, ε, 8, ε, 8, ε, 8", và sau bước 2 khôi phục chuẩn xác "8888".',
      },
    ],
  },
  {
    id: 'stage4',
    slideLabel: 'Slide 04 / 04 · Dữ liệu thực nghiệm',
    shortName: 'Dữ liệu & Chống rò rỉ',
    title: 'Phân chia tập dữ liệu thực nghiệm',
    subtitle: 'Chống rò rỉ dữ liệu theo biển số xe máy & dHash ≤ 25 — Tỷ lệ Train / Val / Test',
    modelArtifact: 'YOLOv8n-pose (5.489 ảnh) · CRNN tn_E (27.000 ảnh + 1.631 test phụ)',
    accentHex: '#B45309',
    accentTextClass: 'text-amber-700',
    accentBgSoftClass: 'bg-amber-50/70',
    accentBorderClass: 'border-amber-200',
    summary:
      'Độ chính xác công bố chỉ có ý nghĩa khoa học khi tập kiểm thử hoàn toàn độc lập với tập huấn luyện. Giai đoạn thực nghiệm áp dụng cơ chế chống rò rỉ hai lớp (gom nhóm theo mã biển số + hàm băm cảm nhận dHash với khoảng cách Hamming ≤ 25), đảm bảo 0% rò rỉ biển số giữa Train, Val và Test.',
    keyTakeaways: [
      'Tập YOLOv8n-pose có tổng 5.489 ảnh: Train 4.256 (77,5%) · Val 798 (14,5%) · Test 435 (8,0%, gồm 266 test chung + 169 ảnh Q9) cùng 512 ảnh nền âm (không chứa biển số).',
      'Tập CRNN + CTC (tn_E) có tổng 27.000 ảnh chính: Train 25.504 (94,5%) · Val 1.113 (4,1%) · Test 383 (1,4%) cộng thêm 1.631 ảnh test phụ đánh giá độc lập.',
      'Chống rò rỉ theo hai lớp: (1) Gom nhóm theo mã biển số xe máy thực để cùng một xe không rơi vào hai tập; (2) Lọc ảnh gần trùng lặp bằng dHash với khoảng cách Hamming ≤ 25.',
      'Đạt cam kết 0% rò rỉ biển số giữa các tập, phản ánh đúng năng lực tổng quát hóa (generalization) ngoài thực tế.',
    ],
    blocks: [
      {
        id: 's4-b1',
        index: '01',
        title: 'Tập dữ liệu YOLOv8n-pose (5.489 ảnh)',
        shortTitle: 'Dataset YOLOv8n',
        tensorIn: 'Tổng 5.489 ảnh xe máy gắn nhãn Hộp + 4 góc',
        tensorOut: 'Train 4.256 (77,5%) · Val 798 (14,5%) · Test 435 (8,0%)',
        specs: [
          'Tổng cộng: 5.489 ảnh (4.256 + 798 + 435 = 5.489)',
          'Train: 4.256 ảnh (77,5%) — huấn luyện trọng số mô hình',
          'Val: 798 ảnh (14,5%) — tinh chỉnh siêu tham số, chọn checkpoint tốt nhất và ngưỡng conf',
          'Test: 435 ảnh (8,0%) — gồm 266 ảnh test chung + 169 ảnh miền thực địa Q9',
          'Bổ sung 512 ảnh nền âm (hard negatives — không chứa biển số)',
        ],
        formula: '4.256 (77,5%) + 798 (14,5%) + 435 (8,0%) = 5.489 ảnh  |  Test = 266 chung + 169 Q9',
        explanation:
          'Bộ dữ liệu phát hiện biển số được chia tỷ lệ kinh điển ~77.5 / 14.5 / 8.0. Tập Test bao gồm cả tập chung (266 ảnh) lẫn tập thực địa khu vực Q9 (169 ảnh) để đánh giá khả năng thích nghi với bối cảnh camera và điều kiện ánh sáng khác nhau.',
        whyItMatters:
          '512 ảnh nền âm (không chứa biển số — như mặt đường, biển hiệu, cột đèn, đuôi xe không biển) đóng vai trò cực kỳ quan trọng: chúng dạy nhánh phân loại của YOLOv8n-pose cách dự đoán xác suất thấp cho vật thể giống biển số, kéo giảm mạnh tỷ lệ báo động giả (False Positives).',
        commonPitfall:
          'Chỉ huấn luyện trên ảnh 100% có biển số khiến mô hình "nghiện" phát hiện biển số ở mọi khung hình, dễ nhận nhầm chữ trên áo khoác, bảng hiệu cửa hàng thành biển số xe.',
      },
      {
        id: 's4-b2',
        index: '02',
        title: 'Tập dữ liệu CRNN + CTC — tn_E (27.000 ảnh)',
        shortTitle: 'Dataset CRNN',
        tensorIn: 'Tổng 27.000 ảnh cắt dòng biển số + 1.631 ảnh test phụ',
        tensorOut: 'Train 25.504 (94,5%) · Val 1.113 (4,1%) · Test 383 (1,4%)',
        specs: [
          'Tổng tập chính tn_E: 27.000 ảnh (25.504 + 1.113 + 383 = 27.000)',
          'Train: 25.504 ảnh (94,5%) — tối đa hóa số tổ hợp ký tự và biến thể phông/ánh sáng cho CRNN',
          'Val: 1.113 ảnh (4,1%) — theo dõi CTC Loss và Character/Plate Accuracy từng epoch',
          'Test chính: 383 ảnh (1,4%) + mở rộng đánh giá trên 1.631 ảnh test phụ độc lập',
          'Cam kết 0% rò rỉ biển số giữa Train, Val, Test và Test phụ',
        ],
        formula: '25.504 (94,5%) + 1.113 (4,1%) + 383 (1,4%) = 27.000 ảnh  (+ 1.631 ảnh test phụ)',
        explanation:
          'Với quy mô dữ liệu lớn (27.000 ảnh), chỉ cần ~1.113 ảnh Val và ~383 ảnh Test chính (kèm 1.631 ảnh test phụ = hơn 2.000 mẫu kiểm thử thực tế) đã đủ độ tin cậy thống kê, cho phép dành tới 94,5% (25.504 ảnh) cho tập Train để mạng BiGRU học đa dạng tối đa các tổ hợp chữ-số, vết xước, bóng đổ và độ mờ.',
        whyItMatters:
          'Trong học sâu dữ liệu lớn, không cần cố chấp chia 80/10/10 nếu tập Val/Test đã đạt hàng nghìn mẫu độc lập; ưu tiên tăng Train lên 94,5% giúp nâng cao trực tiếp tỷ lệ nhận dạng đúng toàn biển (Full-Plate Accuracy).',
        commonPitfall:
          'Nhìn thấy "Test 1,4% (383 ảnh)" mà hiểu nhầm tập kiểm thử quá ít — cần nhớ ngay bên cạnh còn có +1.631 ảnh test phụ độc lập (tổng cộng 2.014 ảnh kiểm thử cho CRNN)!',
      },
      {
        id: 's4-b3',
        index: '03',
        title: 'Cơ chế chống rò rỉ 2 lớp: Nhóm biển số & dHash ≤ 25',
        shortTitle: 'Chống rò rỉ dHash',
        tensorIn: 'Toàn bộ kho ảnh thô + nhãn chuỗi biển số',
        tensorOut: 'Các cụm ảnh độc lập (Connected Components) → 0% rò rỉ biển số',
        specs: [
          'Lớp 1 — Gom nhóm theo biển số: Mọi ảnh chụp cùng một biển số (vd "29-A2 3523") buộc nằm chung một tập (hoặc toàn bộ ở Train, hoặc toàn bộ ở Val/Test)',
          'Lớp 2 — Băm cảm nhận dHash (Difference Hash 64-bit): Phát hiện ảnh gần trùng lặp (chụp liên tiếp từ video, cắt lại, hoặc đổi sáng nhẹ)',
          'Ngưỡng khoảng cách Hamming ≤ 25 bit: Hai ảnh có dHash cách nhau ≤ 25 bit được coi là tương đồng và gom chung một cụm trước khi chia tập',
          'Kết quả: 0% rò rỉ biển số giữa các tập Train / Val / Test',
        ],
        formula: 'd_Hamming(dHash(I₁), dHash(I₂)) = Σ_{k=1}^{64} (b₁[k] ⊕ b₂[k]) ≤ 25  ⇒  Cùng cụm',
        explanation:
          'Nếu cắt nhiều khung hình từ cùng một video giao thông rồi chia ngẫu nhiên (random split), khung hình thứ 10 có thể rơi vào Train còn khung hình thứ 11 (gần giống hệt!) rơi vào Test. Mô hình chỉ cần "học thuộc lòng" nền xe hoặc vết bẩn trên biển số đó là đạt điểm Test ảo 99%. Cơ chế gom nhóm theo biển số kết hợp dHash ≤ 25 cắt đứt hoàn toàn con đường rò rỉ này.',
        whyItMatters:
          'dHash so sánh độ sáng tương đối giữa các cặp pixel liền kề trên ảnh thu nhỏ 9×8 (tạo 8×8 = 64 bit), nên rất bền vững trước thay đổi độ sáng, độ tương phản và kích thước ảnh, phát hiện được cả những ảnh trùng lặp dù nhãn bị gõ sai hoặc ảnh không có biển số.',
        commonPitfall:
          'Chỉ chống rò rỉ theo nhãn chuỗi biển số vẫn có thể lọt các ảnh nền âm giống hệt nhau hoặc ảnh cùng bối cảnh góc máy chụp liên tiếp; kết hợp thêm dHash ≤ 25 bịt kín cả lỗ hổng tương đồng thị giác lẫn lỗ hổng định danh biển số.',
      },
    ],
    defenseQAs: [
      {
        question: 'Tại sao chia ngẫu nhiên (random split) lại nguy hiểm trong bài toán nhận dạng biển số, và dHash ≤ 25 hoạt động thế nào?',
        answer:
          'Dữ liệu biển số thường thu từ camera/video nên một xe có nhiều khung hình gần giống nhau. Chia ngẫu nhiên làm cùng một xe xuất hiện ở cả Train và Test (data leakage), khiến điểm Test cao giả tạo. Hệ thống khắc phục bằng hai lớp: gom toàn bộ ảnh cùng mã biển số vào chung một tập, đồng thời tính mã băm cảm nhận 64-bit dHash (so sánh gradient ngang trên lưới 9×8) — bất kỳ cặp ảnh nào có khoảng cách Hamming ≤ 25 bit đều bị gom chung cụm để đạt 0% rò rỉ.',
      },
      {
        question: '512 ảnh nền âm trong tập YOLOv8n-pose và +1.631 ảnh test phụ trong tập CRNN có ý nghĩa gì?',
        answer:
          '512 ảnh nền âm (không có biển số) giúp YOLOv8n-pose học cách từ chối các vật thể gây nhầm lẫn ngoài đường phố như biển quảng cáo hay tem xe, giảm mạnh False Positive. Trong khi đó, +1.631 ảnh test phụ mở rộng quy mô đánh giá độc lập cho CRNN bên cạnh 383 ảnh test chính (1,4%), tăng độ tin cậy thống kê mà không làm giảm lượng dữ liệu huấn luyện (94,5%).',
      },
    ],
  },
];

export const PIPELINE_TRACE_STEPS: TraceStep[] = [
  {
    id: 't1',
    stepNumber: 1,
    stageId: 'stage1',
    stageLabel: 'Giai đoạn 1 · YOLOv8n-pose',
    name: 'Input Tensor (Letterbox 896×896)',
    tensorShape: 'X ∈ ℝ^(1 × 3 × 896 × 896)',
    operation: 'Letterbox giữ tỷ lệ + Padding = 114 + RGB [0, 1]',
    rationale: 'Giữ nguyên hình học góc biển số, tăng độ phân giải cho biển xe máy nhỏ.',
  },
  {
    id: 't2',
    stepNumber: 2,
    stageId: 'stage1',
    stageLabel: 'Giai đoạn 1 · YOLOv8n-pose',
    name: 'Backbone CSPDarknet (Stem → P3, P4, P5 + SPPF)',
    tensorShape: 'P3(112×112), P4(56×56), P5(28×28)',
    operation: 'Conv(3→32,s=2) + C2f đa tầng + SPPF (Pool 5×5)',
    rationale: 'Trích xuất đặc trưng đa tỷ lệ ở stride 8, 16, 32 cho biển xa lẫn biển gần.',
  },
  {
    id: 't3',
    stepNumber: 3,
    stageId: 'stage1',
    stageLabel: 'Giai đoạn 1 · YOLOv8n-pose',
    name: 'Neck PAN-FPN',
    tensorShape: '3 bản đồ hợp nhất P3, P4, P5',
    operation: 'Top-Down FPN (Upsample+Concat) ↔ Bottom-Up PAN (Conv s=2+Concat)',
    rationale: 'Kết hợp ngữ nghĩa sâu và vị trí góc chính xác ở mọi kích thước.',
  },
  {
    id: 't4',
    stepNumber: 4,
    stageId: 'stage1',
    stageLabel: 'Giai đoạn 1 · YOLOv8n-pose',
    name: 'Decoupled Pose Head',
    tensorShape: 'Box(cx,cy,w,h) + Cls + 4×(x,y,vis)',
    operation: 'Loss Box/Cls: CIoU + DFL + BCE | Loss Kpt: OKS / L2',
    rationale: 'Tách riêng nhánh phân loại hộp và hồi quy 4 góc tránh xung đột gradient.',
  },
  {
    id: 't5',
    stepNumber: 5,
    stageId: 'stage1',
    stageLabel: 'Giai đoạn 1 · YOLOv8n-pose',
    name: 'Lọc conf ≥ 0.4 & NMS',
    tensorShape: 'Box "Bienso" + [TL, TR, BR, BL]',
    operation: 'Ngưỡng conf ≥ 0.4 + Non-Maximum Suppression + chuẩn hóa thứ tự 4 góc',
    rationale: 'Loại nhiễu và đảm bảo thứ tự góc thuận chiều kim đồng hồ cho Homography.',
  },
  {
    id: 't6',
    stepNumber: 6,
    stageId: 'stage2',
    stageLabel: 'Giai đoạn 2 · Homography',
    name: 'Nới lề 6% quanh tâm tứ giác',
    tensorShape: '4 điểm P_src mở rộng +6%',
    operation: 'P\'_i = C + 1.06 · (P_i − C)',
    rationale: 'Tránh cắt mất nét ký tự sát viền khi keypoint có sai số vài pixel.',
  },
  {
    id: 't7',
    stepNumber: 7,
    stageId: 'stage2',
    stageLabel: 'Giai đoạn 2 · Homography',
    name: 'Ước lượng Homography H (DLT / SVD)',
    tensorShape: 'H ∈ ℝ^(3 × 3) (8 DoF, h33 = 1)',
    operation: 'Giải hệ thuần nhất A · h = 0 từ 4 cặp điểm P_src ↔ P_dst',
    rationale: 'Mô hình hóa chính xác phép chiếu phối cảnh của mặt phẳng biển số 3D.',
  },
  {
    id: 't8',
    stepNumber: 8,
    stageId: 'stage2',
    stageLabel: 'Giai đoạn 2 · Homography',
    name: 'Biến đổi phối cảnh (cv2.warpPerspective)',
    tensorShape: 'Ảnh phẳng I_rect (W_out × H_out)',
    operation: 'Ánh xạ ngược (u,v)ᵀ ~ H·(x,y,1)ᵀ + Nội suy song tuyến tính (bilinear)',
    rationale: 'Nắn phẳng biển số nghiêng thành hình chữ nhật trực diện không lỗ hổng pixel.',
  },
  {
    id: 't9',
    stepNumber: 9,
    stageId: 'stage2',
    stageLabel: 'Giai đoạn 2 · Homography',
    name: 'Tách dòng thích ứng & Grayscale Resize',
    tensorShape: 'Các dòng xám 32 × 128',
    operation: 'Thử song song 1 dòng & 2 dòng (h/2) → Ảnh xám → Resize 32×128',
    rationale: 'Khắc phục triệt để lỗi ngưỡng tỷ lệ cứng w/h < 2.2 trên biển xe máy.',
  },
  {
    id: 't10',
    stepNumber: 10,
    stageId: 'stage2',
    stageLabel: 'Giai đoạn 2 · Homography',
    name: 'Tensor OCR đầu vào CRNN',
    tensorShape: 'X_line ∈ ℝ^(B × 1 × 32 × 128)',
    operation: 'Chuẩn hóa tuyến tính pixel về [-1, 1]',
    rationale: 'Đồng bộ phân bố đối xứng quanh 0 cho mạng plate_ocr_line.onnx.',
  },
  {
    id: 't11',
    stepNumber: 11,
    stageId: 'stage3',
    stageLabel: 'Giai đoạn 3 · CRNN + CTC',
    name: 'CNN Blocks 1 → 2 (Pool 2×2)',
    tensorShape: '(B, 32, 16, 64) → (B, 64, 8, 32)',
    operation: 'Conv 3×3 (p=1) + BN + ReLU + Pool(2,2) hai lần',
    rationale: 'Trích xuất nét cơ bản và đưa chiều rộng W về mốc 32 bước thời gian.',
  },
  {
    id: 't12',
    stepNumber: 12,
    stageId: 'stage3',
    stageLabel: 'Giai đoạn 3 · CRNN + CTC',
    name: 'CNN Blocks 3 → 5 (No Pool → Pool 2×1)',
    tensorShape: '(B, 128, 8, 32) → (B, 128, 4, 32) → (B, 192, 2, 32)',
    operation: 'Block 3 không Pool; Block 4 & 5 dùng Pool(2,1)',
    rationale: 'Nén chiều cao H xuống 2 nhưng bảo toàn trục ngang W = 32 cho chuỗi ký tự.',
  },
  {
    id: 't13',
    stepNumber: 13,
    stageId: 'stage3',
    stageLabel: 'Giai đoạn 3 · CRNN + CTC',
    name: 'Map-to-Sequence',
    tensorShape: '(B, 32, 384) → (B, 32, 128)',
    operation: 'Permute(0,3,1,2) + Reshape(192×2=384) + Linear(384→128) + ReLU',
    rationale: 'Chuyển bản đồ đặc trưng 2D thành chuỗi 32 vector đặc trưng theo trục trái-phải.',
  },
  {
    id: 't14',
    stepNumber: 14,
    stageId: 'stage3',
    stageLabel: 'Giai đoạn 3 · CRNN + CTC',
    name: 'BiGRU (2 lớp) & Transcription FC',
    tensorShape: '(B, T=32, 256) → (32, B, 39)',
    operation: 'BiGRU(in=128, h=128, drop=0.2) → Linear(256→39) + Permute(1,0,2)',
    rationale: 'Học ngữ cảnh ký tự 2 chiều và xuất logits cho 38 ký tự + 1 blank.',
  },
  {
    id: 't15',
    stepNumber: 15,
    stageId: 'stage3',
    stageLabel: 'Giai đoạn 3 · CRNN + CTC',
    name: 'CTC Greedy Decode & Khớp mẫu VN',
    tensorShape: 'Chuỗi kết quả: "29-A2 3523"',
    operation: 'Gộp lặp liên tiếp → Bỏ blank → Chọn P cao nhất → Khớp mẫu biển VN',
    rationale: 'Đọc chuỗi độ dài biến thiên không cần cắt ký tự, xử lý chuẩn các số lặp.',
  },
  {
    id: 't16',
    stepNumber: 16,
    stageId: 'stage4',
    stageLabel: 'Dữ liệu thực nghiệm',
    name: 'Phân chia chống rò rỉ (Biển số + dHash ≤ 25)',
    tensorShape: 'YOLO: 5.489 (+512 âm) · CRNN: 27.000 (+1.631 phụ)',
    operation: 'Gom nhóm theo biển số & Hamming(dHash) ≤ 25 → 0% rò rỉ',
    rationale: 'Đảm bảo đánh giá khách quan, không rò rỉ dữ liệu giữa Train, Val và Test.',
  },
];
