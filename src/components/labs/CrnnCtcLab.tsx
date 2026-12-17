import React, { useState, useMemo } from 'react';
import { RotateCcw } from 'lucide-react';

const BLANK = 'ε';

interface CtcPreset {
  id: string;
  label: string;
  description: string;
  tokens: string[];
}

const CTC_PRESETS: CtcPreset[] = [
  {
    id: '29a2',
    label: 'Dòng 1: 29-A2 (Slide 03)',
    description: 'Minh họa chuẩn từ Slide 03: chuỗi 32 bước thời gian giải mã ra "29-A2".',
    tokens: [
      BLANK, BLANK, '2', '2', '2', BLANK, BLANK, '9', '9', BLANK,
      BLANK, '-', '-', BLANK, BLANK, 'A', 'A', 'A', BLANK, BLANK,
      '2', '2', BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK,
    ],
  },
  {
    id: '8888',
    label: 'Dòng 2: 8888 (Slide 04 — Số lặp!)',
    description: 'Biển 59-S1 8888: Bắt buộc có blank (ε) xen giữa các số 8 liên tiếp để không bị gộp mất chữ số.',
    tokens: [
      BLANK, '8', '8', BLANK, BLANK, '8', '8', BLANK, '8', '8',
      BLANK, BLANK, '8', '8', '8', BLANK, BLANK, BLANK, BLANK, BLANK,
      BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK,
    ],
  },
  {
    id: '12345',
    label: 'Biển 5 số: 123.45 (Dùng dấu ".")',
    description: 'Dùng ký tự dấu chấm "." trong từ điển 38 ký tự + 1 blank = 39 lớp.',
    tokens: [
      BLANK, '1', '1', BLANK, '2', '2', BLANK, '3', '3', BLANK,
      '.', '.', BLANK, '4', '4', BLANK, '5', '5', '5', BLANK,
      BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK, BLANK,
    ],
  },
];

const QUICK_TOKEN_CHOICES = [BLANK, '0', '1', '2', '3', '4', '5', '8', '9', 'A', 'S', '-', '.'];

interface CrnnLayerInfo {
  id: string;
  name: string;
  op: string;
  shapeFn: (b: number) => string;
  note: string;
}

const CRNN_LAYERS: CrnnLayerInfo[] = [
  { id: 'in', name: 'Input Tensor', op: 'Ảnh xám chuẩn hóa [-1, 1]', shapeFn: (b) => `(${b}, 1, 32, 128)`, note: 'Đầu ra Giai đoạn 2.' },
  { id: 'b1', name: 'Block 1', op: 'Conv 1→32 (3×3, p=1) + BN + ReLU + Pool(2,2)', shapeFn: (b) => `(${b}, 32, 16, 64)`, note: 'Giảm đôi H và W.' },
  { id: 'b2', name: 'Block 2', op: 'Conv 32→64 (3×3, p=1) + BN + ReLU + Pool(2,2)', shapeFn: (b) => `(${b}, 64, 8, 32)`, note: 'Đưa W chạm đúng mốc 32 bước thời gian!' },
  { id: 'b3', name: 'Block 3', op: 'Conv 64→128 (3×3, p=1) + BN + ReLU · Không Pool', shapeFn: (b) => `(${b}, 128, 8, 32)`, note: 'Tăng kênh lên 128, bảo toàn hoàn toàn 8×32.' },
  { id: 'b4', name: 'Block 4', op: 'Conv 128→128 (3×3, p=1) + BN + ReLU + Pool(2,1)', shapeFn: (b) => `(${b}, 128, 4, 32)`, note: 'Pool bất đối xứng (2,1): nén H (8→4), giữ W=32.' },
  { id: 'b5', name: 'Block 5', op: 'Conv 128→192 (3×3, p=1) + BN + ReLU + Pool(2,1)', shapeFn: (b) => `(${b}, 192, 2, 32)`, note: 'Giữ H=2 (nửa trên/dưới ký tự) và W=32.' },
  { id: 'm2s', name: 'Map-to-Seq', op: 'Permute(0,3,1,2) + Reshape(192×2=384) + Linear(384→128)+ReLU', shapeFn: (b) => `(${b}, 32, 128)`, note: 'Chuyển đặc trưng 2D sang 32 vector 128 chiều.' },
  { id: 'gru', name: 'BiGRU (2 lớp)', op: 'GRU(in=128, hidden=128, drop=0.2, bidirectional=True)', shapeFn: (b) => `(${b}, T=32, 256)`, note: 'Ghép 2 chiều xuôi + ngược: 128 + 128 = 256.' },
  { id: 'fc', name: 'Transcription FC', op: 'Linear(256→39) + Permute(1,0,2)', shapeFn: (b) => `(32, ${b}, 39)`, note: '38 ký tự (0-9, A-Z, ".", "-") + 1 blank = 39 lớp.' },
];

export const CrnnCtcLab: React.FC = () => {
  const [presetId, setPresetId] = useState<string>('8888');
  const [tokens, setTokens] = useState<string[]>(CTC_PRESETS[1].tokens);
  const [selectedStep, setSelectedStep] = useState<number>(3);
  const [wrongOrderMode, setWrongOrderMode] = useState<boolean>(false);
  const [batchSize, setBatchSize] = useState<number>(2);
  const [activeLayerId, setActiveLayerId] = useState<string>('b4');

  const handleLoadPreset = (id: string) => {
    const found = CTC_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(id);
    setTokens([...found.tokens]);
    setSelectedStep(3);
  };

  const handleSetTokenAt = (idx: number, val: string) => {
    setTokens((prev) => prev.map((t, i) => (i === idx ? val : t)));
  };

  const decodeResult = useMemo(() => {
    if (!wrongOrderMode) {
      // Standard CTC: Step 1 collapse consecutive duplicates, Step 2 remove blanks
      const collapsed: string[] = [];
      for (const t of tokens) {
        if (collapsed.length === 0 || collapsed[collapsed.length - 1] !== t) {
          collapsed.push(t);
        }
      }
      const finalChars = collapsed.filter((t) => t !== BLANK);
      return {
        step1Label: 'Bước 1 — Gộp ký tự lặp liên tiếp (Chuẩn)',
        step1Output: collapsed.join(' '),
        step2Label: 'Bước 2 — Loại bỏ toàn bộ token blank (ε)',
        finalString: finalChars.join(''),
      };
    } else {
      // Buggy order: remove blanks FIRST, then collapse duplicates!
      const noBlanks = tokens.filter((t) => t !== BLANK);
      const collapsedWrong: string[] = [];
      for (const t of noBlanks) {
        if (collapsedWrong.length === 0 || collapsedWrong[collapsedWrong.length - 1] !== t) {
          collapsedWrong.push(t);
        }
      }
      return {
        step1Label: 'Bước 1 (SAI) — Xóa blank (ε) trước khi gộp lặp',
        step1Output: noBlanks.join(' '),
        step2Label: 'Bước 2 (SAI) — Gộp lặp sau (làm mất số lặp liên tiếp!)',
        finalString: collapsedWrong.join(''),
      };
    }
  }, [tokens, wrongOrderMode]);

  const activeLayer = CRNN_LAYERS.find((l) => l.id === activeLayerId) ?? CRNN_LAYERS[0];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-indigo-700">Lab 03 · Slide 03 — CRNN + CTC</p>
          <h2 className="text-xl font-bold text-slate-950 mt-0.5">
            Phòng thực hành Giải mã CTC (T = 32) & Biến đổi Tensor 5 CNN + BiGRU
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            handleLoadPreset('8888');
            setWrongOrderMode(false);
            setBatchSize(2);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Đặt lại
        </button>
      </div>

      {/* Part A: 32-Timestep CTC Decoder Playground */}
      <div className="p-6 border-b border-slate-200 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-950">
              1. Mô phỏng tương tác CTC Greedy Decode (32 bước thời gian × 39 lớp)
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Chọn mẫu bên dưới hoặc bấm trực tiếp vào bất kỳ ô thời gian t ∈ [1..32] để sửa token và xem kết quả giải mã thay đổi ngay lập tức.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {CTC_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleLoadPreset(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  presetId === p.id
                    ? 'bg-indigo-700 text-white border-indigo-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 32-step interactive strip */}
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
            <span>Chuỗi dự đoán Argmax tại từng bước thời gian t = 1..32 (T = 32)</span>
            <span className="font-mono">Đang chọn bước t = {selectedStep + 1}</span>
          </div>
          <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5">
            {tokens.map((tok, idx) => {
              const isSelected = idx === selectedStep;
              const isBlank = tok === BLANK;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedStep(idx)}
                  className={`py-2 rounded-lg border text-center transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-700 text-white border-indigo-700'
                      : isBlank
                        ? 'bg-slate-50 text-slate-400 border-slate-200 hover:border-slate-400'
                        : 'bg-indigo-50 text-indigo-900 border-indigo-200 font-bold hover:border-indigo-400'
                  }`}
                >
                  <span className="block text-[10px] opacity-70 font-mono tabular-nums">{idx + 1}</span>
                  <span className="block text-sm font-mono mt-0.5">{tok}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Token Editor for Selected Timestep + Bug Toggle */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-slate-700 mb-2">
              Đổi token tại bước t = {selectedStep + 1} (thử đổi &apos;ε&apos; ở t=4 thành &apos;8&apos; để xem hai số 8 bị gộp mất!)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TOKEN_CHOICES.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => handleSetTokenAt(selectedStep, ch)}
                  className={`w-9 h-9 text-xs font-mono font-semibold rounded-md border transition-colors cursor-pointer ${
                    tokens[selectedStep] === ch
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-4">
            <p className="text-xs font-semibold text-slate-700 mb-2">
              Kiểm chứng thứ tự quy tắc CTC
            </p>
            <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
              <button
                type="button"
                onClick={() => setWrongOrderMode(false)}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  !wrongOrderMode ? 'bg-white text-slate-950 shadow-xs' : 'text-slate-600'
                }`}
              >
                Chuẩn: Gộp lặp → Bỏ ε
              </button>
              <button
                type="button"
                onClick={() => setWrongOrderMode(true)}
                className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  wrongOrderMode ? 'bg-red-700 text-white shadow-xs' : 'text-slate-600'
                }`}
              >
                Sai: Bỏ ε → Gộp lặp
              </button>
            </div>
          </div>
        </div>

        {/* Decode Pipeline Readout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border border-slate-200 bg-white">
            <p className="text-xs font-medium text-slate-500">{decodeResult.step1Label}</p>
            <p className="mt-2 font-mono text-sm text-slate-900 break-words">
              {decodeResult.step1Output || '(rỗng)'}
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 bg-white">
            <p className="text-xs font-medium text-slate-500">{decodeResult.step2Label}</p>
            <p
              className={`mt-2 font-mono text-2xl font-bold tracking-wider ${
                wrongOrderMode ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {decodeResult.finalString || '(rỗng)'}
            </p>
          </div>
          <div className="p-4 rounded-lg border border-slate-200 bg-slate-50">
            <p className="text-xs font-semibold text-slate-700">Bài học cốt lõi về CTC</p>
            <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
              {wrongOrderMode
                ? 'Khi xóa ε trước khi gộp lặp, toàn bộ các chữ số giống nhau liền kề (như "8888") sẽ dính lại thành một số "8" duy nhất — phá hỏng kết quả nhận dạng!'
                : 'Luôn gộp ký tự lặp liên tiếp TRƯỚC rồi mới xóa blank (ε). Đây là cách CRNN đọc chính xác chuỗi có độ dài bất kỳ mà không cần cắt từng chữ cái.'}
            </p>
          </div>
        </div>
      </div>

      {/* Part B: Interactive Tensor Flow Inspector (5 CNN + Map-to-Seq + BiGRU + FC) */}
      <div className="p-6 bg-slate-50/50 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-950">
              2. Theo dõi biến đổi kích thước Tensor trong plate_ocr_line.onnx
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Bấm từng lớp để kiểm tra lý do chiều rộng W dừng ở 32 còn chiều cao H giảm 32 → 16 → 8 → 8 → 4 → 2.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-600 font-medium">Kích thước Batch B:</span>
            {[1, 2, 3].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBatchSize(b)}
                className={`px-3 py-1.5 rounded-lg font-mono font-semibold border cursor-pointer ${
                  batchSize === b
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                B={b}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2">
          {CRNN_LAYERS.map((layer) => {
            const selected = layer.id === activeLayer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveLayerId(layer.id)}
                className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                  selected
                    ? 'bg-indigo-700 text-white border-indigo-700'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-indigo-300'
                }`}
              >
                <p className="text-xs font-semibold truncate">{layer.name}</p>
                <p
                  className={`mt-1.5 font-mono text-[11px] tabular-nums ${
                    selected ? 'text-indigo-100' : 'text-indigo-700 font-medium'
                  }`}
                >
                  {layer.shapeFn(batchSize)}
                </p>
              </button>
            );
          })}
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-indigo-700">{activeLayer.name}</p>
            <p className="font-mono text-xs sm:text-sm text-slate-900 font-medium">{activeLayer.op}</p>
            <p className="text-xs text-slate-600">{activeLayer.note}</p>
          </div>
          <div className="shrink-0 bg-slate-900 text-white px-4 py-2.5 rounded-lg font-mono text-sm font-semibold tabular-nums">
            {activeLayer.shapeFn(batchSize)}
          </div>
        </div>
      </div>
    </div>
  );
};
