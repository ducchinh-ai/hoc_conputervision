import React from 'react';
import type { StageId } from '../data/curriculum';
import { YoloPoseLab } from './labs/YoloPoseLab';
import { HomographyLab } from './labs/HomographyLab';
import { CrnnCtcLab } from './labs/CrnnCtcLab';
import { DatasetLeakageLab } from './labs/DatasetLeakageLab';

interface InteractiveLabsProps {
  activeLabId: StageId;
  onSelectLab: (labId: StageId) => void;
}

const LAB_TABS: { id: StageId; label: string; subtitle: string }[] = [
  { id: 'stage1', label: 'Lab 01 · YOLOv8n-pose', subtitle: 'Letterbox & NMS' },
  { id: 'stage2', label: 'Lab 02 · Homography', subtitle: 'Nới lề 6% & Tách dòng' },
  { id: 'stage3', label: 'Lab 03 · CRNN + CTC', subtitle: 'Giải mã CTC 32 bước' },
  { id: 'stage4', label: 'Lab 04 · Chống rò rỉ', subtitle: 'dHash ≤ 25 & Chia tập' },
];

export const InteractiveLabs: React.FC<InteractiveLabsProps> = ({
  activeLabId,
  onSelectLab,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Thực hành tương tác · 4 phòng mô phỏng toán học ứng với 4 slide
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-950">
            Phòng thí nghiệm mô phỏng kiến trúc ALPR
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Chọn phòng mô phỏng"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl"
        >
          {LAB_TABS.map((tab) => {
            const active = tab.id === activeLabId;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectLab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeLabId === 'stage1' && <YoloPoseLab />}
      {activeLabId === 'stage2' && <HomographyLab />}
      {activeLabId === 'stage3' && <CrnnCtcLab />}
      {activeLabId === 'stage4' && <DatasetLeakageLab />}
    </div>
  );
};
