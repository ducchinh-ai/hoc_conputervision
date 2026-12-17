import React, { useState, useEffect, useMemo } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw, ArrowRight } from 'lucide-react';
import { STAGES_CURRICULUM, type StageId } from '../data/curriculum';
import {
  SAMPLE_SCENARIOS,
  Stage1YoloDiagram,
  Stage2HomographyDiagram,
  Stage3CrnnDiagram,
  Stage4DatasetDiagram,
} from './models/VisualModelDiagrams';
import type { AppSection } from './TopBar';

interface VisualModelStudioProps {
  completedStages: StageId[];
  masteredFlashcardsCount: number;
  totalFlashcardsCount: number;
  bestQuizScore: number | null;
  totalQuizQuestions: number;
  onJumpToStage: (stageId: StageId) => void;
  onJumpToLab: (stageId: StageId) => void;
  onNavigate: (section: AppSection) => void;
}

const INTUITIVE_GUIDE: Record<string, { fiveSec: string; analogy: string }> = {
  's1-b1': {
    fiveSec: 'Co ảnh xe máy vừa khít khung vuông 896×896 rồi chèn viền xám 114 để biển số không bị kéo méo.',
    analogy: 'Giống như đặt tấm ảnh chữ nhật lên tờ giấy vuông màu xám trung tính thay vì kéo giãn làm méo mặt người.',
  },
  's1-b2': {
    fiveSec: 'Rút trích bản đồ đặc trưng ở 3 cỡ lưới: P3 (112×112 nhìn biển nhỏ), P4 (56×56), P5 (28×28 + SPPF nhìn biển gần).',
    analogy: 'Giống kính lúp 3 nấc phóng đại chạy song song để dù xe máy ở xa hay sát camera vẫn thấy rõ biển số.',
  },
  's1-b3': {
    fiveSec: 'Trộn thông tin hai chiều: từ trên xuống (FPN) gửi hiểu biết "đây là biển số", từ dưới lên (PAN) gửi vị trí chính xác từng góc.',
    analogy: 'Như đội trinh sát hai chiều: chỉ huy trên cao báo đúng mục tiêu (ngữ nghĩa), lính dưới mặt đất chấm tọa độ chính xác từng cm (vị trí góc).',
  },
  's1-b4': {
    fiveSec: 'Tách thành 2 đầu dự đoán độc lập: một đầu khoanh hộp "Bienso" (CIoU+DFL+BCE), một đầu chấm 4 điểm góc (OKS/L2).',
    analogy: 'Chia hai chuyên gia làm hai việc riêng: người chuyên khoanh khung hình chữ nhật, người chuyên ghim chính xác 4 chiếc đinh vào 4 góc biển.',
  },
  's1-b5': {
    fiveSec: 'Bỏ mọi vùng yếu hơn 0.4, chạy NMS giữ duy nhất 1 hộp tốt nhất và xếp đúng thứ tự 4 góc [TL, TR, BR, BL].',
    analogy: 'Loại bỏ các khung vẽ chồng chéo và đánh số 4 góc theo đúng chiều kim đồng hồ để bước sau không bị vặn xoắn biển.',
  },
  's2-b1': {
    fiveSec: 'Đẩy 4 góc ra xa tâm thêm 6% để tạo khoảng đệm an toàn trước khi cắt biển.',
    analogy: 'Giống như khi dùng kéo cắt một tấm tem: chừa ra 1 chút lề trắng xung quanh để không lỡ tay cắt đứt chữ số sát mép.',
  },
  's2-b2': {
    fiveSec: 'Giải ma trận 3×3 (8 bậc tự do, h₃₃=1) từ 4 cặp điểm góc bằng DLT/SVD để biết chính xác độ nghiêng phối cảnh.',
    analogy: 'Tìm "công thức tháo nghiêng" biến hình thang bị chụp chéo thành hình chữ nhật vuông vức.',
  },
  's2-b3': {
    fiveSec: 'Dùng cv2.warpPerspective tra ngược từng điểm ảnh đích về ảnh nguồn kèm nội suy bilinear để tạo ảnh phẳng I_rect.',
    analogy: 'Như là phẳng một tờ giấy bị đặt nghiêng trên bàn lên đúng góc nhìn thẳng từ trên xuống, không bị rỗ lỗ hổng.',
  },
  's2-b4': {
    fiveSec: 'Chạy song song cả phương án 1 dòng lẫn cắt đôi h/2 thành 2 dòng, chuyển ảnh xám và resize 32×128.',
    analogy: 'Thay vì đoán liều bằng luật cứng w/h < 2.2 dễ sai ở ca méo, ta thử luôn cả 2 cách rồi để mạng OCR chấm điểm xem cách nào hợp lý hơn.',
  },
  's2-b5': {
    fiveSec: 'Đưa toàn bộ pixel ảnh xám về khoảng đối xứng [-1, 1] và đóng gói thành tensor (B, 1, 32, 128) cho CRNN.',
    analogy: 'Cân bằng độ sáng về tâm 0 để các nơ-ron đầu vào của mạng CRNN xử lý ổn định nhất.',
  },
  's3-b1': {
    fiveSec: 'Khối CNN đầu tìm các nét cơ bản (32 kênh) và dùng Pool(2,2) thu gọn ảnh còn 16×64.',
    analogy: 'Lọc ra toàn bộ nét thẳng, nét cong và góc cạnh của chữ số trên nền xám.',
  },
  's3-b2': {
    fiveSec: 'Tăng lên 64 kênh và dùng Pool(2,2) đưa chiều rộng W về đúng mốc vàng 32 bước thời gian (8×32).',
    analogy: 'Chia chiều dài dòng biển số thành đúng 32 ô đọc liên tiếp từ trái sang phải.',
  },
  's3-b3': {
    fiveSec: 'Tăng độ sâu lên 128 kênh nhưng KHÔNG Pool để giữ nguyên khung 8×32 sắc nét.',
    analogy: 'Nhìn kỹ sâu hơn vào hình dáng từng chữ (phân biệt 8 với B, 0 với D) mà chưa vội thu nhỏ ảnh.',
  },
  's3-b4': {
    fiveSec: 'Dùng Pool(2,1) bất đối xứng: chỉ ép chiều cao từ 8 xuống 4 và giữ nguyên tuyệt đối chiều rộng W = 32.',
    analogy: 'Ép dẹt chiều cao dòng chữ nhưng không đụng vào chiều ngang để không làm dính các chữ cái lại với nhau.',
  },
  's3-b5': {
    fiveSec: 'Tăng 192 kênh và tiếp tục Pool(2,1) nén chiều cao còn 2 (giữ nửa trên/dưới ký tự) trong khi W vẫn là 32.',
    analogy: 'Giữ đúng 2 tầng trên-dưới cho mỗi lát chữ để mạng dễ phân biệt số 6 (bụng dưới) với số 9 (bụng trên).',
  },
  's3-b6': {
    fiveSec: 'Cắt khối (192, 2, 32) thành 32 lát dọc từ trái sang phải, gộp 192×2 = 384 rồi nén về vector 128 chiều.',
    analogy: 'Biến một bức ảnh 2D thành một cuộn băng ghi âm gồm 32 khung hình liên tiếp để mạng đọc chuỗi xử lý.',
  },
  's3-b7': {
    fiveSec: '2 lớp BiGRU đọc chuỗi 32 bước cả xuôi (trái→phải) lẫn ngược (phải→trái), ghép 128+128 = 256 chiều ngữ cảnh.',
    analogy: 'Đọc biển số hai lượt đi và về: nếu một chữ ở giữa bị mờ, nhìn các chữ đứng trước và sau sẽ đoán ra ngay.',
  },
  's3-b8': {
    fiveSec: 'Lớp Linear(256→39) chấm điểm xác suất cho 38 ký tự (0-9, A-Z, ".", "-") + 1 ký tự blank ε tại mỗi bước t.',
    analogy: 'Tại mỗi một trong 32 lát dọc, mạng bỏ phiếu xem lát đó là chữ gì hay là khoảng trống blank ε.',
  },
  's3-b9': {
    fiveSec: 'CTC Greedy Decode: gộp ký tự lặp liền nhau TRƯỚC, xóa blank ε SAU, chọn nhánh P cao nhất và khớp cú pháp biển VN.',
    analogy: 'Blank ε giống vách ngăn vô hình: "88ε8ε88ε8" → gộp thành "8ε8ε8ε8" → xóa ε ra đúng 4 số "8888"!',
  },
  's4-b1': {
    fiveSec: 'Tập YOLOv8n-pose có 5.489 ảnh (77,5% Train / 14,5% Val / 8,0% Test gồm 266 chung + 169 Q9) + 512 ảnh nền âm.',
    analogy: '512 ảnh nền âm giống bài tập "nhìn không phải biển số thì đừng khoanh" giúp mô hình hết nhận nhầm biển quảng cáo.',
  },
  's4-b2': {
    fiveSec: 'Tập CRNN tn_E có 27.000 ảnh (94,5% Train / 4,1% Val / 1,4% Test chính) cộng thêm 1.631 ảnh test phụ độc lập.',
    analogy: 'Dữ liệu lớn nên dồn 94,5% cho học sâu ký tự, còn bài thi cuối kỳ vẫn có tới 2.014 ảnh (383 + 1.631) rất đáng tin.',
  },
  's4-b3': {
    fiveSec: 'Gom toàn bộ ảnh cùng biển số hoặc có dHash cách nhau ≤ 25 bit vào chung 1 tập để đạt 0% rò rỉ dữ liệu.',
    analogy: 'Không bao giờ cho đề thi thử trùng ảnh chụp cùng một chiếc xe với bài học ôn — điểm Test đo đúng năng lực thật.',
  },
};

export const VisualModelStudio: React.FC<VisualModelStudioProps> = ({
  completedStages,
  masteredFlashcardsCount,
  totalFlashcardsCount,
  bestQuizScore,
  totalQuizQuestions,
  onJumpToStage,
  onJumpToLab,
  onNavigate,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<StageId>('stage1');
  const [scenarioId, setScenarioId] = useState<string>(SAMPLE_SCENARIOS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const stage = STAGES_CURRICULUM.find((s) => s.id === selectedStageId) ?? STAGES_CURRICULUM[0];
  const [activeBlockId, setActiveBlockId] = useState<string>(stage.blocks[0].id);

  // Build ordered list of all blocks across all 4 stages for continuous Forward Pass playback
  const allBlocks = useMemo(
    () =>
      STAGES_CURRICULUM.flatMap((s) =>
        s.blocks.map((b) => ({ stageId: s.id, stageShort: s.shortName, block: b }))
      ),
    []
  );

  const globalIdx = useMemo(
    () => Math.max(0, allBlocks.findIndex((item) => item.block.id === activeBlockId)),
    [allBlocks, activeBlockId]
  );

  // Sync stage when activeBlockId changes
  const selectGlobalIndex = (idx: number) => {
    const clamped = Math.max(0, Math.min(allBlocks.length - 1, idx));
    const entry = allBlocks[clamped];
    setSelectedStageId(entry.stageId);
    setActiveBlockId(entry.block.id);
  };

  const handleSelectStageTab = (sid: StageId) => {
    setIsPlaying(false);
    setSelectedStageId(sid);
    const targetStage = STAGES_CURRICULUM.find((s) => s.id === sid);
    if (targetStage) {
      setActiveBlockId(targetStage.blocks[0].id);
    }
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveBlockId((currentId) => {
        const idx = allBlocks.findIndex((item) => item.block.id === currentId);
        if (idx < 0 || idx >= allBlocks.length - 1) {
          setIsPlaying(false);
          return currentId;
        }
        const nextEntry = allBlocks[idx + 1];
        setSelectedStageId(nextEntry.stageId);
        return nextEntry.block.id;
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isPlaying, allBlocks]);

  const scenario = SAMPLE_SCENARIOS.find((s) => s.id === scenarioId) ?? SAMPLE_SCENARIOS[0];
  const currentEntry = allBlocks[globalIdx] ?? allBlocks[0];
  const activeBlock = currentEntry.block;
  const guide = INTUITIVE_GUIDE[activeBlock.id];

  return (
    <div className="space-y-8">
      {/* Compact Hero Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="max-w-3xl">
          <p className="text-xs font-medium text-slate-500">
            Bản vẽ mô hình tương tác · Bấm trực tiếp vào từng khối trong sơ đồ để hiểu cơ chế &amp; kích thước Tensor
          </p>
          <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-950 leading-tight">
            Mô hình trực quan kiến trúc nhận dạng biển số VN
          </h1>
        </div>

        {/* Sample Plate Selector (drives live labels inside all 3 model stages!) */}
        <div className="space-y-1.5 shrink-0">
          <p className="text-xs font-medium text-slate-500">Chọn biển số mẫu chạy qua mô hình</p>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl">
            {SAMPLE_SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenarioId(sc.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  scenario.id === sc.id
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* MAIN INTERACTIVE VISUAL MODEL WORKBENCH */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {/* Stage Switcher + Forward Pass Playback Controls */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Chọn tầng mô hình trực quan"
            className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl"
          >
            {STAGES_CURRICULUM.map((s, idx) => {
              const active = s.id === selectedStageId;
              return (
                <button
                  key={s.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleSelectStageTab(s.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {idx + 1}. {s.shortName}
                </button>
              );
            })}
          </div>

          {/* Forward Pass Playback Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono text-slate-500 tabular-nums mr-1">
              Khối {globalIdx + 1} / {allBlocks.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                selectGlobalIndex(globalIdx - 1);
              }}
              disabled={globalIdx === 0}
              aria-label="Khối trước"
              className="p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (globalIdx >= allBlocks.length - 1) {
                  selectGlobalIndex(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isPlaying ? 'Tạm dừng' : 'Chạy tín hiệu qua mô hình'}
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                selectGlobalIndex(globalIdx + 1);
              }}
              disabled={globalIdx === allBlocks.length - 1}
              aria-label="Khối tiếp theo"
              className="p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                selectGlobalIndex(0);
              }}
              aria-label="Đặt lại từ khối đầu tiên"
              className="p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* FULL-WIDTH VISUAL ARCHITECTURAL MODEL CANVAS */}
        <div className="p-4 sm:p-6 bg-slate-50/80 border-b border-slate-200 overflow-x-auto">
          <div className="min-w-[820px]">
            {selectedStageId === 'stage1' && (
              <Stage1YoloDiagram
                activeBlockId={activeBlockId}
                onSelectBlock={(id) => {
                  setIsPlaying(false);
                  setActiveBlockId(id);
                }}
                scenario={scenario}
                isAnimating={isPlaying}
              />
            )}
            {selectedStageId === 'stage2' && (
              <Stage2HomographyDiagram
                activeBlockId={activeBlockId}
                onSelectBlock={(id) => {
                  setIsPlaying(false);
                  setActiveBlockId(id);
                }}
                scenario={scenario}
                isAnimating={isPlaying}
              />
            )}
            {selectedStageId === 'stage3' && (
              <Stage3CrnnDiagram
                activeBlockId={activeBlockId}
                onSelectBlock={(id) => {
                  setIsPlaying(false);
                  setActiveBlockId(id);
                }}
                scenario={scenario}
                isAnimating={isPlaying}
              />
            )}
            {selectedStageId === 'stage4' && (
              <Stage4DatasetDiagram
                activeBlockId={activeBlockId}
                onSelectBlock={(id) => {
                  setIsPlaying(false);
                  setActiveBlockId(id);
                }}
                scenario={scenario}
                isAnimating={isPlaying}
              />
            )}
          </div>
        </div>

        {/* INSTANT 5-SECOND VISUAL CHEAT-SHEET INSPECTOR (below the diagram, ultra-scannable) */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 5-second intuition & real-life analogy */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <p className={`text-xs font-semibold ${stage.accentTextClass}`}>
                Đang chọn: Khối {activeBlock.index} · {stage.shortName}
              </p>
              <h2 className="mt-1 text-xl font-bold text-slate-950">{activeBlock.title}</h2>
            </div>

            {guide && (
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Hiểu nhanh trong 5 giây</p>
                  <p className="mt-1 text-sm font-medium text-slate-900 leading-relaxed">
                    {guide.fiveSec}
                  </p>
                </div>
                <div className="pt-3 border-t border-slate-100">
                  <p className="text-xs font-semibold text-blue-700">Phép ví von dễ nhớ</p>
                  <p className="mt-1 text-sm text-slate-700 leading-relaxed">{guide.analogy}</p>
                </div>
              </div>
            )}
          </div>

          {/* Middle: Tensor In -> Formula -> Tensor Out */}
          <div className="lg:col-span-4 space-y-3 lg:border-x lg:border-slate-200 lg:px-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Đầu vào → Đầu ra Tensor</p>
              <div className="mt-1.5 space-y-1.5 font-mono text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-slate-700">
                  In: {activeBlock.tensorIn}
                </div>
                <div className="bg-blue-50/70 border border-blue-200 rounded-md px-3 py-2 font-semibold text-blue-950">
                  Out: {activeBlock.tensorOut}
                </div>
              </div>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Công thức cốt lõi</p>
              <div className="mt-1.5 bg-slate-900 text-slate-100 rounded-md px-3 py-2 font-mono text-xs overflow-x-auto">
                {activeBlock.formula}
              </div>
            </div>
          </div>

          {/* Right: 3 Must-Know Specs + Quick Action */}
          <div className="lg:col-span-3 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-slate-500">Thông số cần nhớ</p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-700 leading-relaxed">
                {activeBlock.specs.slice(0, 3).map((spec, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-slate-400">•</span>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => onJumpToLab(selectedStageId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                Tự kéo chỉnh thông số ở Lab
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onJumpToStage(selectedStageId)}
                className="px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-950 cursor-pointer whitespace-nowrap"
              >
                Đọc lý thuyết sâu
              </button>
            </div>
          </div>
        </div>

        {/* Continuous 22-block Mini Progress Scrubber across ALL 4 slides */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Thanh tua nhanh toàn bộ 22 khối (GĐ1 → GĐ2 → GĐ3 → Dữ liệu)</span>
            <span className="font-mono text-slate-700">{scenario.note}</span>
          </div>
          <div className="grid grid-cols-11 sm:grid-cols-22 gap-1">
            {allBlocks.map((entry, idx) => {
              const isSelected = idx === globalIdx;
              const stageBg =
                entry.stageId === 'stage1'
                  ? 'bg-blue-700'
                  : entry.stageId === 'stage2'
                    ? 'bg-teal-700'
                    : entry.stageId === 'stage3'
                      ? 'bg-indigo-700'
                      : 'bg-amber-700';
              return (
                <button
                  key={entry.block.id}
                  type="button"
                  title={`${entry.stageShort} · ${entry.block.shortTitle}`}
                  onClick={() => {
                    setIsPlaying(false);
                    selectGlobalIndex(idx);
                  }}
                  className={`h-7 rounded text-[11px] font-mono tabular-nums transition-colors cursor-pointer ${
                    isSelected
                      ? `${stageBg} text-white font-bold`
                      : idx < globalIdx
                        ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                        : 'bg-white border border-slate-200 text-slate-500 hover:border-slate-400'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Visual Mastery & Study Shortcut Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 bg-white rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <button
          type="button"
          onClick={() => onNavigate('foundations')}
          className="p-5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <p className="text-xs text-slate-500">Mới học Computer Vision?</p>
          <p className="mt-1 text-xl font-bold text-slate-950">Nền tảng từ số 0</p>
          <p className="mt-1 text-xs text-blue-700 font-medium">Xem Conv, ReLU, YOLO, Homography →</p>
        </button>

        <button
          type="button"
          onClick={() => onJumpToStage('stage1')}
          className="p-5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <p className="text-xs text-slate-500">Giáo trình 4 giai đoạn</p>
          <p className="mt-1 text-xl font-bold text-slate-950 tabular-nums">
            {completedStages.length} / 4 đã vững
          </p>
          <p className="mt-1 text-xs text-blue-700 font-medium">Mở phân tích chi tiết →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('labs')}
          className="p-5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <p className="text-xs text-slate-500">Thực hành kéo thả toán học</p>
          <p className="mt-1 text-xl font-bold text-slate-950 tabular-nums">4 Phòng Lab</p>
          <p className="mt-1 text-xs text-blue-700 font-medium">Kéo góc Homography &amp; sửa CTC →</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="p-5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <p className="text-xs text-slate-500">Ôn tập &amp; Kiểm tra</p>
          <p className="mt-1 text-xl font-bold text-slate-950 tabular-nums">
            {masteredFlashcardsCount}/{totalFlashcardsCount} thẻ ·{' '}
            {bestQuizScore !== null ? `${bestQuizScore}/${totalQuizQuestions}` : '16 câu'}
          </p>
          <p className="mt-1 text-xs text-blue-700 font-medium">Vào ôn thẻ &amp; làm bài thi →</p>
        </button>
      </section>
    </div>
  );
};
