import React, { useState, useMemo, useRef } from 'react';
import { RotateCcw } from 'lucide-react';

interface Point2D {
  x: number;
  y: number;
}

const CORNER_NAMES = ['TL', 'TR', 'BR', 'BL'] as const;

const PRESET_QUADS: { id: string; label: string; pts: Point2D[] }[] = [
  {
    id: 'tilt',
    label: 'Nghiêng chuẩn xe máy',
    pts: [
      { x: 108, y: 112 },
      { x: 298, y: 74 },
      { x: 318, y: 205 },
      { x: 118, y: 248 },
    ],
  },
  {
    id: 'steep',
    label: 'Góc chéo mạnh từ trên cao',
    pts: [
      { x: 78, y: 138 },
      { x: 310, y: 62 },
      { x: 342, y: 186 },
      { x: 132, y: 266 },
    ],
  },
  {
    id: 'flat',
    label: 'Gần trực diện',
    pts: [
      { x: 96, y: 88 },
      { x: 324, y: 88 },
      { x: 324, y: 232 },
      { x: 96, y: 232 },
    ],
  },
];

// Solve 8x8 linear system A * h = b via Gaussian elimination with partial pivoting (h33 = 1)
function solveHomographyDLT(src: Point2D[], dst: Point2D[]): number[] {
  const M: number[][] = [];
  const rhs: number[] = [];

  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    M.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    rhs.push(u);
    M.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    rhs.push(v);
  }

  const n = 8;
  const A = M.map((row, idx) => [...row, rhs[idx]]);

  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[pivotRow][col])) {
        pivotRow = r;
      }
    }
    [A[col], A[pivotRow]] = [A[pivotRow], A[col]];
    const pivot = A[col][col];
    if (Math.abs(pivot) < 1e-10) {
      return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    }
    for (let c = col; c <= n; c++) {
      A[col][c] /= pivot;
    }
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = A[r][col];
      for (let c = col; c <= n; c++) {
        A[r][c] -= factor * A[col][c];
      }
    }
  }

  const h = A.map((row) => row[n]);
  return [...h, 1];
}

export const HomographyLab: React.FC = () => {
  const [corners, setCorners] = useState<Point2D[]>(PRESET_QUADS[0].pts);
  const [marginPct, setMarginPct] = useState<number>(6);
  const [aspectRatio, setAspectRatio] = useState<number>(1.52);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const centroid = useMemo(() => {
    const cx = corners.reduce((acc, p) => acc + p.x, 0) / 4;
    const cy = corners.reduce((acc, p) => acc + p.y, 0) / 4;
    return { x: cx, y: cy };
  }, [corners]);

  const expandedCorners = useMemo(() => {
    const factor = 1 + marginPct / 100;
    return corners.map((p) => ({
      x: centroid.x + factor * (p.x - centroid.x),
      y: centroid.y + factor * (p.y - centroid.y),
    }));
  }, [corners, centroid, marginPct]);

  // Destination rectangle W_out x H_out = 200 x 140
  const dstRect: Point2D[] = useMemo(
    () => [
      { x: 0, y: 0 },
      { x: 200, y: 0 },
      { x: 200, y: 140 },
      { x: 0, y: 140 },
    ],
    []
  );

  const homographyH = useMemo(
    () => solveHomographyDLT(expandedCorners, dstRect),
    [expandedCorners, dstRect]
  );

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingIdx === null || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = Math.max(24, Math.min(396, ((e.clientX - rect.left) / rect.width) * 420));
    const y = Math.max(24, Math.min(296, ((e.clientY - rect.top) / rect.height) * 320));
    setCorners((prev) => prev.map((pt, idx) => (idx === draggingIdx ? { x: Math.round(x), y: Math.round(y) } : pt)));
  };

  // Adaptive vs rigid split evaluation
  const rigidRuleSaysTwoLines = aspectRatio < 2.2;
  const isBorderlineTrap = aspectRatio >= 2.1 && aspectRatio <= 2.45;
  const pTwoLines = aspectRatio <= 2.35 ? 0.96 : 0.34;
  const pOneLine = aspectRatio <= 2.35 ? 0.41 : 0.94;
  const adaptiveWinner = pTwoLines >= pOneLine ? '2 dòng (h/2)' : '1 dòng';

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-teal-700">Lab 02 · Slide 02 — Homography & Tách dòng</p>
          <h2 className="text-xl font-bold text-slate-950 mt-0.5">
            Mô phỏng Nới lề 6%, Ma trận Homography H (DLT) & Tách dòng thích ứng
          </h2>
        </div>
        <button
          type="button"
          onClick={() => {
            setCorners(PRESET_QUADS[0].pts);
            setMarginPct(6);
            setAspectRatio(1.52);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Đặt lại chuẩn slide
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Interactive Canvas */}
        <div className="lg:col-span-7 p-6 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>Kéo thả trực tiếp 4 đỉnh [TL, TR, BR, BL] để tính lại ma trận H</span>
            <div className="flex items-center gap-1.5">
              {PRESET_QUADS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setCorners(p.pts)}
                  className="px-2.5 py-1 text-xs font-medium bg-white border border-slate-200 rounded hover:bg-slate-100 cursor-pointer whitespace-nowrap"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            {/* Source Quad SVG */}
            <div className="sm:col-span-7">
              <p className="text-xs font-medium text-slate-500 mb-1.5">
                Ảnh nguồn P_src (Nét đứt: 4 góc gốc · Nét liền: Sau nới lề +{marginPct}%)
              </p>
              <svg
                ref={svgRef}
                viewBox="0 0 420 320"
                onPointerMove={handlePointerMove}
                onPointerUp={() => setDraggingIdx(null)}
                onPointerLeave={() => setDraggingIdx(null)}
                className="w-full h-auto bg-white border border-slate-300 rounded-lg touch-none select-none"
                role="img"
                aria-label="Tứ giác 4 góc có thể kéo thả để tính Homography và nới lề 6%"
              >
                {/* Coordinate grid */}
                {[80, 160, 240, 340].map((x) => (
                  <line key={`vx-${x}`} x1={x} y1="0" x2={x} y2="320" stroke="#F1F5F9" strokeWidth="1" />
                ))}
                {[80, 160, 240].map((y) => (
                  <line key={`hy-${y}`} x1="0" y1={y} x2="420" y2={y} stroke="#F1F5F9" strokeWidth="1" />
                ))}

                {/* Expanded quad (+marginPct%) */}
                <polygon
                  points={expandedCorners.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="#CCFBF1"
                  fillOpacity="0.45"
                  stroke="#0F766E"
                  strokeWidth="2.5"
                />

                {/* Original YOLO quad */}
                <polygon
                  points={corners.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="#FFFFFF"
                  fillOpacity="0.85"
                  stroke="#475569"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />

                {/* Centroid + expansion rays */}
                {expandedCorners.map((ep, idx) => (
                  <line
                    key={`ray-${idx}`}
                    x1={centroid.x}
                    y1={centroid.y}
                    x2={ep.x}
                    y2={ep.y}
                    stroke="#0D9488"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity="0.6"
                  />
                ))}
                <circle cx={centroid.x} cy={centroid.y} r="4" fill="#0F766E" />
                <text x={centroid.x + 8} y={centroid.y - 6} fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
                  Tâm C
                </text>

                {/* Plate text centered */}
                <text
                  x={centroid.x}
                  y={centroid.y - 8}
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#0F172A"
                  opacity="0.85"
                >
                  29-A2
                </text>
                <text
                  x={centroid.x}
                  y={centroid.y + 24}
                  textAnchor="middle"
                  fontSize="24"
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  fill="#0F172A"
                  opacity="0.85"
                >
                  3523
                </text>

                {/* Draggable corner handles */}
                {corners.map((pt, idx) => (
                  <g
                    key={CORNER_NAMES[idx]}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      setDraggingIdx(idx);
                    }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <circle cx={pt.x} cy={pt.y} r="10" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2.5" />
                    <text
                      x={pt.x + (idx === 0 || idx === 3 ? -28 : 14)}
                      y={pt.y + (idx < 2 ? -10 : 18)}
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="JetBrains Mono, monospace"
                      fill="#0F172A"
                    >
                      {CORNER_NAMES[idx]}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Rectified Result Preview */}
            <div className="sm:col-span-5 space-y-3">
              <p className="text-xs font-medium text-slate-500">
                Ảnh phẳng I_rect (cv2.warpPerspective · Bilinear)
              </p>
              <div className="bg-white border border-slate-300 rounded-lg p-4 flex flex-col items-center justify-center">
                <div
                  className="w-full max-w-[190px] aspect-[10/7] rounded border-2 border-slate-900 bg-slate-50 flex flex-col items-center justify-center overflow-hidden relative"
                  style={{
                    padding: `${Math.max(0, marginPct * 1.1)}px`,
                  }}
                >
                  <div
                    className="w-full h-full flex flex-col items-center justify-center transition-transform duration-150"
                    style={{
                      transform: marginPct < 2 ? 'scale(1.16)' : marginPct > 10 ? 'scale(0.84)' : 'scale(1)',
                    }}
                  >
                    <span className="font-mono font-bold text-2xl tracking-wider text-slate-950 leading-none">
                      29-A2
                    </span>
                    <div className="w-3/4 h-px bg-slate-300 my-1.5 border-dashed border-t border-teal-600" />
                    <span className="font-mono font-bold text-2xl tracking-wider text-slate-950 leading-none">
                      3523
                    </span>
                  </div>
                </div>

                <p
                  className={`mt-3 text-xs text-center font-medium ${
                    marginPct < 3
                      ? 'text-red-700'
                      : marginPct > 11
                        ? 'text-amber-700'
                        : 'text-emerald-700'
                  }`}
                >
                  {marginPct < 3
                    ? 'Cảnh báo: Nới lề quá nhỏ — dễ mất nét ký tự sát viền'
                    : marginPct > 11
                      ? 'Lưu ý: Lề quá rộng — dễ lọt nền xe vào vùng cắt h/2'
                      : 'Tối ưu: Đủ biên an toàn cho ký tự sát viền (+6%)'}
                </p>
              </div>

              {/* Live 3x3 Homography Matrix */}
              <div className="bg-slate-900 text-slate-100 rounded-lg p-3.5">
                <p className="text-xs text-teal-300 font-medium mb-2">
                  Ma trận Homography H ∈ ℝ^(3×3) (8 DoF, h₃₃ = 1)
                </p>
                <div className="grid grid-cols-3 gap-1.5 font-mono text-[11px] tabular-nums text-right">
                  {homographyH.map((val, idx) => (
                    <div key={idx} className="bg-slate-800 px-2 py-1 rounded">
                      {val.toFixed(4)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls: Margin & Adaptive Line Split */}
        <div className="lg:col-span-5 p-6 space-y-6">
          {/* Margin slider */}
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5">
              <label htmlFor="homography-margin" className="font-semibold text-slate-700">
                1. Hệ số nới lề quanh tâm tứ giác
              </label>
              <span className="font-mono font-semibold text-teal-700 tabular-nums">
                +{marginPct}% {marginPct === 6 ? '(Chuẩn slide)' : ''}
              </span>
            </div>
            <input
              id="homography-margin"
              type="range"
              min={0}
              max={15}
              step={1}
              value={marginPct}
              onChange={(e) => setMarginPct(parseInt(e.target.value, 10))}
              className="w-full accent-teal-700 cursor-pointer"
            />
            <p className="mt-1.5 text-xs text-slate-600 font-mono">
              P&apos;_i = C + {(1 + marginPct / 100).toFixed(2)} · (P_i − C)
            </p>
          </div>

          {/* Adaptive Line Split Comparator */}
          <div className="pt-5 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="aspect-slider" className="text-xs font-semibold text-slate-700">
                2. So sánh tách dòng theo tỷ lệ w/h ảnh phẳng
              </label>
              <button
                type="button"
                onClick={() => setAspectRatio(2.24)}
                className="text-xs font-medium text-teal-700 hover:underline cursor-pointer whitespace-nowrap"
              >
                Thử ca bẫy (w/h = 2.24)
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-mono tabular-nums mb-1">
                <span>1.20 (Biển vuông 2 dòng)</span>
                <span className="font-bold text-slate-900">w/h = {aspectRatio.toFixed(2)}</span>
                <span>3.00 (Biển dài 1 dòng)</span>
              </div>
              <input
                id="aspect-slider"
                type="range"
                min={1.2}
                max={3.0}
                step={0.02}
                value={aspectRatio}
                onChange={(e) => setAspectRatio(parseFloat(e.target.value))}
                className="w-full accent-teal-700 cursor-pointer"
              />
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <p className="font-semibold text-slate-700">Cách cũ: Ngưỡng cứng w/h &lt; 2.2</p>
                <p className="mt-1 text-slate-800">
                  Phán quyết duy nhất:{' '}
                  <strong className={isBorderlineTrap ? 'text-red-700' : 'text-slate-900'}>
                    {rigidRuleSaysTwoLines ? 'Cắt 2 dòng' : 'Giữ 1 dòng'}
                  </strong>
                  {isBorderlineTrap && ' — Vùng nhạy cảm quanh 2.2 rất dễ cắt sai!'}
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-teal-50/60 border border-teal-200">
                <p className="font-semibold text-teal-900">
                  Cách mới (Slide 02): Thử song song 1 dòng & 2 dòng (h/2)
                </p>
                <div className="mt-2 grid grid-cols-2 gap-2 font-mono tabular-nums">
                  <div className="bg-white p-2 rounded border border-teal-100">
                    <p className="text-slate-500">Nhánh 1 dòng</p>
                    <p className="font-semibold text-slate-900">32×128 · P={pOneLine.toFixed(2)}</p>
                  </div>
                  <div className="bg-white p-2 rounded border border-teal-100">
                    <p className="text-slate-500">Nhánh 2 dòng (h/2)</p>
                    <p className="font-semibold text-slate-900">2×(32×128) · P={pTwoLines.toFixed(2)}</p>
                  </div>
                </div>
                <p className="mt-2 text-teal-900 font-medium">
                  Kết quả chọn theo P cao nhất + khớp mẫu VN: <strong>{adaptiveWinner}</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Output Tensor Spec */}
          <div className="pt-4 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-700">Tensor OCR đầu ra sẵn sàng cho CRNN</p>
            <p className="mt-1.5 font-mono text-xs text-slate-900 bg-slate-50 px-3 py-2 rounded border border-slate-200 tabular-nums">
              X_line ∈ ℝ^(B × 1 × 32 × 128) · Grayscale · Chuẩn hóa [-1, 1]
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
