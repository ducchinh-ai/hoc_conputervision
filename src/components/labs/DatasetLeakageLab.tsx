import React, { useState, useMemo } from 'react';
import { RotateCcw } from 'lucide-react';

interface PairPreset {
  id: string;
  label: string;
  plateA: string;
  plateB: string;
  desc: string;
  hashA: number[]; // 64 bits
  hashB: number[]; // 64 bits
}

const BASE_HASH_A = [
  1, 0, 1, 1, 0, 1, 0, 0,
  1, 1, 0, 1, 0, 0, 1, 0,
  0, 1, 1, 0, 1, 1, 0, 1,
  1, 0, 0, 1, 1, 0, 1, 1,
  0, 1, 1, 0, 0, 1, 1, 0,
  1, 1, 0, 0, 1, 0, 1, 0,
  0, 0, 1, 1, 1, 0, 0, 1,
  1, 0, 1, 0, 0, 1, 1, 0,
];

function flipBits(base: number[], indices: number[]): number[] {
  const out = [...base];
  for (const idx of indices) {
    out[idx] = out[idx] === 1 ? 0 : 1;
  }
  return out;
}

const PAIR_PRESETS: PairPreset[] = [
  {
    id: 'video-adj',
    label: '2 khung hình liên tiếp (Cùng xe)',
    plateA: '29-A2 3523',
    plateB: '29-A2 3523',
    desc: 'Ảnh cắt cách nhau 0.2 giây từ camera — chỉ khác 7 bit trên 64 bit dHash.',
    hashA: BASE_HASH_A,
    hashB: flipBits(BASE_HASH_A, [2, 11, 19, 28, 37, 45, 59]),
  },
  {
    id: 'light-shift',
    label: 'Đổi ánh sáng / góc nhẹ (Cùng bối cảnh)',
    plateA: '59-S1 8888',
    plateB: '59-S1 8888',
    desc: 'Khác độ sáng và hơi lệch khung — khác 18 bit (≤ 25 ⇒ vẫn bị phát hiện và gom chung cụm).',
    hashA: BASE_HASH_A,
    hashB: flipBits(BASE_HASH_A, [0, 4, 7, 10, 14, 18, 21, 25, 29, 33, 36, 40, 44, 48, 52, 55, 60, 63]),
  },
  {
    id: 'diff-bike',
    label: 'Hai xe máy khác nhau hoàn toàn',
    plateA: '29-A2 3523',
    plateB: '43-D1 9042',
    desc: 'Hai ảnh độc lập hoàn toàn — khác 35 bit (> 25) và khác mã biển số ⇒ an toàn chia khác tập.',
    hashA: BASE_HASH_A,
    hashB: flipBits(
      BASE_HASH_A,
      [
        0, 1, 3, 5, 6, 8, 9, 12, 13, 15, 16, 17, 20, 22, 23, 24, 26, 27, 30, 31,
        34, 35, 38, 39, 42, 43, 46, 47, 50, 51, 54, 56, 58, 61, 62,
      ]
    ),
  },
];

interface SplitSample {
  id: string;
  plate: string;
  randomSplit: 'Train' | 'Val' | 'Test';
  safeSplit: 'Train' | 'Val' | 'Test';
}

const SPLIT_SAMPLES: SplitSample[] = [
  { id: 'img_01', plate: '29-A2 3523', randomSplit: 'Train', safeSplit: 'Train' },
  { id: 'img_02', plate: '29-A2 3523', randomSplit: 'Test', safeSplit: 'Train' },
  { id: 'img_03', plate: '29-A2 3523', randomSplit: 'Train', safeSplit: 'Train' },
  { id: 'img_04', plate: '59-S1 8888', randomSplit: 'Train', safeSplit: 'Test' },
  { id: 'img_05', plate: '59-S1 8888', randomSplit: 'Test', safeSplit: 'Test' },
  { id: 'img_06', plate: '43-D1 1245', randomSplit: 'Train', safeSplit: 'Val' },
  { id: 'img_07', plate: '43-D1 1245', randomSplit: 'Val', safeSplit: 'Val' },
  { id: 'img_08', plate: '30-F5 6789', randomSplit: 'Train', safeSplit: 'Train' },
];

export const DatasetLeakageLab: React.FC = () => {
  const [pairId, setPairId] = useState<string>('light-shift');
  const [hashA, setHashA] = useState<number[]>(PAIR_PRESETS[1].hashA);
  const [hashB, setHashB] = useState<number[]>(PAIR_PRESETS[1].hashB);
  const [threshold, setThreshold] = useState<number>(25);
  const [splitMode, setSplitMode] = useState<'random' | 'safe'>('safe');

  const currentPair = PAIR_PRESETS.find((p) => p.id === pairId) ?? PAIR_PRESETS[1];

  const handleLoadPair = (id: string) => {
    const found = PAIR_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPairId(id);
    setHashA([...found.hashA]);
    setHashB([...found.hashB]);
  };

  const toggleBitB = (index: number) => {
    setHashB((prev) => prev.map((bit, idx) => (idx === index ? (bit === 1 ? 0 : 1) : bit)));
  };

  const hammingDistance = useMemo(() => {
    let dist = 0;
    for (let i = 0; i < 64; i++) {
      if (hashA[i] !== hashB[i]) dist++;
    }
    return dist;
  }, [hashA, hashB]);

  const samePlate = currentPair.plateA === currentPair.plateB;
  const triggersDHash = hammingDistance <= threshold;
  const mustGroupTogether = samePlate || triggersDHash;

  // Detect leaked plates in chosen split mode
  const leakedPlates = useMemo(() => {
    const plateToSplits = new Map<string, Set<string>>();
    for (const s of SPLIT_SAMPLES) {
      const target = splitMode === 'random' ? s.randomSplit : s.safeSplit;
      if (!plateToSplits.has(s.plate)) plateToSplits.set(s.plate, new Set());
      plateToSplits.get(s.plate)!.add(target);
    }
    const leaked = new Set<string>();
    plateToSplits.forEach((set, plate) => {
      if (set.size > 1) leaked.add(plate);
    });
    return leaked;
  }, [splitMode]);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-amber-700">Lab 04 · Slide 04 — Dữ liệu thực nghiệm</p>
          <h2 className="text-xl font-bold text-slate-950 mt-0.5">
            Mô phỏng Chống rò rỉ dữ liệu (Biển số + dHash ≤ 25) & Tỷ lệ phân chia
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            handleLoadPair('light-shift');
            setThreshold(25);
            setSplitMode('safe');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Đặt lại chuẩn slide
        </button>
      </div>

      {/* Part A: Interactive 64-bit dHash Hamming Distance Simulator */}
      <div className="p-6 border-b border-slate-200 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-950">
              1. Bộ tính khoảng cách Hamming trên mã băm 64-bit dHash
            </h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Bấm vào bất kỳ ô bit nào trên lưới Ảnh B để đảo bit và quan sát ngưỡng dHash ≤ {threshold} quyết định gom cụm.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {PAIR_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleLoadPair(p.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                  pairId === p.id
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Two 8x8 dHash Grids */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-800">dHash Ảnh A (64 bit)</span>
                <span className="font-mono text-slate-600">{currentPair.plateA}</span>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {hashA.map((bit, i) => (
                  <div
                    key={i}
                    className={`aspect-square rounded-xs flex items-center justify-center font-mono text-[10px] ${
                      bit === 1 ? 'bg-slate-800 text-white' : 'bg-white border border-slate-300 text-slate-400'
                    }`}
                  >
                    {bit}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-800">dHash Ảnh B (Nhấn ô để đổi bit)</span>
                <span className="font-mono text-slate-600">{currentPair.plateB}</span>
              </div>
              <div className="grid grid-cols-8 gap-1">
                {hashB.map((bit, i) => {
                  const differs = bit !== hashA[i];
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleBitB(i)}
                      title={`Bit ${i + 1}: ${differs ? 'Khác Ảnh A (XOR = 1)' : 'Giống Ảnh A (XOR = 0)'}`}
                      className={`aspect-square rounded-xs flex items-center justify-center font-mono text-[10px] cursor-pointer transition-colors ${
                        differs
                          ? 'bg-amber-600 text-white font-bold ring-1 ring-amber-800'
                          : bit === 1
                            ? 'bg-slate-800 text-white'
                            : 'bg-white border border-slate-300 text-slate-400'
                      }`}
                    >
                      {bit}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-[11px] text-amber-800">
                Ô màu hổ phách = bit khác nhau giữa Ảnh A và Ảnh B (XOR = 1).
              </p>
            </div>
          </div>

          {/* Decision Inspector */}
          <div className="lg:col-span-5 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="dhash-threshold" className="font-semibold text-slate-700">
                  Ngưỡng Hamming dHash
                </label>
                <span className="font-mono font-semibold text-amber-700 tabular-nums">
                  dHash ≤ {threshold} {threshold === 25 ? '(Chuẩn slide)' : ''}
                </span>
              </div>
              <input
                id="dhash-threshold"
                type="range"
                min={5}
                max={40}
                step={1}
                value={threshold}
                onChange={(e) => setThreshold(parseInt(e.target.value, 10))}
                className="w-full accent-amber-700 cursor-pointer"
              />
            </div>

            <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2 text-xs">
              <div className="flex justify-between font-mono tabular-nums">
                <span className="text-slate-600">Khoảng cách Hamming (XOR):</span>
                <span className="font-bold text-slate-950">{hammingDistance} / 64 bit</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Trùng mã biển số:</span>
                <span className="font-semibold text-slate-900">{samePlate ? 'Có (Cùng biển)' : 'Không'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Trùng cảm nhận dHash ≤ {threshold}:</span>
                <span className="font-semibold text-slate-900">
                  {triggersDHash ? `Có (${hammingDistance} ≤ ${threshold})` : `Không (${hammingDistance} > ${threshold})`}
                </span>
              </div>
            </div>

            <div
              className={`p-4 rounded-lg border text-xs leading-relaxed ${
                mustGroupTogether
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950'
              }`}
            >
              <p className="font-bold">
                {mustGroupTogether
                  ? 'Quyết định: BẮT BUỘC GOM CHUNG MỘT TẬP (Chặn rò rỉ)'
                  : 'Quyết định: HAI ẢNH ĐỘC LẬP — Được phép chia khác tập'}
              </p>
              <p className="mt-1">{currentPair.desc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Part B: Random Split vs Group-Safe Split + Exact Slide 04 Proportions */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Split Comparison */}
        <div className="lg:col-span-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-950">
              2. So sánh chia ngẫu nhiên vs Chống rò rỉ
            </h3>
            <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setSplitMode('random')}
                className={`px-3 py-1.5 font-medium rounded-md cursor-pointer ${
                  splitMode === 'random' ? 'bg-red-700 text-white' : 'text-slate-700'
                }`}
              >
                Chia ngẫu nhiên (Sai)
              </button>
              <button
                type="button"
                onClick={() => setSplitMode('safe')}
                className={`px-3 py-1.5 font-medium rounded-md cursor-pointer ${
                  splitMode === 'safe' ? 'bg-emerald-700 text-white' : 'text-slate-700'
                }`}
              >
                Nhóm biển + dHash (0% rò rỉ)
              </button>
            </div>
          </div>

          <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 text-xs">
            {SPLIT_SAMPLES.map((s) => {
              const split = splitMode === 'random' ? s.randomSplit : s.safeSplit;
              const isLeaked = leakedPlates.has(s.plate);
              return (
                <div
                  key={s.id}
                  className={`px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                    isLeaked ? 'bg-red-50/70' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-400">{s.id}</span>
                    <span className="font-semibold text-slate-900">{s.plate}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    {isLeaked && <span className="text-red-700 font-semibold">Rò rỉ biển số!</span>}
                    <span
                      className={`font-semibold w-12 text-right ${
                        split === 'Train'
                          ? 'text-blue-700'
                          : split === 'Val'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {split}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <p
            className={`text-xs font-medium ${
              leakedPlates.size > 0 ? 'text-red-700' : 'text-emerald-700'
            }`}
          >
            {leakedPlates.size > 0
              ? `Phát hiện ${leakedPlates.size} biển số bị tách vắt ngang Train và Val/Test — gây đánh giá ảo!`
              : '0% rò rỉ biển số: Mọi ảnh của cùng một biển số đều nằm gọn trong đúng một tập duy nhất.'}
          </p>
        </div>

        {/* Exact Dataset Proportion Bars from Slide 04 */}
        <div className="lg:col-span-6 space-y-6">
          <h3 className="text-base font-bold text-slate-950">
            3. Thống kê chính xác 2 tập dữ liệu thực nghiệm (Slide 04)
          </h3>

          {/* YOLO Dataset Bar */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-bold text-slate-900">01. YOLOv8n-pose — Phát hiện biển số & 4 góc</span>
              <span className="font-mono font-semibold text-slate-700 tabular-nums">Tổng: 5.489 ảnh</span>
            </div>
            <div className="h-9 w-full rounded-lg overflow-hidden flex font-mono text-[11px] font-semibold text-white tabular-nums">
              <div style={{ width: '77.5%' }} className="bg-blue-600 flex items-center justify-center px-2">
                Train 77,5% (4.256)
              </div>
              <div style={{ width: '14.5%' }} className="bg-amber-600 flex items-center justify-center px-1">
                14,5%
              </div>
              <div style={{ width: '8.0%' }} className="bg-emerald-600 flex items-center justify-center px-1">
                8%
              </div>
            </div>
            <p className="text-xs text-slate-600 tabular-nums">
              Train: <strong>4.256</strong> · Val: <strong>798</strong> (14,5%) · Test: <strong>435</strong> (8,0% = 266 test chung + 169 Q9) · Bổ sung <strong>512 ảnh nền âm</strong> (không chứa biển số).
            </p>
          </div>

          {/* CRNN Dataset Bar */}
          <div className="space-y-2.5 pt-4 border-t border-slate-200">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-bold text-slate-900">02. CRNN + CTC (tn_E) — Nhận dạng chuỗi ký tự</span>
              <span className="font-mono font-semibold text-slate-700 tabular-nums">Tổng: 27.000 ảnh</span>
            </div>
            <div className="h-9 w-full rounded-lg overflow-hidden flex font-mono text-[11px] font-semibold text-white tabular-nums">
              <div style={{ width: '94.5%' }} className="bg-blue-600 flex items-center justify-center px-2">
                Train 94,5% (25.504 ảnh)
              </div>
              <div style={{ width: '4.1%' }} className="bg-amber-600" title="Val: 1.113 ảnh (4,1%)" />
              <div style={{ width: '1.4%' }} className="bg-emerald-600" title="Test: 383 ảnh (1,4%)" />
            </div>
            <p className="text-xs text-slate-600 tabular-nums">
              Train: <strong>25.504</strong> (94,5%) · Val: <strong>1.113</strong> (4,1%) · Test chính: <strong>383</strong> (1,4%) · Mở rộng <strong>+1.631 ảnh test phụ</strong> · <strong>0% rò rỉ biển số</strong>.
            </p>
          </div>

          {/* Legend */}
          <div className="pt-2 flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-blue-600 inline-block" />
              Train — Tập huấn luyện
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-amber-600 inline-block" />
              Val — Tập thẩm định
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" />
              Test — Tập kiểm thử
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
