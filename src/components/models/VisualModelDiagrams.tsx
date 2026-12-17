import React from 'react';

export interface SamplePlateScenario {
  id: string;
  label: string;
  line1: string;
  line2: string;
  fullText: string;
  conf: string;
  rawCtcLine1: string;
  rawCtcLine2: string;
  note: string;
}

export const SAMPLE_SCENARIOS: SamplePlateScenario[] = [
  {
    id: '29a2',
    label: '29-A2 · 3523 (Chuẩn slide)',
    line1: '29-A2',
    line2: '3523',
    fullText: '29-A2 3523',
    conf: '0.98',
    rawCtcLine1: '22ε99-εAAε22',
    rawCtcLine2: '33ε55ε22ε33',
    note: 'Biển 2 dòng tiêu chuẩn (minh họa trực tiếp trong Slide 02 & 03).',
  },
  {
    id: '59s1',
    label: '59-S1 · 8888 (Số lặp CTC)',
    line1: '59-S1',
    line2: '8888',
    fullText: '59-S1 8888',
    conf: '0.96',
    rawCtcLine1: '55ε99-εSSε11',
    rawCtcLine2: '88ε8ε88ε88',
    note: 'Biển có 4 số 8 liên tiếp (Slide 04) — cho thấy vai trò sống còn của token blank ε.',
  },
  {
    id: '43d1',
    label: '43-D1 · 123.45 (Biển 5 số)',
    line1: '43-D1',
    line2: '123.45',
    fullText: '43-D1 123.45',
    conf: '0.94',
    rawCtcLine1: '44ε33-εDDε11',
    rawCtcLine2: '11ε22ε3.ε44ε5',
    note: 'Biển 5 số có dấu chấm "." — giải thích vì sao từ điển CRNN có 38 ký tự + 1 blank = 39 lớp.',
  },
];

interface DiagramProps {
  activeBlockId: string;
  onSelectBlock: (blockId: string) => void;
  scenario: SamplePlateScenario;
  isAnimating?: boolean;
}

/**
 * Helper to draw a crisp isometric 3D feature-map volume box (CSPDarknet & CNN tensors)
 */
function IsoBox({
  x,
  y,
  w,
  h,
  d,
  frontFill,
  topFill,
  sideFill,
  stroke,
  strokeWidth = 1.2,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
  frontFill: string;
  topFill: string;
  sideFill: string;
  stroke: string;
  strokeWidth?: number;
}) {
  const dx = d * 0.65;
  const dy = -d * 0.45;
  return (
    <g>
      {/* Top face */}
      <polygon
        points={`${x},${y} ${x + dx},${y + dy} ${x + w + dx},${y + dy} ${x + w},${y}`}
        fill={topFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Right side face */}
      <polygon
        points={`${x + w},${y} ${x + w + dx},${y + dy} ${x + w + dx},${y + h + dy} ${x + w},${y + h}`}
        fill={sideFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      {/* Front face */}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill={frontFill}
        stroke={stroke}
        strokeWidth={strokeWidth}
      />
    </g>
  );
}

/* ============================================================================
 * STAGE 1: YOLOv8n-pose — INTERACTIVE ISOMETRIC MODEL DIAGRAM
 * ========================================================================== */
export const Stage1YoloDiagram: React.FC<DiagramProps> = ({
  activeBlockId,
  onSelectBlock,
  scenario,
  isAnimating = false,
}) => {
  const isAct = (id: string) => activeBlockId === id;

  return (
    <svg
      viewBox="0 0 1120 360"
      className="w-full h-auto select-none"
      role="img"
      aria-label="Mô hình trực quan Giai đoạn 1: YOLOv8n-pose gồm 5 khối tương tác"
    >
      <defs>
        <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#1D4ED8" />
        </marker>
        <marker id="arrow-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
        </marker>
      </defs>

      {/* Connecting flow arrows between the 5 main modules */}
      {[
        { x1: 204, x2: 224, active: isAct('s1-b1') || isAct('s1-b2') },
        { x1: 526, x2: 546, active: isAct('s1-b2') || isAct('s1-b3') },
        { x1: 716, x2: 736, active: isAct('s1-b3') || isAct('s1-b4') },
        { x1: 916, x2: 936, active: isAct('s1-b4') || isAct('s1-b5') },
      ].map((arr, idx) => (
        <line
          key={idx}
          x1={arr.x1}
          y1="180"
          x2={arr.x2}
          y2="180"
          stroke={arr.active ? '#1D4ED8' : '#94A3B8'}
          strokeWidth={arr.active ? 2.6 : 1.8}
          markerEnd={arr.active ? 'url(#arrow-blue)' : 'url(#arrow-slate)'}
          className={isAnimating && arr.active ? 'animate-flow' : ''}
        />
      ))}

      {/* 01: INPUT TENSOR */}
      <g onClick={() => onSelectBlock('s1-b1')} className="cursor-pointer">
        <rect
          x="10"
          y="16"
          width="192"
          height="328"
          rx="12"
          fill={isAct('s1-b1') ? '#EFF6FF' : '#FFFFFF'}
          stroke={isAct('s1-b1') ? '#1D4ED8' : '#CBD5E1'}
          strokeWidth={isAct('s1-b1') ? 2.5 : 1.2}
        />
        <text x="24" y="42" fontSize="11" fontWeight="700" fill="#1D4ED8" fontFamily="JetBrains Mono, monospace">
          01 · INPUT TENSOR
        </text>
        <text x="24" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          Letterbox 896×896
        </text>
        <text x="24" y="80" fontSize="11" fill="#475569">
          RGB [0, 1] · Padding = 114
        </text>

        {/* 3D Input Image Slab with Padding = 114 */}
        <IsoBox
          x={38}
          y={114}
          w={124}
          h={124}
          d={16}
          frontFill="#727272"
          topFill="#94A3B8"
          sideFill="#475569"
          stroke="#334155"
        />
        {/* Inner motorcycle image frame inside gray padding */}
        <rect x="44" y="138" width="112" height="76" fill="#DBEAFE" stroke="#1E3A8A" strokeWidth="1" />
        {/* Stylized motorcycle & plate inside */}
        <rect x="70" y="148" width="60" height="22" rx="4" fill="#334155" />
        <rect x="78" y="172" width="44" height="32" rx="2" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        <text x="100" y="186" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line1}
        </text>
        <text x="100" y="198" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line2}
        </text>
        <text x="100" y="131" textAnchor="middle" fontSize="9.5" fill="#F8FAFC" fontFamily="JetBrains Mono, monospace">
          Pad = 114
        </text>

        <text x="106" y="272" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#1D4ED8">
          X ∈ ℝ^(1×3×896×896)
        </text>
        <text x="106" y="294" textAnchor="middle" fontSize="10.5" fill="#64748B">
          Giữ nguyên tỷ lệ hình học
        </text>
        <text x="106" y="311" textAnchor="middle" fontSize="10.5" fill="#64748B">
          Không làm méo góc biển
        </text>
      </g>

      {/* 02: BACKBONE CSPDARKNET */}
      <g onClick={() => onSelectBlock('s1-b2')} className="cursor-pointer">
        <rect
          x="226"
          y="16"
          width="298"
          height="328"
          rx="12"
          fill={isAct('s1-b2') ? '#EFF6FF' : '#FFFFFF'}
          stroke={isAct('s1-b2') ? '#1D4ED8' : '#CBD5E1'}
          strokeWidth={isAct('s1-b2') ? 2.5 : 1.2}
        />
        <text x="242" y="42" fontSize="11" fontWeight="700" fill="#1D4ED8" fontFamily="JetBrains Mono, monospace">
          02 · BACKBONE: CSPDARKNET
        </text>
        <text x="242" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          Trích xuất đặc trưng đa tỷ lệ (P3, P4, P5)
        </text>

        {/* Stem + C2f */}
        <IsoBox x={246} y={110} w={34} h={96} d={14} frontFill="#DBEAFE" topFill="#EFF6FF" sideFill="#93C5FD" stroke="#1D4ED8" />
        <text x="263" y="228" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0F172A">
          Stem
        </text>
        <text x="263" y="243" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#475569">
          s=4
        </text>
        <text x="263" y="258" textAnchor="middle" fontSize="9" fill="#64748B">
          C2f × 1
        </text>

        {/* P3 */}
        <line x1="292" y1="158" x2="310" y2="158" stroke="#64748B" strokeWidth="1.4" markerEnd="url(#arrow-slate)" />
        <IsoBox x={314} y={122} w={36} h={78} d={20} frontFill="#BFDBFE" topFill="#DBEAFE" sideFill="#60A5FA" stroke="#1D4ED8" />
        <text x="334" y="228" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">
          P3
        </text>
        <text x="334" y="243" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          112×112
        </text>
        <text x="334" y="258" textAnchor="middle" fontSize="9" fill="#64748B">
          s=8 · C2f×2
        </text>

        {/* P4 */}
        <line x1="366" y1="160" x2="384" y2="160" stroke="#64748B" strokeWidth="1.4" markerEnd="url(#arrow-slate)" />
        <IsoBox x={388} y={136} w={34} h={58} d={26} frontFill="#93C5FD" topFill="#BFDBFE" sideFill="#3B82F6" stroke="#1D4ED8" />
        <text x="408" y="228" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">
          P4
        </text>
        <text x="408" y="243" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          56×56
        </text>
        <text x="408" y="258" textAnchor="middle" fontSize="9" fill="#64748B">
          s=16 · C2f×2
        </text>

        {/* P5 + SPPF Pyramid */}
        <line x1="442" y1="164" x2="458" y2="164" stroke="#64748B" strokeWidth="1.4" markerEnd="url(#arrow-slate)" />
        <IsoBox x={464} y={150} w={28} h={38} d={32} frontFill="#60A5FA" topFill="#93C5FD" sideFill="#1D4ED8" stroke="#1E3A8A" />
        {/* SPPF stepped bars */}
        <rect x="462" y="102" width="44" height="9" rx="2" fill="#1E3A8A" opacity="0.25" />
        <rect x="467" y="90" width="34" height="9" rx="2" fill="#1E3A8A" opacity="0.45" />
        <rect x="473" y="78" width="22" height="9" rx="2" fill="#1D4ED8" />
        <text x="484" y="228" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">
          P5+SPPF
        </text>
        <text x="484" y="243" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          28×28
        </text>
        <text x="484" y="258" textAnchor="middle" fontSize="9" fill="#64748B">
          s=32 · Pool 5×5
        </text>

        <rect x="242" y="280" width="266" height="46" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
        <text x="375" y="299" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A">
          Càng sâu: Không gian nhỏ đi, Kênh sâu lên
        </text>
        <text x="375" y="316" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#475569">
          896/8=112 · 896/16=56 · 896/32=28
        </text>
      </g>

      {/* 03: NECK PAN-FPN */}
      <g onClick={() => onSelectBlock('s1-b3')} className="cursor-pointer">
        <rect
          x="548"
          y="16"
          width="166"
          height="328"
          rx="12"
          fill={isAct('s1-b3') ? '#EFF6FF' : '#FFFFFF'}
          stroke={isAct('s1-b3') ? '#1D4ED8' : '#CBD5E1'}
          strokeWidth={isAct('s1-b3') ? 2.5 : 1.2}
        />
        <text x="562" y="42" fontSize="11" fontWeight="700" fill="#1D4ED8" fontFamily="JetBrains Mono, monospace">
          03 · NECK: PAN-FPN
        </text>
        <text x="562" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          Trộn 2 chiều
        </text>

        {/* Top-Down FPN */}
        <rect x="564" y="80" width="134" height="94" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
        <text x="631" y="99" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1D4ED8">
          Top-Down FPN ↓
        </text>
        <text x="631" y="119" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          P5 → P4 → P3
        </text>
        <text x="631" y="138" textAnchor="middle" fontSize="10" fill="#475569">
          Upsample + Concat
        </text>
        <text x="631" y="156" textAnchor="middle" fontSize="9.5" fill="#64748B">
          Truyền ngữ nghĩa xuống
        </text>

        {/* Bidirectional link */}
        <text x="631" y="191" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1D4ED8">
          ↓ ↑
        </text>

        {/* Bottom-Up PAN */}
        <rect x="564" y="202" width="134" height="94" rx="8" fill="#F8FAFC" stroke="#E2E8F0" />
        <text x="631" y="221" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F766E">
          Bottom-Up PAN ↑
        </text>
        <text x="631" y="241" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          P3 → P4 → P5
        </text>
        <text x="631" y="260" textAnchor="middle" fontSize="10" fill="#475569">
          Conv(s=2) + Concat
        </text>
        <text x="631" y="278" textAnchor="middle" fontSize="9.5" fill="#64748B">
          Truyền vị trí góc lên
        </text>

        <text x="631" y="324" textAnchor="middle" fontSize="10" fill="#475569">
          Cả 3 mức P3, P4, P5
        </text>
      </g>

      {/* 04: DECOUPLED POSE HEAD */}
      <g onClick={() => onSelectBlock('s1-b4')} className="cursor-pointer">
        <rect
          x="738"
          y="16"
          width="176"
          height="328"
          rx="12"
          fill={isAct('s1-b4') ? '#EFF6FF' : '#FFFFFF'}
          stroke={isAct('s1-b4') ? '#1D4ED8' : '#CBD5E1'}
          strokeWidth={isAct('s1-b4') ? 2.5 : 1.2}
        />
        <text x="752" y="42" fontSize="11" fontWeight="700" fill="#1D4ED8" fontFamily="JetBrains Mono, monospace">
          04 · POSE HEAD
        </text>
        <text x="752" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          Tách 2 nhánh song song
        </text>

        {/* Branch 1: Box & Cls */}
        <rect x="752" y="80" width="148" height="114" rx="8" fill="#EFF6FF" stroke="#BFDBFE" />
        <text x="826" y="100" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E3A8A">
          Box &amp; Cls Branch
        </text>
        <rect x="796" y="110" width="60" height="32" rx="3" fill="#FFFFFF" stroke="#1D4ED8" strokeDasharray="4 2" />
        <circle cx="826" cy="126" r="2.5" fill="#1D4ED8" />
        <text x="826" y="160" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          (cx, cy, w, h) + Bienso
        </text>
        <text x="826" y="179" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1D4ED8">
          CIoU + DFL + BCE
        </text>

        {/* Branch 2: Keypoint */}
        <rect x="752" y="208" width="148" height="118" rx="8" fill="#F0FDFA" stroke="#99F6E4" />
        <text x="826" y="228" textAnchor="middle" fontSize="11" fontWeight="700" fill="#115E59">
          Keypoint Branch
        </text>
        <polygon points="798,244 854,238 858,274 794,280" fill="#FFFFFF" stroke="#0F766E" strokeWidth="1.5" />
        {[
          [798, 244],
          [854, 238],
          [858, 274],
          [794, 280],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="3.5" fill="#0F766E" />
        ))}
        <text x="826" y="298" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          4 góc (x, y, vis)
        </text>
        <text x="826" y="316" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#0F766E">
          OKS / L2 Loss
        </text>
      </g>

      {/* 05: OUTPUT */}
      <g onClick={() => onSelectBlock('s1-b5')} className="cursor-pointer">
        <rect
          x="938"
          y="16"
          width="172"
          height="328"
          rx="12"
          fill={isAct('s1-b5') ? '#0F172A' : '#1E293B'}
          stroke={isAct('s1-b5') ? '#3B82F6' : '#334155'}
          strokeWidth={isAct('s1-b5') ? 3 : 1.5}
        />
        <text x="952" y="42" fontSize="11" fontWeight="700" fill="#60A5FA" fontFamily="JetBrains Mono, monospace">
          05 · ĐẦU RA (OUTPUT)
        </text>
        <text x="952" y="62" fontSize="13" fontWeight="700" fill="#FFFFFF">
          conf ≥ 0.4 &amp; NMS
        </text>
        <text x="952" y="81" fontSize="10.5" fill="#CBD5E1">
          ONNX opset 13
        </text>

        {/* Detected Plate Visual */}
        <rect x="960" y="108" width="128" height="22" rx="4" fill="#1D4ED8" />
        <text x="1024" y="123" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#FFFFFF">
          Bienso · conf={scenario.conf}
        </text>

        <rect x="960" y="136" width="128" height="100" rx="6" fill="#0F172A" stroke="#38BDF8" strokeWidth="1.5" />
        <polygon points="978,154 1070,148 1074,216 974,222" fill="#FFFFFF" stroke="#10B981" strokeWidth="2" />
        <text x="1024" y="182" textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line1}
        </text>
        <text x="1024" y="206" textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line2}
        </text>
        {[
          { x: 978, y: 154, lbl: 'TL', ox: -12, oy: -4 },
          { x: 1070, y: 148, lbl: 'TR', ox: 6, oy: -4 },
          { x: 1074, y: 216, lbl: 'BR', ox: 6, oy: 12 },
          { x: 974, y: 222, lbl: 'BL', ox: -12, oy: 12 },
        ].map((kp) => (
          <g key={kp.lbl}>
            <circle cx={kp.x} cy={kp.y} r="4.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x={kp.x + kp.ox} y={kp.y + kp.oy} fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#6EE7B7">
              {kp.lbl}
            </text>
          </g>
        ))}

        <text x="1024" y="268" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#93C5FD">
          [TL, TR, BR, BL]
        </text>
        <text x="1024" y="290" textAnchor="middle" fontSize="10" fill="#CBD5E1">
          Chuẩn thứ tự kim đồng hồ
        </text>
        <text x="1024" y="308" textAnchor="middle" fontSize="10" fill="#94A3B8">
          Chuyển sang Giai đoạn 2 →
        </text>
      </g>
    </svg>
  );
};

/* ============================================================================
 * STAGE 2: HOMOGRAPHY & ADAPTIVE LINE SPLIT — INTERACTIVE GEOMETRIC MODEL
 * ========================================================================== */
export const Stage2HomographyDiagram: React.FC<DiagramProps> = ({
  activeBlockId,
  onSelectBlock,
  scenario,
  isAnimating = false,
}) => {
  const isAct = (id: string) => activeBlockId === id;

  return (
    <svg
      viewBox="0 0 1120 340"
      className="w-full h-auto select-none"
      role="img"
      aria-label="Mô hình trực quan Giai đoạn 2: Nới lề 6%, Ước lượng Homography H, Biến đổi phối cảnh, Tách dòng thích ứng và Tensor OCR"
    >
      <defs>
        <marker id="arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#0F766E" />
        </marker>
        <marker id="arrow-slate2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
        </marker>
      </defs>

      {[
        { x1: 214, x2: 234, active: isAct('s2-b1') || isAct('s2-b2') },
        { x1: 438, x2: 458, active: isAct('s2-b2') || isAct('s2-b3') },
        { x1: 662, x2: 682, active: isAct('s2-b3') || isAct('s2-b4') },
        { x1: 896, x2: 916, active: isAct('s2-b4') || isAct('s2-b5') },
      ].map((arr, idx) => (
        <line
          key={idx}
          x1={arr.x1}
          y1="170"
          x2={arr.x2}
          y2="170"
          stroke={arr.active ? '#0F766E' : '#94A3B8'}
          strokeWidth={arr.active ? 2.6 : 1.8}
          markerEnd={arr.active ? 'url(#arrow-teal)' : 'url(#arrow-slate2)'}
          className={isAnimating && arr.active ? 'animate-flow' : ''}
        />
      ))}

      {/* 01: NỚI LỀ 6% */}
      <g onClick={() => onSelectBlock('s2-b1')} className="cursor-pointer">
        <rect
          x="10"
          y="16"
          width="202"
          height="308"
          rx="12"
          fill={isAct('s2-b1') ? '#F0FDFA' : '#FFFFFF'}
          stroke={isAct('s2-b1') ? '#0F766E' : '#CBD5E1'}
          strokeWidth={isAct('s2-b1') ? 2.5 : 1.2}
        />
        <text x="24" y="42" fontSize="11" fontWeight="700" fill="#0F766E" fontFamily="JetBrains Mono, monospace">
          01 · NỚI LỀ 6%
        </text>
        <text x="24" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          Mở rộng quanh tâm C
        </text>

        {/* Expanded dashed vs inner solid quad */}
        <polygon points="44,126 164,96 178,200 54,230" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2" strokeDasharray="5 3" />
        <polygon points="56,134 154,109 166,192 66,217" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.5" />
        <circle cx="111" cy="163" r="3" fill="#0F766E" />
        <text x="111" y="156" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line1}
        </text>
        <text x="111" y="177" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line2}
        </text>
        <text x="40" y="118" fontSize="10" fontWeight="700" fill="#0F766E">+6%</text>
        <text x="160" y="90" fontSize="10" fontWeight="700" fill="#0F766E">+6%</text>
        <text x="172" y="216" fontSize="10" fontWeight="700" fill="#0F766E">+6%</text>
        <text x="36" y="242" fontSize="10" fontWeight="700" fill="#0F766E">+6%</text>

        <text x="111" y="274" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
          P&apos; = C + 1.06·(P − C)
        </text>
        <text x="111" y="298" textAnchor="middle" fontSize="10.5" fill="#475569">
          Tránh cắt mất nét sát viền
        </text>
      </g>

      {/* 02: ƯỚC LƯỢNG HOMOGRAPHY H */}
      <g onClick={() => onSelectBlock('s2-b2')} className="cursor-pointer">
        <rect
          x="236"
          y="16"
          width="200"
          height="308"
          rx="12"
          fill={isAct('s2-b2') ? '#F0FDFA' : '#FFFFFF'}
          stroke={isAct('s2-b2') ? '#0F766E' : '#CBD5E1'}
          strokeWidth={isAct('s2-b2') ? 2.5 : 1.2}
        />
        <text x="250" y="42" fontSize="11" fontWeight="700" fill="#0F766E" fontFamily="JetBrains Mono, monospace">
          02 · HOMOGRAPHY H
        </text>
        <text x="250" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          4 cặp điểm · DLT / SVD
        </text>

        {/* Source quad -> H -> Destination rect */}
        <polygon points="256,128 296,108 302,192 260,210" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
        <rect x="372" y="120" width="46" height="76" fill="#CCFBF1" stroke="#0F766E" strokeWidth="1.8" />
        {/* Correspondence rays */}
        <line x1="256" y1="128" x2="372" y2="120" stroke="#0D9488" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="296" y1="108" x2="418" y2="120" stroke="#0D9488" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="302" y1="192" x2="418" y2="196" stroke="#0D9488" strokeWidth="1" strokeDasharray="3 3" />
        <line x1="260" y1="210" x2="372" y2="196" stroke="#0D9488" strokeWidth="1" strokeDasharray="3 3" />

        <rect x="307" y="144" width="56" height="28" rx="5" fill="#0F172A" />
        <text x="335" y="162" textAnchor="middle" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#5EEAD4">
          H 3×3
        </text>

        <text x="278" y="232" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#475569">
          P_src
        </text>
        <text x="395" y="232" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
          P_dst
        </text>

        <text x="336" y="268" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          A · h = 0 (8 DoF)
        </text>
        <text x="336" y="288" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
          h₃₃ = 1 · SVD
        </text>
        <text x="336" y="306" textAnchor="middle" fontSize="10" fill="#475569">
          Khử hoàn toàn góc nghiêng
        </text>
      </g>

      {/* 03: BIẾN ĐỔI PHỐI CẢNH */}
      <g onClick={() => onSelectBlock('s2-b3')} className="cursor-pointer">
        <rect
          x="460"
          y="16"
          width="200"
          height="308"
          rx="12"
          fill={isAct('s2-b3') ? '#F0FDFA' : '#FFFFFF'}
          stroke={isAct('s2-b3') ? '#0F766E' : '#CBD5E1'}
          strokeWidth={isAct('s2-b3') ? 2.5 : 1.2}
        />
        <text x="474" y="42" fontSize="11" fontWeight="700" fill="#0F766E" fontFamily="JetBrains Mono, monospace">
          03 · WARP PERSPECTIVE
        </text>
        <text x="474" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          Nắn phẳng → I_rect
        </text>

        {/* Small tilted -> curved arrow -> crisp flat plate */}
        <polygon points="482,112 544,96 548,144 484,160" fill="#F1F5F9" stroke="#64748B" strokeWidth="1.5" />
        <text x="515" y="126" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#475569">
          {scenario.line1}
        </text>
        <text x="515" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#475569">
          {scenario.line2}
        </text>

        <path d="M 526 168 Q 542 198 564 198" fill="none" stroke="#0F766E" strokeWidth="2" markerEnd="url(#arrow-teal)" />

        <rect x="568" y="160" width="76" height="62" rx="5" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
        <text x="606" y="153" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
          I_rect
        </text>
        <text x="606" y="186" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line1}
        </text>
        <text x="606" y="209" textAnchor="middle" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line2}
        </text>

        <text x="560" y="264" textAnchor="middle" fontSize="10.5" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          cv2.warpPerspective
        </text>
        <text x="560" y="284" textAnchor="middle" fontSize="10" fill="#475569">
          Ánh xạ ngược (u,v)ᵀ ~ H·(x,y,1)ᵀ
        </text>
        <text x="560" y="302" textAnchor="middle" fontSize="10" fill="#0F766E">
          Nội suy song tuyến tính (bilinear)
        </text>
      </g>

      {/* 04: TÁCH DÒNG THÍCH ỨNG */}
      <g onClick={() => onSelectBlock('s2-b4')} className="cursor-pointer">
        <rect
          x="684"
          y="16"
          width="210"
          height="308"
          rx="12"
          fill={isAct('s2-b4') ? '#F0FDFA' : '#FFFFFF'}
          stroke={isAct('s2-b4') ? '#0F766E' : '#CBD5E1'}
          strokeWidth={isAct('s2-b4') ? 2.5 : 1.2}
        />
        <text x="698" y="42" fontSize="11" fontWeight="700" fill="#0F766E" fontFamily="JetBrains Mono, monospace">
          04 · TÁCH DÒNG THÍCH ỨNG
        </text>
        <text x="698" y="62" fontSize="13" fontWeight="700" fill="#0F172A">
          Song song 1 &amp; 2 dòng
        </text>

        {/* Source I_rect */}
        <rect x="698" y="138" width="58" height="52" rx="4" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
        <line x1="698" y1="164" x2="756" y2="164" stroke="#0F766E" strokeWidth="1.2" strokeDasharray="3 2" />
        <text x="727" y="158" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line1}
        </text>
        <text x="727" y="180" textAnchor="middle" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line2}
        </text>

        {/* Fork branches */}
        <path d="M 756 164 L 774 164 L 774 114 L 788 114" fill="none" stroke="#0F766E" strokeWidth="1.5" />
        <path d="M 756 164 L 774 164 L 774 164 L 788 164" fill="none" stroke="#0F766E" strokeWidth="1.5" />
        <path d="M 756 164 L 774 164 L 774 214 L 788 214" fill="none" stroke="#64748B" strokeWidth="1.3" strokeDasharray="3 2" />

        {/* Line 1 */}
        <rect x="790" y="96" width="90" height="34" rx="4" fill="#E2E8F0" stroke="#0F766E" strokeWidth="1.5" />
        <text x="835" y="114" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line1}
        </text>
        <text x="835" y="126" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
          32 × 128 (h/2 trên)
        </text>

        {/* Line 2 */}
        <rect x="790" y="146" width="90" height="34" rx="4" fill="#E2E8F0" stroke="#0F766E" strokeWidth="1.5" />
        <text x="835" y="164" textAnchor="middle" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line2}
        </text>
        <text x="835" y="176" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
          32 × 128 (h/2 dưới)
        </text>

        {/* 1-line parallel hypothesis */}
        <rect x="790" y="198" width="90" height="32" rx="4" fill="#F8FAFC" stroke="#94A3B8" strokeDasharray="3 2" />
        <text x="835" y="213" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#475569">
          Nhánh 1 dòng
        </text>
        <text x="835" y="225" textAnchor="middle" fontSize="8.5" fontFamily="JetBrains Mono, monospace" fill="#64748B">
          32 × 128 (song song)
        </text>

        <text x="789" y="264" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#0F172A">
          Khắc phục lỗi cứng w/h &lt; 2.2
        </text>
        <text x="789" y="284" textAnchor="middle" fontSize="10" fill="#475569">
          Ảnh xám (Grayscale) · 32 × 128
        </text>
        <text x="789" y="302" textAnchor="middle" fontSize="10" fill="#0F766E">
          Chấm điểm P ở GĐ3 để chọn
        </text>
      </g>

      {/* 05: TENSOR OCR */}
      <g onClick={() => onSelectBlock('s2-b5')} className="cursor-pointer">
        <rect
          x="918"
          y="16"
          width="192"
          height="308"
          rx="12"
          fill={isAct('s2-b5') ? '#064E3B' : '#0F766E'}
          stroke={isAct('s2-b5') ? '#2DD4BF' : '#115E59'}
          strokeWidth={isAct('s2-b5') ? 3 : 1.5}
        />
        <text x="932" y="42" fontSize="11" fontWeight="700" fill="#99F6E4" fontFamily="JetBrains Mono, monospace">
          05 · TENSOR OCR
        </text>
        <text x="932" y="62" fontSize="13" fontWeight="700" fill="#FFFFFF">
          Sẵn sàng vào CRNN
        </text>

        {/* Isometric Batch Tensor B x 1 x 32 x 128 */}
        <IsoBox x={944} y={136} w={118} h={34} d={24} frontFill="#CCFBF1" topFill="#F0FDFA" sideFill="#5EEAD4" stroke="#134E4A" />
        <IsoBox x={944} y={178} w={118} h={34} d={24} frontFill="#99F6E4" topFill="#CCFBF1" sideFill="#2DD4BF" stroke="#134E4A" />
        <text x="1003" y="157" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          Line 1: 32×128
        </text>
        <text x="1003" y="199" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          Line 2: 32×128
        </text>

        <text x="1014" y="254" textAnchor="middle" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#FFFFFF">
          X_line ∈ ℝ^(B×1×32×128)
        </text>
        <text x="1014" y="278" textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill="#99F6E4">
          Chuẩn hóa [-1, 1]
        </text>
        <text x="1014" y="302" textAnchor="middle" fontSize="10" fill="#CCFBF1">
          Chuyển sang Giai đoạn 3 →
        </text>
      </g>
    </svg>
  );
};

/* ============================================================================
 * STAGE 3: CRNN + CTC — ISOMETRIC 5-CNN VOLUME + BiGRU + CTC MODEL DIAGRAM
 * ========================================================================== */
export const Stage3CrnnDiagram: React.FC<DiagramProps> = ({
  activeBlockId,
  onSelectBlock,
  scenario,
  isAnimating = false,
}) => {
  const isAct = (id: string) => activeBlockId === id;

  const cnnBlocks = [
    {
      id: 's3-b1',
      idx: '01',
      title: 'BLOCK 1',
      conv: '1 → 32 (3×3, p=1)',
      pool: 'Pool(2, 2)',
      shape: '(B, 32, 16, 64)',
      x: 16,
      boxW: 96,
      boxH: 40,
      boxD: 12,
      front: '#E0E7FF',
      top: '#EEF2FF',
      side: '#A5B4FC',
    },
    {
      id: 's3-b2',
      idx: '02',
      title: 'BLOCK 2',
      conv: '32 → 64 (3×3, p=1)',
      pool: 'Pool(2, 2)',
      shape: '(B, 64, 8, 32)',
      x: 236,
      boxW: 72,
      boxH: 30,
      boxD: 18,
      front: '#C7D2FE',
      top: '#E0E7FF',
      side: '#818CF8',
    },
    {
      id: 's3-b3',
      idx: '03',
      title: 'BLOCK 3',
      conv: '64 → 128 (3×3, p=1)',
      pool: 'Không Pool',
      shape: '(B, 128, 8, 32)',
      x: 456,
      boxW: 72,
      boxH: 30,
      boxD: 26,
      front: '#A5B4FC',
      top: '#C7D2FE',
      side: '#6366F1',
    },
    {
      id: 's3-b4',
      idx: '04',
      title: 'BLOCK 4',
      conv: '128 → 128 (3×3, p=1)',
      pool: 'Pool(2, 1) ↓H',
      shape: '(B, 128, 4, 32)',
      x: 676,
      boxW: 72,
      boxH: 18,
      boxD: 26,
      front: '#818CF8',
      top: '#A5B4FC',
      side: '#4F46E5',
    },
    {
      id: 's3-b5',
      idx: '05',
      title: 'BLOCK 5',
      conv: '128 → 192 (3×3, p=1)',
      pool: 'Pool(2, 1) ↓H',
      shape: '(B, 192, 2, 32)',
      x: 896,
      boxW: 72,
      boxH: 11,
      boxD: 34,
      front: '#6366F1',
      top: '#818CF8',
      side: '#4338CA',
    },
  ];

  return (
    <svg
      viewBox="0 0 1120 450"
      className="w-full h-auto select-none"
      role="img"
      aria-label="Mô hình trực quan Giai đoạn 3: 5 khối CNN trích xuất đặc trưng, Map-to-Sequence, BiGRU 2 lớp, Transcription FC 39 lớp và CTC Decode"
    >
      <defs>
        <marker id="arrow-indigo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#4338CA" />
        </marker>
        <marker id="arrow-slate3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
        </marker>
      </defs>

      {/* Row 1 Section Header */}
      <text x="16" y="22" fontSize="11.5" fontWeight="700" fill="#4338CA">
        PHẦN A · 5 KHỐI CNN TRÍCH XUẤT ĐẶC TRƯNG (Từ B×1×32×128 → Nén chiều cao H xuống 2, giữ nguyên chiều rộng W = 32)
      </text>

      {/* 5 Isometric CNN Volume Cards */}
      {cnnBlocks.map((b, idx) => {
        const active = isAct(b.id);
        return (
          <g key={b.id}>
            {idx > 0 && (
              <line
                x1={b.x - 18}
                y1="116"
                x2={b.x - 4}
                y2="116"
                stroke={active || isAct(cnnBlocks[idx - 1].id) ? '#4338CA' : '#94A3B8'}
                strokeWidth={active ? 2.4 : 1.6}
                markerEnd={active ? 'url(#arrow-indigo)' : 'url(#arrow-slate3)'}
                className={isAnimating && active ? 'animate-flow' : ''}
              />
            )}
            <g onClick={() => onSelectBlock(b.id)} className="cursor-pointer">
              <rect
                x={b.x}
                y="34"
                width="202"
                height="168"
                rx="11"
                fill={active ? '#EEF2FF' : '#FFFFFF'}
                stroke={active ? '#4338CA' : '#CBD5E1'}
                strokeWidth={active ? 2.5 : 1.2}
              />
              <text x={b.x + 14} y="56" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
                {b.idx} · {b.title}
              </text>

              {/* Scaled 3D Feature Volume Cube */}
              <IsoBox
                x={b.x + 48}
                y={108 - b.boxH / 2}
                w={b.boxW}
                h={b.boxH}
                d={b.boxD}
                frontFill={b.front}
                topFill={b.top}
                sideFill={b.side}
                stroke="#312E81"
                strokeWidth={1.1}
              />

              <text x={b.x + 14} y="152" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#334155">
                {b.conv}
              </text>
              <text x={b.x + 14} y="168" fontSize="10" fontWeight="700" fill={b.pool.includes('2, 1') ? '#4338CA' : '#475569'}>
                BN + ReLU · {b.pool}
              </text>
              <text x={b.x + 14} y="188" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
                → {b.shape}
              </text>
            </g>
          </g>
        );
      })}

      {/* Connector from Block 5 down to Map-to-Sequence */}
      <path
        d="M 997 204 L 997 222 L 138 222 L 138 242"
        fill="none"
        stroke={isAct('s3-b5') || isAct('s3-b6') ? '#4338CA' : '#94A3B8'}
        strokeWidth={isAct('s3-b5') || isAct('s3-b6') ? 2.4 : 1.6}
        markerEnd={isAct('s3-b6') ? 'url(#arrow-indigo)' : 'url(#arrow-slate3)'}
        className={isAnimating && (isAct('s3-b5') || isAct('s3-b6')) ? 'animate-flow' : ''}
      />

      {/* Row 2 Section Header */}
      <text x="16" y="237" fontSize="11.5" fontWeight="700" fill="#4338CA">
        PHẦN B · XỬ LÝ CHUỖI 32 BƯỚC &amp; GIẢI MÃ CTC (plate_ocr_line.onnx)
      </text>

      {/* Row 2 arrows */}
      {[
        { x1: 266, x2: 288, active: isAct('s3-b6') || isAct('s3-b7') },
        { x1: 544, x2: 566, active: isAct('s3-b7') || isAct('s3-b8') },
        { x1: 816, x2: 838, active: isAct('s3-b8') || isAct('s3-b9') },
      ].map((arr, idx) => (
        <line
          key={idx}
          x1={arr.x1}
          y1="342"
          x2={arr.x2}
          y2="342"
          stroke={arr.active ? '#4338CA' : '#94A3B8'}
          strokeWidth={arr.active ? 2.5 : 1.6}
          markerEnd={arr.active ? 'url(#arrow-indigo)' : 'url(#arrow-slate3)'}
          className={isAnimating && arr.active ? 'animate-flow' : ''}
        />
      ))}

      {/* 06: MAP-TO-SEQUENCE */}
      <g onClick={() => onSelectBlock('s3-b6')} className="cursor-pointer">
        <rect
          x="16"
          y="248"
          width="248"
          height="188"
          rx="11"
          fill={isAct('s3-b6') ? '#EEF2FF' : '#FFFFFF'}
          stroke={isAct('s3-b6') ? '#4338CA' : '#CBD5E1'}
          strokeWidth={isAct('s3-b6') ? 2.5 : 1.2}
        />
        <text x="30" y="272" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          06 · MAP-TO-SEQUENCE
        </text>
        <text x="30" y="290" fontSize="12.5" fontWeight="700" fill="#0F172A">
          Cắt 32 lát dọc trái → phải
        </text>

        {/* Visual vertical slices */}
        {Array.from({ length: 12 }).map((_, i) => (
          <rect
            key={i}
            x={34 + i * 16}
            y={308}
            width="10"
            height="44"
            rx="2"
            fill={i % 2 === 0 ? '#6366F1' : '#A5B4FC'}
          />
        ))}
        <text x="234" y="335" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          ×32
        </text>

        <text x="30" y="376" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#334155">
          Permute(0,3,1,2) · 192×2 = 384
        </text>
        <text x="30" y="395" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#334155">
          Linear(384 → 128) + ReLU
        </text>
        <text x="30" y="418" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          → (B, T=32, 128)
        </text>
      </g>

      {/* 07: BiGRU 2 LỚP */}
      <g onClick={() => onSelectBlock('s3-b7')} className="cursor-pointer">
        <rect
          x="290"
          y="248"
          width="252"
          height="188"
          rx="11"
          fill={isAct('s3-b7') ? '#EEF2FF' : '#FFFFFF'}
          stroke={isAct('s3-b7') ? '#4338CA' : '#CBD5E1'}
          strokeWidth={isAct('s3-b7') ? 2.5 : 1.2}
        />
        <text x="304" y="272" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          07 · BiGRU (2 LỚP)
        </text>
        <text x="304" y="290" fontSize="12.5" fontWeight="700" fill="#0F172A">
          Ngữ cảnh hai chiều (→ &amp; ←)
        </text>

        {/* Forward row */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={`fw-${i}`}>
            <rect x={312 + i * 44} y="306" width="26" height="18" rx="4" fill="#4338CA" />
            <text x={325 + i * 44} y="318" textAnchor="middle" fontSize="9" fontWeight="700" fill="#FFFFFF">
              →
            </text>
            {i < 4 && <line x1={338 + i * 44} y1="315" x2={356 + i * 44} y2="315" stroke="#4338CA" strokeWidth="1.5" />}
          </g>
        ))}

        {/* Backward row */}
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={`bw-${i}`}>
            <rect x={312 + i * 44} y="336" width="26" height="18" rx="4" fill="#0F766E" />
            <text x={325 + i * 44} y="348" textAnchor="middle" fontSize="9" fontWeight="700" fill="#FFFFFF">
              ←
            </text>
            {i < 4 && <line x1={338 + i * 44} y1="345" x2={356 + i * 44} y2="345" stroke="#0F766E" strokeWidth="1.5" />}
          </g>
        ))}

        <text x="304" y="376" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#334155">
          GRU(in=128, h=128, drop=0.2)
        </text>
        <text x="304" y="395" fontSize="10" fill="#475569">
          Ghép chiều xuôi (128) + ngược (128)
        </text>
        <text x="304" y="418" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          → (B, T=32, 256)
        </text>
      </g>

      {/* 08: TRANSCRIPTION (FC) */}
      <g onClick={() => onSelectBlock('s3-b8')} className="cursor-pointer">
        <rect
          x="568"
          y="248"
          width="246"
          height="188"
          rx="11"
          fill={isAct('s3-b8') ? '#EEF2FF' : '#FFFFFF'}
          stroke={isAct('s3-b8') ? '#4338CA' : '#CBD5E1'}
          strokeWidth={isAct('s3-b8') ? 2.5 : 1.2}
        />
        <text x="582" y="272" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          08 · TRANSCRIPTION (FC)
        </text>
        <text x="582" y="290" fontSize="12.5" fontWeight="700" fill="#0F172A">
          Chiếu ra 39 lớp ký tự
        </text>

        {/* Bipartite FC network graphic */}
        {[308, 324, 340, 356].map((y1, i) =>
          [310, 326, 342, 358].map((y2, j) => (
            <line key={`${i}-${j}`} x1="628" y1={y1} x2="736" y2={y2} stroke="#CBD5E1" strokeWidth="1" />
          ))
        )}
        {[308, 324, 340, 356].map((y, i) => (
          <circle key={`in-${i}`} cx="624" cy={y} r="5" fill="#4338CA" />
        ))}
        {[310, 326, 342, 358].map((y, i) => (
          <circle key={`out-${i}`} cx="740" cy={y} r="5" fill={i === 3 ? '#D97706' : '#0F766E'} />
        ))}
        <text x="602" y="335" textAnchor="end" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          256
        </text>
        <text x="754" y="335" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#0F766E">
          39
        </text>

        <text x="582" y="380" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#334155">
          Linear(256→39) + Permute(1,0,2)
        </text>
        <text x="582" y="397" fontSize="10" fill="#475569">
          38 ký tự (0-9, A-Z, ., -) + 1 blank
        </text>
        <text x="582" y="418" fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#4338CA">
          → (32, B, 39)
        </text>
      </g>

      {/* 09: CTC GREEDY DECODE */}
      <g onClick={() => onSelectBlock('s3-b9')} className="cursor-pointer">
        <rect
          x="840"
          y="248"
          width="264"
          height="188"
          rx="11"
          fill={isAct('s3-b9') ? '#064E3B' : '#047857'}
          stroke={isAct('s3-b9') ? '#34D399' : '#065F46'}
          strokeWidth={isAct('s3-b9') ? 3 : 1.5}
        />
        <text x="854" y="272" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#A7F3D0">
          09 · CTC GREEDY DECODE
        </text>
        <text x="854" y="290" fontSize="12.5" fontWeight="700" fill="#FFFFFF">
          Đầu ra cuối cùng
        </text>

        {/* Raw CTC strings -> Clean Plate */}
        <rect x="854" y="302" width="128" height="22" rx="4" fill="#065F46" />
        <text x="918" y="317" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#D1FAE5">
          {scenario.rawCtcLine1}
        </text>
        <rect x="854" y="330" width="128" height="22" rx="4" fill="#065F46" />
        <text x="918" y="345" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#D1FAE5">
          {scenario.rawCtcLine2}
        </text>

        <rect x="996" y="302" width="94" height="52" rx="6" fill="#FFFFFF" stroke="#10B981" strokeWidth="2" />
        <text x="1043" y="324" textAnchor="middle" fontSize="13.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line1}
        </text>
        <text x="1043" y="345" textAnchor="middle" fontSize="13.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#0F172A">
          {scenario.line2}
        </text>

        <text x="854" y="378" fontSize="10" fill="#ECFDF5">
          1. Gộp lặp → 2. Bỏ blank (ε)
        </text>
        <text x="854" y="396" fontSize="10" fill="#ECFDF5">
          3. Chọn P cao nhất &amp; Khớp mẫu VN
        </text>
        <text x="854" y="418" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace" fill="#A7F3D0">
          Train 94.5% | Val 4.1% | Test 1.4%
        </text>
      </g>
    </svg>
  );
};

/* ============================================================================
 * STAGE 4: DATASET ANTI-LEAKAGE & SPLIT MODEL DIAGRAM
 * ========================================================================== */
export const Stage4DatasetDiagram: React.FC<DiagramProps> = ({
  activeBlockId,
  onSelectBlock,
}) => {
  const isAct = (id: string) => activeBlockId === id;

  return (
    <svg
      viewBox="0 0 1120 310"
      className="w-full h-auto select-none"
      role="img"
      aria-label="Mô hình trực quan quy trình chống rò rỉ dữ liệu theo biển số và dHash nhỏ hơn hoặc bằng 25 và phân chia hai tập thực nghiệm"
    >
      <defs>
        <marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 10 5 L 0 9 z" fill="#B45309" />
        </marker>
      </defs>

      {/* Block 03: Anti-leakage filter mechanism (left) */}
      <g onClick={() => onSelectBlock('s4-b3')} className="cursor-pointer">
        <rect
          x="12"
          y="16"
          width="340"
          height="278"
          rx="12"
          fill={isAct('s4-b3') ? '#FFFBEB' : '#FFFFFF'}
          stroke={isAct('s4-b3') ? '#B45309' : '#CBD5E1'}
          strokeWidth={isAct('s4-b3') ? 2.5 : 1.2}
        />
        <text x="28" y="42" fontSize="11" fontWeight="700" fill="#B45309" fontFamily="JetBrains Mono, monospace">
          BỘ LỌC CHỐNG RÒ RỈ 2 LỚP
        </text>
        <text x="28" y="64" fontSize="14" fontWeight="700" fill="#0F172A">
          Gom nhóm biển số &amp; dHash ≤ 25
        </text>

        {/* Visual Cluster Bubbles */}
        <rect x="28" y="84" width="144" height="82" rx="10" fill="#EFF6FF" stroke="#2563EB" strokeDasharray="4 3" />
        <text x="100" y="105" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1D4ED8">
          Cụm 1 (29-A2 3523)
        </text>
        <text x="100" y="124" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#334155">
          3 khung hình · dHash=11
        </text>
        <text x="100" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1D4ED8">
          → Toàn bộ vào TRAIN
        </text>

        <rect x="188" y="84" width="148" height="82" rx="10" fill="#ECFDF5" stroke="#059669" strokeDasharray="4 3" />
        <text x="262" y="105" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
          Cụm 2 (59-S1 8888)
        </text>
        <text x="262" y="124" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#334155">
          2 khung hình · dHash=18
        </text>
        <text x="262" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="#047857">
          → Toàn bộ vào TEST
        </text>

        <rect x="28" y="182" width="308" height="94" rx="8" fill="#FEF3C7" stroke="#F59E0B" />
        <text x="182" y="206" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#92400E">
          Cam kết: 0% rò rỉ biển số giữa các tập
        </text>
        <text x="182" y="228" textAnchor="middle" fontSize="10.5" fill="#78350F">
          Không có chiếc xe hay khung hình tương đồng nào
        </text>
        <text x="182" y="246" textAnchor="middle" fontSize="10.5" fill="#78350F">
          vừa nằm ở Train vừa nằm ở Val / Test.
        </text>
        <text x="182" y="264" textAnchor="middle" fontSize="10" fontFamily="JetBrains Mono, monospace" fill="#92400E">
          Hamming(dHash₁, dHash₂) ≤ 25 bit
        </text>
      </g>

      {/* Connector arrows to 2 dataset tracks */}
      <path d="M 354 110 L 384 84" fill="none" stroke="#B45309" strokeWidth="2" markerEnd="url(#arrow-amber)" />
      <path d="M 354 196 L 384 222" fill="none" stroke="#B45309" strokeWidth="2" markerEnd="url(#arrow-amber)" />

      {/* Block 01: YOLOv8n-pose Dataset */}
      <g onClick={() => onSelectBlock('s4-b1')} className="cursor-pointer">
        <rect
          x="390"
          y="16"
          width="718"
          height="130"
          rx="12"
          fill={isAct('s4-b1') ? '#EFF6FF' : '#FFFFFF'}
          stroke={isAct('s4-b1') ? '#1D4ED8' : '#CBD5E1'}
          strokeWidth={isAct('s4-b1') ? 2.5 : 1.2}
        />
        <text x="410" y="42" fontSize="12" fontWeight="700" fill="#1D4ED8">
          01 · YOLOv8n-pose — Phát hiện biển số &amp; 4 góc (Tổng: 5.489 ảnh)
        </text>
        {/* Proportional Bar (678px total) */}
        <rect x="410" y="56" width="525" height="34" rx="5" fill="#2563EB" />
        <text x="672" y="77" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
          Train 77,5% (4.256 ảnh)
        </text>
        <rect x="939" y="56" width="96" height="34" rx="5" fill="#D97706" />
        <text x="987" y="77" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
          Val 14,5%
        </text>
        <rect x="1039" y="56" width="50" height="34" rx="5" fill="#059669" />
        <text x="1064" y="77" textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
          8%
        </text>

        <text x="410" y="114" fontSize="11" fill="#334155">
          Val: 798 ảnh · Test: 435 ảnh (266 test chung + 169 Q9) · Bổ sung 512 ảnh nền âm (không chứa biển số)
        </text>
        <text x="410" y="132" fontSize="10" fill="#64748B">
          512 ảnh nền âm giúp kéo giảm báo động giả (False Positive) trước biển quảng cáo và nền đường phức tạp.
        </text>
      </g>

      {/* Block 02: CRNN + CTC Dataset */}
      <g onClick={() => onSelectBlock('s4-b2')} className="cursor-pointer">
        <rect
          x="390"
          y="164"
          width="718"
          height="130"
          rx="12"
          fill={isAct('s4-b2') ? '#EEF2FF' : '#FFFFFF'}
          stroke={isAct('s4-b2') ? '#4338CA' : '#CBD5E1'}
          strokeWidth={isAct('s4-b2') ? 2.5 : 1.2}
        />
        <text x="410" y="190" fontSize="12" fontWeight="700" fill="#4338CA">
          02 · CRNN + CTC (tn_E) — Nhận dạng chuỗi ký tự (Tổng: 27.000 ảnh + 1.631 ảnh test phụ)
        </text>
        {/* Proportional Bar */}
        <rect x="410" y="204" width="635" height="34" rx="5" fill="#2563EB" />
        <text x="727" y="225" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF" fontFamily="JetBrains Mono, monospace">
          Train 94,5% (25.504 ảnh)
        </text>
        <rect x="1049" y="204" width="26" height="34" rx="4" fill="#D97706" />
        <rect x="1079" y="204" width="10" height="34" rx="3" fill="#059669" />

        <text x="410" y="262" fontSize="11" fill="#334155">
          Val: 1.113 ảnh (4,1%) · Test chính: 383 ảnh (1,4%) · Mở rộng +1.631 ảnh test phụ độc lập
        </text>
        <text x="410" y="280" fontSize="10" fill="#64748B">
          Quy mô lớn 27.000 ảnh cho phép dồn 94,5% cho Train mà vẫn giữ tổng cộng 2.014 ảnh kiểm thử độc lập (383 + 1.631).
        </text>
      </g>
    </svg>
  );
};
