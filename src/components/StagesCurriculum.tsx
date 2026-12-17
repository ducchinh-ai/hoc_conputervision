import React, { useState, useEffect } from 'react';
import { Check, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { STAGES_CURRICULUM, type StageId } from '../data/curriculum';
import {
  SAMPLE_SCENARIOS,
  Stage1YoloDiagram,
  Stage2HomographyDiagram,
  Stage3CrnnDiagram,
  Stage4DatasetDiagram,
} from './models/VisualModelDiagrams';

interface StagesCurriculumProps {
  activeStageId: StageId;
  onSelectStage: (stageId: StageId) => void;
  completedStages: StageId[];
  onToggleStageComplete: (stageId: StageId) => void;
  onOpenLabForStage: (stageId: StageId) => void;
}

export const StagesCurriculum: React.FC<StagesCurriculumProps> = ({
  activeStageId,
  onSelectStage,
  completedStages,
  onToggleStageComplete,
  onOpenLabForStage,
}) => {
  const stage = STAGES_CURRICULUM.find((s) => s.id === activeStageId) ?? STAGES_CURRICULUM[0];
  const [selectedBlockId, setSelectedBlockId] = useState(stage.blocks[0].id);
  const [openQaIndex, setOpenQaIndex] = useState<number | null>(0);

  useEffect(() => {
    setSelectedBlockId(stage.blocks[0].id);
    setOpenQaIndex(0);
  }, [stage.id, stage.blocks]);

  const activeBlock = stage.blocks.find((b) => b.id === selectedBlockId) ?? stage.blocks[0];
  const isCompleted = completedStages.includes(stage.id);

  return (
    <div className="space-y-8">
      {/* Stage Switcher Bar (Interactive Segmented Tabs) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Chọn giai đoạn kiến trúc"
          className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl"
        >
          {STAGES_CURRICULUM.map((item) => {
            const active = item.id === stage.id;
            const done = completedStages.includes(item.id);
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSelectStage(item.id)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                <span>{item.shortName}</span>
                {done && <Check className="w-3.5 h-3.5 text-emerald-600" aria-label="Đã hoàn thành" />}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenLabForStage(stage.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-blue-700 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mở Lab tương ứng
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleStageComplete(stage.id)}
            className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isCompleted
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <Check className="w-4 h-4" />
            {isCompleted ? 'Đã đánh dấu nắm vững' : 'Đánh dấu đã nắm vững'}
          </button>
        </div>
      </div>

      {/* Stage Header & Core Takeaways */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className={`font-semibold ${stage.accentTextClass}`}>{stage.slideLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono">{stage.modelArtifact}</span>
        </div>
        <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-slate-950">{stage.title}</h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-4xl leading-relaxed">
          {stage.subtitle}. {stage.summary}
        </p>

        <div className="mt-6 pt-6 border-t border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">
            4 điểm cốt lõi phải nhớ vững ở phần này
          </h2>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-sm text-slate-700 leading-relaxed">
            {stage.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-semibold text-slate-400 mt-1 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Visual Stage Model synced with Selected Block */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
          <h2 className="text-sm font-bold text-slate-950">
            Sơ đồ mô hình trực quan {stage.shortName} — Bấm trực tiếp vào từng khối để xem phân tích bên dưới
          </h2>
          <span className="text-xs font-mono text-slate-500 hidden sm:inline">
            Đang chọn: Khối {activeBlock.index}
          </span>
        </div>
        <div className="p-4 sm:p-5 bg-slate-50/80 overflow-x-auto">
          <div className="min-w-[820px]">
            {stage.id === 'stage1' && (
              <Stage1YoloDiagram
                activeBlockId={activeBlock.id}
                onSelectBlock={setSelectedBlockId}
                scenario={SAMPLE_SCENARIOS[0]}
              />
            )}
            {stage.id === 'stage2' && (
              <Stage2HomographyDiagram
                activeBlockId={activeBlock.id}
                onSelectBlock={setSelectedBlockId}
                scenario={SAMPLE_SCENARIOS[0]}
              />
            )}
            {stage.id === 'stage3' && (
              <Stage3CrnnDiagram
                activeBlockId={activeBlock.id}
                onSelectBlock={setSelectedBlockId}
                scenario={SAMPLE_SCENARIOS[0]}
              />
            )}
            {stage.id === 'stage4' && (
              <Stage4DatasetDiagram
                activeBlockId={activeBlock.id}
                onSelectBlock={setSelectedBlockId}
                scenario={SAMPLE_SCENARIOS[0]}
              />
            )}
          </div>
        </div>
      </section>

      {/* Two-Zone Architecture Explorer (Left Block Map + Right Deep Concept Deck) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Column: Interactive Pipeline Blocks */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-sm font-bold text-slate-950">
              Chọn từng khối để phân tích ({stage.blocks.length} khối)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Bấm vào từng bước theo đúng thứ tự xử lý trong slide gốc
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {stage.blocks.map((block) => {
              const selected = block.id === activeBlock.id;
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`w-full text-left px-5 py-4 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    selected ? 'bg-slate-900 text-white' : 'bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          selected ? 'text-blue-300' : 'text-slate-400'
                        }`}
                      >
                        {block.index}
                      </span>
                      <span className="font-semibold truncate">{block.shortTitle}</span>
                    </div>
                    <p
                      className={`mt-1 text-xs font-mono truncate ${
                        selected ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      → {block.tensorOut}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Deep-Dive Concept Deck */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <p className={`text-xs font-semibold ${stage.accentTextClass}`}>
                Khối {activeBlock.index} · {stage.shortName}
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-bold text-slate-950">
                {activeBlock.title}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={stage.blocks.findIndex((b) => b.id === activeBlock.id) === 0}
                onClick={() => {
                  const idx = stage.blocks.findIndex((b) => b.id === activeBlock.id);
                  if (idx > 0) setSelectedBlockId(stage.blocks[idx - 1].id);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                ← Khối trước
              </button>
              <button
                type="button"
                disabled={
                  stage.blocks.findIndex((b) => b.id === activeBlock.id) ===
                  stage.blocks.length - 1
                }
                onClick={() => {
                  const idx = stage.blocks.findIndex((b) => b.id === activeBlock.id);
                  if (idx < stage.blocks.length - 1) setSelectedBlockId(stage.blocks[idx + 1].id);
                }}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
              >
                Khối tiếp →
              </button>
            </div>
          </div>

          {/* Input / Output Tensor Transformation Table */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-200">
            <div>
              <p className="text-xs font-medium text-slate-500">Đầu vào (Input)</p>
              <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-slate-900 break-words">
                {activeBlock.tensorIn}
              </p>
            </div>
            <div className="sm:border-l sm:border-slate-200 sm:pl-4">
              <p className="text-xs font-medium text-slate-500">Đầu ra (Output)</p>
              <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-blue-800 break-words">
                {activeBlock.tensorOut}
              </p>
            </div>
          </div>

          {/* Exact Math Formula */}
          <div>
            <h3 className="text-xs font-semibold text-slate-500">Công thức & Biến đổi toán học</h3>
            <div className="mt-2 px-4 py-3 bg-slate-900 text-slate-100 rounded-lg font-mono text-xs sm:text-sm overflow-x-auto">
              {activeBlock.formula}
            </div>
          </div>

          {/* Exact Specs from Slide */}
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Thông số kỹ thuật chính xác từ slide</h3>
            <ul className="mt-2.5 space-y-2 text-sm text-slate-700">
              {activeBlock.specs.map((spec, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="text-slate-400 select-none">•</span>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Deep Explanation + Rationale + Common Pitfall separated by hairlines */}
          <div className="space-y-5 pt-4 border-t border-slate-200">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Bản chất cơ chế hoạt động</h3>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                {activeBlock.explanation}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900">Tại sao thiết kế như vậy?</h3>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                {activeBlock.whyItMatters}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-sm font-semibold text-amber-800">Lưu ý tránh nhầm lẫn khi thi & triển khai</h3>
              <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                {activeBlock.commonPitfall}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Complete Tensor Dimension Summary Table for Stage 3 (or Stage Spec Matrix) */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-950">
            Bảng tổng hợp nhanh toàn bộ khối trong {stage.shortName}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 whitespace-nowrap">Khối</th>
                <th className="py-3 px-4">Tên thành phần</th>
                <th className="py-3 px-4">Đầu vào</th>
                <th className="py-3 px-4">Đầu ra</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stage.blocks.map((block) => (
                <tr
                  key={block.id}
                  onClick={() => setSelectedBlockId(block.id)}
                  className={`cursor-pointer transition-colors ${
                    block.id === activeBlock.id ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-500 tabular-nums">
                    {block.index}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">{block.title}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600">{block.tensorIn}</td>
                  <td className="py-3 px-4 font-mono text-xs font-medium text-slate-900">{block.tensorOut}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Oral Defense Q&A for this Stage */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-bold text-slate-950">
            Câu hỏi hay gặp khi vấn đáp phần {stage.shortName}
          </h2>
        </div>
        <div className="divide-y divide-slate-200">
          {stage.defenseQAs.map((qa, idx) => {
            const isOpen = openQaIndex === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  onClick={() => setOpenQaIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-semibold text-slate-900">{qa.question}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-slate-700 leading-relaxed">
                    {qa.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
