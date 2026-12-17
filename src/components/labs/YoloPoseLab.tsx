import React, { useState, useMemo } from 'react';
import { RotateCcw } from 'lucide-react';

interface ResolutionPreset {
  id: string;
  label: string;
  w: number;
  h: number;
}

const RES_PRESETS: ResolutionPreset[] = [
  { id: 'fhd', label: '1920 × 1080 (16:9)', w: 1920, h: 1080 },
  { id: 'hd43', label: '1280 × 960 (4:3)', w: 1280, h: 960 },
  { id: 'vert', label: '720 × 1280 (Dọc 9:16)', w: 720, h: 1280 },
  { id: 'sq', label: '896 × 896 (Vuông 1:1)', w: 896, h: 896 },
];

type PyramidLevel = 'none' | 'p3' | 'p4' | 'p5';

interface CandidateBox {
  id: string;
  label: string;
  // Normalized within image region (0..1)
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  conf: number;
  isTruePlate: boolean;
}

const CANDIDATES: CandidateBox[] = [
  { id: 'c1', label: 'Bienso #1 (Đúng)', x1: 0.36, y1: 0.50, x2: 0.64, y2: 0.72, conf: 0.98, isTruePlate: true },
  { id: 'c2', label: 'Bienso #2 (Trùng)', x1: 0.38, y1: 0.52, x2: 0.66, y2: 0.74, conf: 0.84, isTruePlate: true },
  { id: 'c3', label: 'Bienso #3 (Lệch nhẹ)', x1: 0.33, y1: 0.48, x2: 0.60, y2: 0.70, conf: 0.54, isTruePlate: true },
  { id: 'c4', label: 'Nhiễu nền (Biển quảng cáo)', x1: 0.72, y1: 0.16, x2: 0.90, y2: 0.30, conf: 0.34, isTruePlate: false },
  { id: 'c5', label: 'Nhiễu yếu (Đèn hậu)', x1: 0.42, y1: 0.28, x2: 0.57, y2: 0.38, conf: 0.26, isTruePlate: false },
];

function computeIoU(a: CandidateBox, b: CandidateBox): number {
  const ix1 = Math.max(a.x1, b.x1);
  const iy1 = Math.max(a.y1, b.y1);
  const ix2 = Math.min(a.x2, b.x2);
  const iy2 = Math.min(a.y2, b.y2);
  const interW = Math.max(0, ix2 - ix1);
  const interH = Math.max(0, iy2 - iy1);
  const inter = interW * interH;
  const areaA = (a.x2 - a.x1) * (a.y2 - a.y1);
  const areaB = (b.x2 - b.x1) * (b.y2 - b.y1);
  const union = areaA + areaB - inter;
  return union > 0 ? inter / union : 0;
}

export const YoloPoseLab: React.FC = () => {
  const [resId, setResId] = useState<string>('fhd');
  const [confThreshold, setConfThreshold] = useState<number>(0.4);
  const [nmsIouThreshold, setNmsIouThreshold] = useState<number>(0.45);
  const [pyramidLevel, setPyramidLevel] = useState<PyramidLevel>('p4');

  const preset = RES_PRESETS.find((r) => r.id === resId) ?? RES_PRESETS[0];

  const letterbox = useMemo(() => {
    const target = 896;
    const scale = Math.min(target / preset.w, target / preset.h);
    const resizedW = Math.round(preset.w * scale);
    const resizedH = Math.round(preset.h * scale);
    const padX = Math.floor((target - resizedW) / 2);
    const padY = Math.floor((target - resizedH) / 2);
    return { target, scale, resizedW, resizedH, padX, padY };
  }, [preset]);

  // Run genuine conf threshold + greedy NMS
  const evaluated = useMemo(() => {
    const sorted = [...CANDIDATES].sort((a, b) => b.conf - a.conf);
    const kept: CandidateBox[] = [];
    return sorted.map((cand) => {
      if (cand.conf < confThreshold) {
        return { cand, status: 'dropped-conf' as const, maxIoU: 0 };
      }
      let maxIoU = 0;
      for (const k of kept) {
        maxIoU = Math.max(maxIoU, computeIoU(cand, k));
      }
      if (maxIoU >= nmsIouThreshold) {
        return { cand, status: 'dropped-nms' as const, maxIoU };
      }
      kept.push(cand);
      return { cand, status: 'kept' as const, maxIoU };
    });
  }, [confThreshold, nmsIouThreshold]);

  // Map normalized image coords to 896x896 canvas coordinates
  const toCanvasX = (nx: number) => letterbox.padX + nx * letterbox.resizedW;
  const toCanvasY = (ny: number) => letterbox.padY + ny * letterbox.resizedH;

  // 4 normalized keypoints on the true plate (slightly tilted trapezoid)
  const keypoints = [
    { name: 'TL', x: Math.round(toCanvasX(0.385)), y: Math.round(toCanvasY(0.535)) },
    { name: 'TR', x: Math.round(toCanvasX(0.615)), y: Math.round(toCanvasY(0.515)) },
    { name: 'BR', x: Math.round(toCanvasX(0.625)), y: Math.round(toCanvasY(0.695)) },
    { name: 'BL', x: Math.round(toCanvasX(0.375)), y: Math.round(toCanvasY(0.710)) },
  ];

  const primaryKept = evaluated.some((e) => e.cand.id === 'c1' && e.status === 'kept');

  // Visual grid lines (scaled down for visual readability while showing exact feature count)
  const gridMeta = {
    none: { label: 'Ẩn lưới', visualCells: 0, actualCells: 0, stride: 0 },
    p3: { label: 'P3 · 112×112 (stride 8)', visualCells: 28, actualCells: 112, stride: 8 },
    p4: { label: 'P4 · 56×56 (stride 16)', visualCells: 16, actualCells: 56, stride: 16 },
    p5: { label: 'P5 · 28×28 (stride 32)', visualCells: 10, actualCells: 28, stride: 32 },
  }[pyramidLevel];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-blue-700">Lab 01 · Slide 01 — YOLOv8n-pose</p>
          <h2 className="text-xl font-bold text-slate-950 mt-0.5">
            Mô phỏng Letterbox 896×896, Tháp đặc trưng P3/P4/P5 & Lọc NMS
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setResId('fhd');
            setConfThreshold(0.4);
            setNmsIouThreshold(0.45);
            setPyramidLevel('p4');
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Đặt lại chuẩn slide
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Interactive Canvas (60%) */}
        <div className="lg:col-span-7 p-6 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col items-center justify-center gap-4">
          <div className="w-full max-w-[480px]">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-2 font-mono tabular-nums">
              <span>Tensor: 1 × 3 × 896 × 896</span>
              <span>Padding = 114 (RGB 114,114,114)</span>
            </div>

            <svg
              viewBox="0 0 896 896"
              className="w-full h-auto rounded-lg border border-slate-300 shadow-xs"
              role="img"
              aria-label="Khung ảnh Letterbox 896x896 hiển thị đệm 114, lưới đặc trưng và kết quả lọc NMS"
            >
              {/* Padding = 114 background */}
              <rect x="0" y="0" width="896" height="896" fill="rgb(114,114,114)" />

              {/* Padding labels */}
              {letterbox.padY > 40 && (
                <text
                  x="448"
                  y={letterbox.padY / 2 + 8}
                  textAnchor="middle"
                  fontSize="24"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#F1F5F9"
                >
                  Padding = 114 (top: {letterbox.padY}px)
                </text>
              )}
              {letterbox.padX > 60 && (
                <text
                  x={letterbox.padX / 2}
                  y="448"
                  textAnchor="middle"
                  fontSize="22"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#F1F5F9"
                  transform={`rotate(-90 ${letterbox.padX / 2} 448)`}
                >
                  Pad = 114 ({letterbox.padX}px)
                </text>
              )}

              {/* Resized Image Region */}
              <g>
                <rect
                  x={letterbox.padX}
                  y={letterbox.padY}
                  width={letterbox.resizedW}
                  height={letterbox.resizedH}
                  fill="#DCE7F3"
                />
                {/* Stylized road & motorcycle rear silhouette */}
                <rect
                  x={letterbox.padX}
                  y={toCanvasY(0.62)}
                  width={letterbox.resizedW}
                  height={letterbox.resizedH * 0.38}
                  fill="#CBD5E1"
                />
                {/* Motorcycle tail + fender */}
                <path
                  d={`M ${toCanvasX(0.30)} ${toCanvasY(0.24)} L ${toCanvasX(0.70)} ${toCanvasY(0.24)} L ${toCanvasX(0.65)} ${toCanvasY(0.46)} L ${toCanvasX(0.35)} ${toCanvasY(0.46)} Z`}
                  fill="#334155"
                />
                <rect
                  x={toCanvasX(0.42)}
                  y={toCanvasY(0.29)}
                  width={letterbox.resizedW * 0.16}
                  height={letterbox.resizedH * 0.08}
                  rx="8"
                  fill="#DC2626"
                  opacity="0.85"
                />
                {/* Background distracting sign */}
                <rect
                  x={toCanvasX(0.73)}
                  y={toCanvasY(0.17)}
                  width={letterbox.resizedW * 0.16}
                  height={letterbox.resizedH * 0.12}
                  rx="6"
                  fill="#FEF3C7"
                  stroke="#D97706"
                  strokeWidth="3"
                />
                <text
                  x={toCanvasX(0.81)}
                  y={toCanvasY(0.24)}
                  textAnchor="middle"
                  fontSize="20"
                  fontWeight="700"
                  fill="#92400E"
                >
                  CAFE
                </text>

                {/* Stylized tilted VN license plate */}
                <polygon
                  points={keypoints.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="#FFFFFF"
                  stroke="#0F172A"
                  strokeWidth="6"
                />
                <text
                  x={(keypoints[0].x + keypoints[1].x) / 2}
                  y={(keypoints[0].y + keypoints[3].y) / 2 - 14}
                  textAnchor="middle"
                  fontSize={Math.max(22, Math.round(letterbox.resizedW * 0.044))}
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#0F172A"
                >
                  29-A2
                </text>
                <text
                  x={(keypoints[0].x + keypoints[1].x) / 2}
                  y={(keypoints[0].y + keypoints[3].y) / 2 + 34}
                  textAnchor="middle"
                  fontSize={Math.max(22, Math.round(letterbox.resizedW * 0.044))}
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#0F172A"
                >
                  3523
                </text>
              </g>

              {/* Feature Pyramid Grid Overlay */}
              {gridMeta.visualCells > 0 && (
                <g opacity="0.28">
                  {Array.from({ length: gridMeta.visualCells - 1 }).map((_, idx) => {
                    const pos = ((idx + 1) * 896) / gridMeta.visualCells;
                    return (
                      <React.Fragment key={idx}>
                        <line x1={pos} y1="0" x2={pos} y2="896" stroke="#1D4ED8" strokeWidth="1.5" />
                        <line x1="0" y1={pos} x2="896" y2={pos} stroke="#1D4ED8" strokeWidth="1.5" />
                      </React.Fragment>
                    );
                  })}
                </g>
              )}

              {/* Candidate Boxes */}
              {evaluated.map(({ cand, status }) => {
                const bx = toCanvasX(cand.x1);
                const by = toCanvasY(cand.y1);
                const bw = toCanvasX(cand.x2) - bx;
                const bh = toCanvasY(cand.y2) - by;
                const isKept = status === 'kept';
                const stroke = isKept ? '#1D4ED8' : status === 'dropped-nms' ? '#D97706' : '#94A3B8';
                return (
                  <g key={cand.id}>
                    <rect
                      x={bx}
                      y={by}
                      width={bw}
                      height={bh}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isKept ? 6 : 3}
                      strokeDasharray={isKept ? undefined : '12 8'}
                      opacity={status === 'dropped-conf' ? 0.55 : 0.95}
                    />
                    {isKept && (
                      <g>
                        <rect x={bx} y={by - 38} width="210" height="36" rx="4" fill="#1D4ED8" />
                        <text
                          x={bx + 10}
                          y={by - 12}
                          fontSize="22"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                          fill="#FFFFFF"
                        >
                          Bienso {cand.conf.toFixed(2)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 4 Keypoints [TL, TR, BR, BL] when primary detection survives */}
              {primaryKept && (
                <g>
                  <polygon
                    points={keypoints.map((p) => `${p.x},${p.y}`).join(' ')}
                    fill="none"
                    stroke="#059669"
                    strokeWidth="4"
                  />
                  {keypoints.map((kp) => (
                    <g key={kp.name}>
                      <circle cx={kp.x} cy={kp.y} r="13" fill="#059669" stroke="#FFFFFF" strokeWidth="4" />
                      <text
                        x={kp.x + (kp.name.includes('L') ? -46 : 22)}
                        y={kp.y + (kp.name.includes('T') ? -14 : 28)}
                        fontSize="24"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                        fill="#065F46"
                      >
                        {kp.name}
                      </text>
                    </g>
                  ))}
                </g>
              )}
            </svg>
          </div>

          <div className="w-full max-w-[480px] grid grid-cols-3 gap-2 text-center bg-white border border-slate-200 rounded-lg p-3 text-xs font-mono tabular-nums">
            <div>
              <p className="text-slate-500 font-sans">Hệ số co giãn</p>
              <p className="font-semibold text-slate-900 mt-0.5">{letterbox.scale.toFixed(3)}×</p>
            </div>
            <div className="border-x border-slate-200">
              <p className="text-slate-500 font-sans">Vùng ảnh thực</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                {letterbox.resizedW} × {letterbox.resizedH}
              </p>
            </div>
            <div>
              <p className="text-slate-500 font-sans">Đệm (padX, padY)</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                ({letterbox.padX}, {letterbox.padY}) px
              </p>
            </div>
          </div>
        </div>

        {/* Right Controls & Analysis Deck (40%) */}
        <div className="lg:col-span-5 p-6 space-y-6">
          {/* Resolution Presets */}
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">
              1. Chọn kích thước ảnh gốc đầu vào (Letterbox → 896×896)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {RES_PRESETS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setResId(r.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer text-left ${
                    resId === r.id
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Feature Pyramid Layer Selector */}
          <div>
            <p className="text-xs font-semibold text-slate-700 mb-2">
              2. Quan sát lưới đặc trưng đa tỷ lệ (CSPDarknet + PAN-FPN)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: 'none', text: 'Ẩn lưới' },
                  { id: 'p3', text: 'P3 · 112×112 (s=8)' },
                  { id: 'p4', text: 'P4 · 56×56 (s=16)' },
                  { id: 'p5', text: 'P5 · 28×28 (s=32)' },
                ] as const
              ).map((lvl) => (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setPyramidLevel(lvl.id)}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    pyramidLevel === lvl.id
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {lvl.text}
                </button>
              ))}
            </div>
            {gridMeta.actualCells > 0 && (
              <p className="mt-2 text-xs text-slate-600 font-mono tabular-nums">
                896 / {gridMeta.stride} = {gridMeta.actualCells}×{gridMeta.actualCells} ={' '}
                {(gridMeta.actualCells * gridMeta.actualCells).toLocaleString('vi-VN')} ô lưới
              </p>
            )}
          </div>

          {/* Confidence & NMS Sliders */}
          <div className="space-y-4 pt-3 border-t border-slate-200">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="yolo-conf" className="font-semibold text-slate-700">
                  3. Ngưỡng tin cậy (conf threshold)
                </label>
                <span className="font-mono font-semibold text-blue-700 tabular-nums">
                  conf ≥ {confThreshold.toFixed(2)} {confThreshold === 0.4 ? '(Chuẩn slide)' : ''}
                </span>
              </div>
              <input
                id="yolo-conf"
                type="range"
                min={0.1}
                max={0.99}
                step={0.02}
                value={confThreshold}
                onChange={(e) => setConfThreshold(parseFloat(e.target.value))}
                className="w-full accent-blue-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <label htmlFor="yolo-nms" className="font-semibold text-slate-700">
                  4. Ngưỡng chồng lấn NMS (IoU)
                </label>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  IoU &lt; {nmsIouThreshold.toFixed(2)}
                </span>
              </div>
              <input
                id="yolo-nms"
                type="range"
                min={0.2}
                max={0.9}
                step={0.05}
                value={nmsIouThreshold}
                onChange={(e) => setNmsIouThreshold(parseFloat(e.target.value))}
                className="w-full accent-slate-800 cursor-pointer"
              />
            </div>
          </div>

          {/* Live Evaluation Table */}
          <div className="pt-3 border-t border-slate-200">
            <h3 className="text-xs font-semibold text-slate-700 mb-2">
              Kết quả lọc ứng viên theo thời gian thực
            </h3>
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg text-xs">
              {evaluated.map(({ cand, status, maxIoU }) => (
                <div key={cand.id} className="px-3 py-2 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">{cand.label}</p>
                    <p className="font-mono text-slate-500 tabular-nums">
                      conf={cand.conf.toFixed(2)}
                      {status === 'dropped-nms' ? ` · IoU=${maxIoU.toFixed(2)}` : ''}
                    </p>
                  </div>
                  <span
                    className={`font-semibold whitespace-nowrap shrink-0 ${
                      status === 'kept'
                        ? 'text-emerald-700'
                        : status === 'dropped-nms'
                          ? 'text-amber-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {status === 'kept'
                      ? 'Giữ lại'
                      : status === 'dropped-nms'
                        ? 'Loại (NMS)'
                        : 'Loại (conf)'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Keypoints output */}
          <div className="pt-2 border-t border-slate-200 text-xs">
            <p className="font-semibold text-slate-700 mb-1.5">
              4 góc chuẩn hóa [TL, TR, BR, BL] (tọa độ 896×896)
            </p>
            {primaryKept ? (
              <div className="grid grid-cols-2 gap-1.5 font-mono text-slate-800 tabular-nums">
                {keypoints.map((kp) => (
                  <div key={kp.name} className="bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200">
                    {kp.name}: ({kp.x}, {kp.y})
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-amber-700 font-medium">
                Không có biển số nào vượt ngưỡng conf ≥ {confThreshold.toFixed(2)} — hãy giảm ngưỡng xuống ≤ 0.98.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
