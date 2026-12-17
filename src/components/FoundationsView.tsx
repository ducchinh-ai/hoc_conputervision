import React, { useState, useMemo } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { CORE_PILLARS, GLOSSARY_TERMS, type GlossaryCategory } from '../data/foundations';
import type { StageId } from '../data/curriculum';

interface FoundationsViewProps {
  onStartVisualModel: () => void;
  onJumpToStage: (stageId: StageId) => void;
}

type ChapterId = 'pixels' | 'blocks' | 'pillars' | 'glossary';

// A crisp 5x5 grayscale pixel matrix forming the digit "2" (0..255)
const DIGIT_2_MATRIX: number[][] = [
  [20, 235, 240, 225, 25],
  [18, 30, 28, 245, 22],
  [24, 210, 240, 230, 15],
  [235, 220, 32, 20, 18],
  [242, 248, 238, 245, 28],
];

// A 4x4 feature activation grid to visually demonstrate Pool(2,2) vs Pool(2,1)
const POOL_DEMO_GRID: number[][] = [
  [1, 8, 3, 2],
  [4, 2, 7, 5],
  [6, 3, 9, 1],
  [2, 5, 4, 8],
];

export const FoundationsView: React.FC<FoundationsViewProps> = ({
  onStartVisualModel,
  onJumpToStage,
}) => {
  const [chapter, setChapter] = useState<ChapterId>('pixels');

  // Interactive Widget 1: Pixel & Tensor Normalization
  const [colorMode, setColorMode] = useState<'rgb' | 'gray'>('rgb');
  const [normMode, setNormMode] = useState<'raw' | 'yolo' | 'crnn'>('raw');
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 0, c: 2 });

  // Interactive Widget 2: ReLU & Pooling playground
  const [reluInput, setReluInput] = useState<number>(-2.5);
  const [poolType, setPoolType] = useState<'2x2' | '2x1'>('2x1');

  // Glossary Search & Filter
  const [glossaryFilter, setGlossaryFilter] = useState<'all' | GlossaryCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const formatPixel = (val: number): string => {
    if (normMode === 'raw') return String(val);
    if (normMode === 'yolo') return (val / 255).toFixed(2);
    return ((val / 255 - 0.5) / 0.5).toFixed(2);
  };

  const selectedRawVal = DIGIT_2_MATRIX[selectedCell.r][selectedCell.c];
  const reluOutput = Math.max(0, reluInput);

  const pooledResult = useMemo(() => {
    if (poolType === '2x2') {
      // 4x4 -> 2x2
      return [
        [
          Math.max(POOL_DEMO_GRID[0][0], POOL_DEMO_GRID[0][1], POOL_DEMO_GRID[1][0], POOL_DEMO_GRID[1][1]),
          Math.max(POOL_DEMO_GRID[0][2], POOL_DEMO_GRID[0][3], POOL_DEMO_GRID[1][2], POOL_DEMO_GRID[1][3]),
        ],
        [
          Math.max(POOL_DEMO_GRID[2][0], POOL_DEMO_GRID[2][1], POOL_DEMO_GRID[3][0], POOL_DEMO_GRID[3][1]),
          Math.max(POOL_DEMO_GRID[2][2], POOL_DEMO_GRID[2][3], POOL_DEMO_GRID[3][2], POOL_DEMO_GRID[3][3]),
        ],
      ];
    }
    // Pool(2,1): 4x4 -> 2x4 (only halves height, keeps all 4 columns!)
    return [
      [0, 1, 2, 3].map((col) => Math.max(POOL_DEMO_GRID[0][col], POOL_DEMO_GRID[1][col])),
      [0, 1, 2, 3].map((col) => Math.max(POOL_DEMO_GRID[2][col], POOL_DEMO_GRID[3][col])),
    ];
  }, [poolType]);

  const filteredGlossary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      if (glossaryFilter !== 'all' && item.category !== glossaryFilter) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.plainMeaning.toLowerCase().includes(q)
      );
    });
  }, [glossaryFilter, searchQuery]);

  const CHAPTERS: { id: ChapterId; num: string; label: string }[] = [
    { id: 'pixels', num: '01', label: 'Ảnh & Tensor' },
    { id: 'blocks', num: '02', label: 'Conv · BN · ReLU · Pool' },
    { id: 'pillars', num: '03', label: 'CNN · YOLO · Homography · CRNN' },
    { id: 'glossary', num: '04', label: 'Từ điển giải mã (17 mục)' },
  ];

  return (
    <div className="space-y-8">
      {/* Intro Hero for Complete Beginners */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            Bước 0 · Kiến thức nhập môn Thị giác máy tính (Computer Vision từ con số 0)
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
            Hiểu hết nền tảng trước khi bước vào 4 slide kiến trúc
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            Thiết kế riêng cho người mới bắt đầu: giải thích mọi khái niệm như Pixel, Tensor, Conv, BN, ReLU,
            Pooling, YOLO, thuật toán bẻ phẳng Homography và CRNN bằng hình minh họa tương tác và ví dụ đời thường.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartVisualModel}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Đã nắm nền tảng · Vào xem Mô hình
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* 4-Step Beginner Chapter Switcher */}
      <div
        role="tablist"
        aria-label="Chọn bài học nền tảng Computer Vision"
        className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-slate-200/70 rounded-xl"
      >
        {CHAPTERS.map((ch) => {
          const active = chapter === ch.id;
          return (
            <button
              key={ch.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setChapter(ch.id)}
              className={`px-4 py-2.5 text-left rounded-lg transition-colors cursor-pointer ${
                active ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <span className="block text-[11px] font-mono text-blue-700 font-semibold">
                Bài {ch.num}
              </span>
              <span className="block text-xs sm:text-sm font-semibold mt-0.5 truncate">
                {ch.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* =====================================================================
       * CHAPTER 01: HOW COMPUTERS SEE IMAGES (PIXELS, RGB, GRAYSCALE, TENSOR)
       * ===================================================================== */}
      {chapter === 'pixels' && (
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-200">
              <p className="text-xs font-semibold text-blue-700">Bài 01 · Nguyên lý cốt lõi nhất của Thị giác máy tính</p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">
                Máy tính không thấy &ldquo;chiếc xe máy&rdquo; — nó chỉ thấy một bảng các con số (Pixel &amp; Tensor)
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Interactive Pixel Matrix Sandbox */}
              <div className="lg:col-span-6 p-6 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Bấm vào bất kỳ ô điểm ảnh nào của chữ số &ldquo;2&rdquo;:
                  </p>
                  <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg text-xs">
                    <button
                      type="button"
                      onClick={() => setColorMode('rgb')}
                      className={`px-2.5 py-1 font-medium rounded-md cursor-pointer ${
                        colorMode === 'rgb' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Ảnh màu RGB (3 kênh)
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorMode('gray')}
                      className={`px-2.5 py-1 font-medium rounded-md cursor-pointer ${
                        colorMode === 'gray' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                      }`}
                    >
                      Ảnh xám (1 kênh)
                    </button>
                  </div>
                </div>

                {/* Normalization mode */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-600 font-medium">Thang số:</span>
                  {(
                    [
                      { id: 'raw', label: 'Gốc [0, 255]' },
                      { id: 'yolo', label: 'Chuẩn hóa YOLO [0, 1]' },
                      { id: 'crnn', label: 'Chuẩn hóa CRNN [-1, 1]' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setNormMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg border font-medium cursor-pointer transition-colors ${
                        normMode === m.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* 5x5 Clickable Pixel Grid */}
                <div className="max-w-[300px] mx-auto grid grid-cols-5 gap-1.5">
                  {DIGIT_2_MATRIX.map((row, r) =>
                    row.map((val, c) => {
                      const isSel = selectedCell.r === r && selectedCell.c === c;
                      const isBright = val > 128;
                      const bgStyle =
                        colorMode === 'gray'
                          ? `rgb(${val}, ${val}, ${val})`
                          : isBright
                            ? `rgb(${Math.min(255, val)}, ${Math.min(255, val - 10)}, 255)`
                            : `rgb(${val + 10}, ${val + 20}, ${val + 38})`;
                      return (
                        <button
                          key={`${r}-${c}`}
                          type="button"
                          onClick={() => setSelectedCell({ r, c })}
                          style={{ backgroundColor: bgStyle }}
                          className={`aspect-square rounded-md flex items-center justify-center font-mono text-xs font-semibold tabular-nums cursor-pointer transition-transform ${
                            isBright ? 'text-slate-950' : 'text-white'
                          } ${isSel ? 'ring-2 ring-blue-600 ring-offset-2 scale-105' : 'border border-slate-300/60'}`}
                        >
                          {formatPixel(val)}
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-3.5 text-xs space-y-1">
                  <p className="font-semibold text-slate-900">
                    Ô đang chọn (hàng {selectedCell.r + 1}, cột {selectedCell.c + 1}):
                  </p>
                  <p className="font-mono text-slate-700 tabular-nums">
                    Giá trị gốc = {selectedRawVal} / 255 → Chuẩn YOLO [0, 1] = {(selectedRawVal / 255).toFixed(2)} → Chuẩn CRNN [-1, 1] = {((selectedRawVal / 255 - 0.5) / 0.5).toFixed(2)}
                  </p>
                  <p className="text-slate-500">
                    {colorMode === 'rgb'
                      ? 'Ảnh màu RGB có 3 lớp số (Đỏ, Xanh lá, Xanh dương) chồng lên nhau — giống đầu vào Giai đoạn 1 (YOLOv8n-pose).'
                      : 'Ảnh xám chỉ có đúng 1 lớp độ sáng từ tối (0) đến sáng (255) — nhẹ gấp 3 lần, dùng cho Giai đoạn 3 (CRNN).'}
                  </p>
                </div>
              </div>

              {/* Right Explanation: Decoding Tensor Notation (B, C, H, W) */}
              <div className="lg:col-span-6 p-6 space-y-5">
                <div>
                  <h3 className="text-base font-bold text-slate-950">
                    Cách đọc ký hiệu &ldquo;Tensor&rdquo; đầy ắp trong 4 slide
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                    Khi bạn thấy dòng chữ như <span className="font-mono font-semibold text-slate-900">X ∈ ℝ^(1 × 3 × 896 × 896)</span> hay{' '}
                    <span className="font-mono font-semibold text-slate-900">(B, 1, 32, 128)</span>, đừng hoảng — nó chỉ là{' '}
                    <strong>4 con số mô tả kích thước kiện hàng ảnh</strong> theo thứ tự cố định:
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="font-mono font-bold text-blue-700 text-sm">B — Batch</p>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      Số lượng ảnh đưa vào xử lý cùng một lúc (ví dụ B = 1 ảnh xe máy, hoặc B = 2 dòng biển số).
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="font-mono font-bold text-teal-700 text-sm">C — Channels</p>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      Số lớp thông tin: ảnh màu có C = 3 (R,G,B); ảnh xám có C = 1; sâu trong mạng tăng lên 32, 64, 128, 192 lớp đặc trưng.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="font-mono font-bold text-indigo-700 text-sm">H — Height</p>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      Chiều cao tính bằng pixel (ví dụ 896 pixel cho YOLO, 32 pixel cho mỗi dòng chữ vào CRNN).
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                    <p className="font-mono font-bold text-amber-700 text-sm">W — Width</p>
                    <p className="mt-1 text-slate-700 leading-relaxed">
                      Chiều rộng tính bằng pixel (896 pixel cho YOLO, 128 pixel cho chiều dài dòng biển số).
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 space-y-2 text-sm">
                  <p className="font-semibold text-slate-900">Áp dụng đọc thử ngay hai công thức trong slide:</p>
                  <p className="text-slate-700">
                    • <span className="font-mono font-semibold text-blue-800">1 × 3 × 896 × 896</span> (Slide 01) = 1 ảnh màu RGB (3 kênh), cỡ vuông 896×896 pixel.
                  </p>
                  <p className="text-slate-700">
                    • <span className="font-mono font-semibold text-teal-800">B × 1 × 32 × 128</span> (Slide 02 &amp; 03) = B ảnh dòng biển số, ảnh xám (1 kênh), cao 32 × rộng 128 pixel.
                  </p>
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setChapter('blocks')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
                  >
                    Sang Bài 02: Conv, BN, ReLU &amp; Pooling
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =====================================================================
       * CHAPTER 02: BUILDING BLOCKS (CONV, BN, RELU, POOLING, STRIDE, PADDING)
       * ===================================================================== */}
      {chapter === 'blocks' && (
        <div className="space-y-6">
          {/* 6 Plain-Vietnamese Concept Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                tag: 'Conv · Convolution',
                title: 'Tích chập — Cây kính lúp tìm nét chữ',
                what: 'Đặt một khung nhỏ 3×3 (chứa 9 trọng số học được) trượt từng ô trên ảnh, nhân rồi cộng lại thành 1 con số mới.',
                example: 'Một bộ lọc chuyên phát hiện nét gạch ngang, bộ lọc khác tìm nét dọc, bộ lọc khác tìm vòng cong của số 0 và số 8.',
                inSlide: 'Conv 1→32, 3×3, p=1 nghĩa là dùng 32 cây kính lúp 3×3 khác nhau cùng quét ảnh 1 kênh để tạo 32 bản đồ nét.',
              },
              {
                tag: 'Padding (p=1) & Stride (s=2)',
                title: 'Viền đệm & Bước nhảy của kính lúp',
                what: 'Padding p=1 thêm 1 viền số 0 quanh ảnh để kích thước H×W giữ nguyên sau Conv 3×3. Stride s là bước nhảy: s=1 đi từng ô, s=2 nhảy cách ô làm giảm đôi kích thước.',
                example: 'Đi bộ bước 1 ô (s=1) nhìn kỹ từng chi tiết; bước dài 2 ô (s=2) đi nhanh gấp đôi và thu gọn bản đồ còn 1/2.',
                inSlide: 'Stem của YOLOv8 dùng Conv(3→32, s=2) để thu nhỏ 896 → 448; còn 5 khối CNN của CRNN đều dùng p=1.',
              },
              {
                tag: 'BN · Batch Normalization',
                title: 'Bộ ổn áp chuẩn hóa các con số',
                what: 'Sau phép nhân Conv, các con số có thể vọt lên rất lớn hoặc tụt quá nhỏ. BN tự động cân chỉnh lại toàn bộ con số về mức chuẩn (trung bình ~0, độ lệch ~1).',
                example: 'Giống bộ ổn áp điện: dù ảnh xe chụp ngoài nắng gắt hay trong hầm gửi xe tối, tín hiệu đi vào lớp sau vẫn ổn định.',
                inSlide: 'Cả 5 khối CNN ở Slide 03 đều viết "BN + ReLU" ngay sau lớp Conv.',
              },
              {
                tag: 'ReLU · max(0, x)',
                title: 'Công tắc lọc tín hiệu âm → 0',
                what: 'Hàm toán học cực ngắn: số âm đổi thành 0, số dương giữ nguyên. Đây là bước tạo tính "phi tuyến" giúp mạng học được đường cong và hình chữ phức tạp.',
                example: 'Như chiếc van một chiều: nếu kính lúp báo số dương (khớp nét chữ) thì cho đi tiếp, báo số âm (không khớp) thì tắt về 0.',
                inSlide: 'Xuất hiện ở mọi khối CNN và ngay sau lớp Linear(384→128) + ReLU ở Map-to-Sequence.',
              },
              {
                tag: 'Pool(2,2) & Pool(2,1)',
                title: 'Gộp ô lấy cực đại (Max Pooling)',
                what: 'Chia bản đồ thành các ô nhỏ rồi lấy đúng 1 con số lớn nhất đại diện cho cả ô — giúp ảnh gọn nhẹ hơn và bớt nhạy khi chữ hơi rung lệch 1–2 pixel.',
                example: 'Pool(2,2) thu gọn đều cả cao lẫn rộng; còn Pool(2,1) CHỈ ép chiều cao mà giữ nguyên từng cột từ trái sang phải.',
                inSlide: 'Bí quyết vàng của Slide 03: Block 4 & 5 dùng Pool(2,1) để giữ nguyên chiều rộng W = 32 làm trục thời gian đọc chữ!',
              },
              {
                tag: 'Linear (FC) & Dropout',
                title: 'Lớp kết nối đầy đủ & Chống học vẹt',
                what: 'Linear (FC) kết hợp mọi đặc trưng đã rút trích để đưa ra dự đoán cuối (như chọn 1 trong 39 ký tự). Dropout = 0.2 tạm ngắt ngẫu nhiên 20% dây nối lúc học để mạng không phụ thuộc vào một vài chi tiết cố định.',
                example: 'Dropout giống việc tập đọc biển số khi bị che ngẫu nhiên vài điểm nhỏ — nhờ vậy ra đường gặp biển xước vẫn đọc chuẩn.',
                inSlide: 'Linear(384→128), BiGRU(dropout=0.2), và Transcription Linear(256→39) ở Slide 03.',
              },
            ].map((card) => (
              <article key={card.tag} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-xs font-mono font-semibold text-blue-700">{card.tag}</p>
                  <h3 className="text-base font-bold text-slate-950">{card.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{card.what}</p>
                  <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
                    <strong className="text-slate-800">Ví dụ dễ hiểu:</strong> {card.example}
                  </p>
                </div>
                <p className="text-xs font-mono text-slate-500 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200">
                  {card.inSlide}
                </p>
              </article>
            ))}
          </section>

          {/* Interactive Micro-Widgets: Live ReLU Curve + Pool(2,2) vs Pool(2,1) Comparator */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Widget A: Live ReLU */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-blue-700">Thử nghiệm trực tiếp #1</p>
                <h3 className="text-lg font-bold text-slate-950 mt-0.5">
                  Kéo thử hàm ReLU(x) = max(0, x)
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Di chuyển thanh trượt từ số âm sang số dương để thấy ngay cách ReLU cắt bỏ số âm về 0.
                </p>
              </div>

              <svg viewBox="0 0 360 175" className="w-full h-auto bg-slate-50 rounded-lg border border-slate-200">
                {/* Axes */}
                <line x1="20" y1="135" x2="340" y2="135" stroke="#94A3B8" strokeWidth="1.2" />
                <line x1="180" y1="18" x2="180" y2="155" stroke="#94A3B8" strokeWidth="1.2" />
                <text x="332" y="150" fontSize="10" fill="#64748B" fontFamily="JetBrains Mono, monospace">x</text>
                <text x="188" y="28" fontSize="10" fill="#64748B" fontFamily="JetBrains Mono, monospace">ReLU(x)</text>
                <text x="166" y="149" fontSize="10" fill="#64748B" fontFamily="JetBrains Mono, monospace">0</text>

                {/* ReLU piecewise line: x in [-5, 5] mapped to [40, 320], y in [0, 5] mapped to [135, 30] */}
                <polyline
                  points="40,135 180,135 320,30"
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />

                {/* Active Point */}
                {(() => {
                  const px = 180 + (reluInput / 5) * 140;
                  const py = 135 - (reluOutput / 5) * 105;
                  return (
                    <g>
                      <line x1={px} y1="135" x2={px} y2={py} stroke="#0F766E" strokeDasharray="3 3" strokeWidth="1.2" />
                      <circle cx={px} cy={py} r="6" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
                      <text
                        x={Math.min(265, Math.max(30, px - 28))}
                        y={Math.max(24, py - 12)}
                        fontSize="11"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        fill="#0F766E"
                      >
                        ({reluInput.toFixed(1)} → {reluOutput.toFixed(1)})
                      </text>
                    </g>
                  );
                })()}
              </svg>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <label htmlFor="relu-slider" className="font-semibold text-slate-700">
                    Đầu vào x trước ReLU
                  </label>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    x = {reluInput.toFixed(1)}  ⇒  ReLU(x) = {reluOutput.toFixed(1)}
                  </span>
                </div>
                <input
                  id="relu-slider"
                  type="range"
                  min={-5}
                  max={5}
                  step={0.5}
                  value={reluInput}
                  onChange={(e) => setReluInput(parseFloat(e.target.value))}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>
            </div>

            {/* Widget B: Live Pool(2,2) vs Pool(2,1) */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-indigo-700">Thử nghiệm trực tiếp #2</p>
                  <h3 className="text-lg font-bold text-slate-950 mt-0.5">
                    Nhìn tận mắt sự khác nhau giữa Pool(2,2) và Pool(2,1)
                  </h3>
                </div>
                <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg text-xs">
                  <button
                    type="button"
                    onClick={() => setPoolType('2x2')}
                    className={`px-3 py-1.5 font-medium rounded-md cursor-pointer ${
                      poolType === '2x2' ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Pool(2, 2)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPoolType('2x1')}
                    className={`px-3 py-1.5 font-medium rounded-md cursor-pointer ${
                      poolType === '2x1' ? 'bg-indigo-700 text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Pool(2, 1) · CRNN
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-11 gap-3 items-center bg-slate-50 p-4 rounded-lg border border-slate-200">
                {/* Input 4x4 */}
                <div className="col-span-5">
                  <p className="text-[11px] font-mono text-slate-500 text-center mb-1.5">Trước Pool (4×4)</p>
                  <div className="grid grid-cols-4 gap-1 font-mono text-xs tabular-nums">
                    {POOL_DEMO_GRID.map((row, r) =>
                      row.map((val, c) => {
                        const groupBg =
                          poolType === '2x2'
                            ? (Math.floor(r / 2) + Math.floor(c / 2)) % 2 === 0
                              ? 'bg-blue-100 text-blue-950 border-blue-200'
                              : 'bg-teal-100 text-teal-950 border-teal-200'
                            : c % 2 === 0
                              ? r < 2
                                ? 'bg-indigo-100 text-indigo-950 border-indigo-200'
                                : 'bg-amber-100 text-amber-950 border-amber-200'
                              : r < 2
                                ? 'bg-teal-100 text-teal-950 border-teal-200'
                                : 'bg-slate-200 text-slate-900 border-slate-300';
                        return (
                          <div
                            key={`${r}-${c}`}
                            className={`aspect-square rounded border flex items-center justify-center font-semibold ${groupBg}`}
                          >
                            {val}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="col-span-1 text-center font-bold text-slate-400">→</div>

                {/* Output 2x2 or 2x4 */}
                <div className="col-span-5">
                  <p className="text-[11px] font-mono text-indigo-700 font-semibold text-center mb-1.5">
                    Sau {poolType === '2x2' ? 'Pool(2,2) → 2×2' : 'Pool(2,1) → 2×4'}
                  </p>
                  <div
                    className={`grid gap-1.5 font-mono text-xs tabular-nums mx-auto ${
                      poolType === '2x2' ? 'grid-cols-2 max-w-[100px]' : 'grid-cols-4'
                    }`}
                  >
                    {pooledResult.map((row, r) =>
                      row.map((val, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="aspect-square rounded bg-slate-900 text-white font-bold flex items-center justify-center"
                        >
                          {val}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                {poolType === '2x2'
                  ? 'Pool(2,2) gộp từng ô vuông 2×2 → giảm cả chiều cao lẫn chiều rộng (4×4 còn 2×2). Dùng ở Block 1 & 2 của CRNN.'
                  : 'Pool(2,1) chỉ gộp 2 ô theo chiều dọc → chiều cao giảm một nửa (4 → 2), nhưng GIỮ NGUYÊN toàn bộ 4 cột ngang! Đây chính là cách Block 4 & 5 của CRNN bảo toàn W = 32 bước đọc chữ.'}
              </p>
            </div>
          </section>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setChapter('pixels')}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              ← Quay lại Bài 01
            </button>
            <button
              type="button"
              onClick={() => setChapter('pillars')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Sang Bài 03: Hiểu rõ CNN, YOLO, Homography &amp; CRNN
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
       * CHAPTER 03: THE 5 CORE ARCHITECTURAL PILLARS EXPLAINED FROM SCRATCH
       * ===================================================================== */}
      {chapter === 'pillars' && (
        <div className="space-y-6">
          <div className="space-y-5">
            {CORE_PILLARS.map((pillar) => (
              <article
                key={pillar.id}
                className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-mono font-semibold text-blue-700">
                      Trụ cột {pillar.index}
                    </p>
                    <h2 className="mt-1 text-lg sm:text-xl font-bold text-slate-950">
                      {pillar.name}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">{pillar.tagline}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpToStage(pillar.linkedStage)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 bg-blue-50/70 border border-blue-200 rounded-lg hover:bg-blue-100/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {pillar.linkedStageLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-500">1. Tại sao cần công nghệ này?</h3>
                    <p className="mt-1.5 text-slate-700 leading-relaxed">{pillar.problemSolved}</p>
                  </div>
                  <div className="md:border-x md:border-slate-100 md:px-6">
                    <h3 className="text-xs font-semibold text-slate-500">2. Cơ chế hoạt động cốt lõi</h3>
                    <p className="mt-1.5 text-slate-700 leading-relaxed">{pillar.howItWorks}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-blue-700">3. Phép ví von đời thường</h3>
                    <p className="mt-1.5 text-slate-700 leading-relaxed">{pillar.analogy}</p>
                    <p className="mt-3 text-xs text-slate-500 font-mono">
                      Từ khóa slide: {pillar.keyWords.join(' · ')}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setChapter('blocks')}
              className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 bg-white rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              ← Quay lại Bài 02
            </button>
            <button
              type="button"
              onClick={() => setChapter('glossary')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              Sang Bài 04: Tra cứu nhanh mọi ký hiệu &amp; thuật ngữ
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* =====================================================================
       * CHAPTER 04: SEARCHABLE PLAIN-VIETNAMESE GLOSSARY OF ALL SLIDE TERMS
       * ===================================================================== */}
      {chapter === 'glossary' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
              {(
                [
                  { id: 'all', label: `Tất cả (${GLOSSARY_TERMS.length})` },
                  { id: 'basics', label: 'Cơ bản CV' },
                  { id: 'layers', label: 'Các lớp mạng' },
                  { id: 'yolo-geo', label: 'YOLO & Hình học' },
                  { id: 'crnn-data', label: 'CRNN & Dữ liệu' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setGlossaryFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    glossaryFilter === tab.id
                      ? 'bg-white text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh: ReLU, BN, Conv, NMS, SVD..."
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {filteredGlossary.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
              Không tìm thấy thuật ngữ nào khớp với &ldquo;{searchQuery}&rdquo;. Hãy thử từ khóa khác như Conv, ReLU, Homography, CTC.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGlossary.map((item) => (
                <article
                  key={item.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span>{item.categoryLabel}</span>
                      <button
                        type="button"
                        onClick={() => onJumpToStage(item.usedInStage)}
                        className="font-medium text-blue-700 hover:underline cursor-pointer"
                      >
                        {item.usedInLabel} →
                      </button>
                    </div>
                    <h3 className="text-base font-bold text-slate-950 font-mono">{item.term}</h3>
                    <p className="text-xs font-medium text-slate-500">{item.fullName}</p>
                    <p className="text-sm text-slate-700 leading-relaxed pt-1">{item.plainMeaning}</p>
                  </div>
                  <p className="text-xs text-slate-600 pt-2.5 border-t border-slate-100 leading-relaxed">
                    <strong className="text-slate-800">Ví von:</strong> {item.analogy}
                  </p>
                </article>
              ))}
            </div>
          )}

          {/* Call to action to move into the Visual Model Studio */}
          <div className="bg-slate-900 text-white rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Bạn đã có đủ &ldquo;vũ khí&rdquo; nền tảng!</h2>
              <p className="text-sm text-slate-300 mt-1">
                Bây giờ hãy chuyển sang phần Mô hình 3D trực quan để xem các khối này ghép nối với nhau thành hệ thống nhận dạng biển số hoàn chỉnh.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartVisualModel}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-950 bg-white rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Mở Mô hình trực quan
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
