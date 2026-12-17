import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Check } from 'lucide-react';
import { FLASHCARDS } from '../data/studyData';
import type { StageId } from '../data/curriculum';

export type FlashcardStatus = 'unseen' | 'review' | 'mastered';

interface FlashcardsViewProps {
  statuses: Record<string, FlashcardStatus>;
  onUpdateStatus: (cardId: string, status: FlashcardStatus) => void;
  onResetAll: () => void;
}

const FILTERS: { id: 'all' | StageId | 'need-review'; label: string }[] = [
  { id: 'all', label: 'Tất cả (24)' },
  { id: 'stage1', label: 'GĐ1 · YOLO' },
  { id: 'stage2', label: 'GĐ2 · Homography' },
  { id: 'stage3', label: 'GĐ3 · CRNN + CTC' },
  { id: 'stage4', label: 'GĐ4 · Dữ liệu' },
  { id: 'need-review', label: 'Chưa thuộc' },
];

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  statuses,
  onUpdateStatus,
  onResetAll,
}) => {
  const [filter, setFilter] = useState<'all' | StageId | 'need-review'>('all');
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const deck = useMemo(() => {
    if (filter === 'all') return FLASHCARDS;
    if (filter === 'need-review') {
      return FLASHCARDS.filter((c) => statuses[c.id] !== 'mastered');
    }
    return FLASHCARDS.filter((c) => c.stageId === filter);
  }, [filter, statuses]);

  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const currentCard = deck[safeIndex];

  useEffect(() => {
    setIndex(0);
    setIsFlipped(false);
  }, [filter]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        setIsFlipped(false);
        setIndex((prev) => (deck.length > 0 ? (prev + 1) % deck.length : 0));
      } else if (e.code === 'ArrowLeft') {
        setIsFlipped(false);
        setIndex((prev) => (deck.length > 0 ? (prev - 1 + deck.length) % deck.length : 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deck.length]);

  const masteredCount = FLASHCARDS.filter((c) => statuses[c.id] === 'mastered').length;
  const reviewCount = FLASHCARDS.filter((c) => statuses[c.id] === 'review').length;

  const goNext = () => {
    setIsFlipped(false);
    setIndex((prev) => (deck.length > 0 ? (prev + 1) % deck.length : 0));
  };

  const goPrev = () => {
    setIsFlipped(false);
    setIndex((prev) => (deck.length > 0 ? (prev - 1 + deck.length) % deck.length : 0));
  };

  const handleRate = (newStatus: FlashcardStatus) => {
    if (!currentCard) return;
    onUpdateStatus(currentCard.id, newStatus);
    if (deck.length > 1) {
      setIsFlipped(false);
      setIndex((prev) => (prev + 1) % deck.length);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Mastery Stats */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Active Recall · Ghi nhớ chủ động thông số, kích thước Tensor và nguyên lý toán học
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-950">
            Bộ 24 thẻ ghi nhớ kiến trúc ALPR
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600 tabular-nums">
          <span>
            Đã thuộc: <strong className="text-emerald-700">{masteredCount} / {FLASHCARDS.length}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Cần ôn lại: <strong className="text-amber-700">{reviewCount}</strong>
          </span>
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-900 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Đặt lại tiến độ
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === f.id
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Main Flashcard Stage */}
      {deck.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-950">
            Bạn đã đánh dấu thuộc toàn bộ 24 thẻ ghi nhớ!
          </h2>
          <p className="text-sm text-slate-600">
            Chuyển sang bộ lọc &ldquo;Tất cả (24)&rdquo; để ôn tập lại hoặc sang mục Kiểm tra để đánh giá tổng hợp.
          </p>
          <button
            type="button"
            onClick={() => setFilter('all')}
            className="px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            Xem lại tất cả 24 thẻ
          </button>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>
              Thẻ {safeIndex + 1} / {deck.length} · {currentCard.stageName}
            </span>
            <span>
              Trạng thái:{' '}
              <strong
                className={
                  statuses[currentCard.id] === 'mastered'
                    ? 'text-emerald-700'
                    : statuses[currentCard.id] === 'review'
                      ? 'text-amber-700'
                      : 'text-slate-600'
                }
              >
                {statuses[currentCard.id] === 'mastered'
                  ? 'Đã thuộc'
                  : statuses[currentCard.id] === 'review'
                    ? 'Đang ôn'
                    : 'Chưa đánh giá'}
              </strong>
            </span>
          </div>

          {/* Interactive Card Surface */}
          <button
            type="button"
            onClick={() => setIsFlipped((f) => !f)}
            className={`w-full min-h-[290px] text-left rounded-xl border p-8 sm:p-10 transition-colors cursor-pointer flex flex-col justify-between gap-6 ${
              isFlipped
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-950 border-slate-200 hover:border-slate-400'
            }`}
          >
            <div className="flex items-center justify-between text-xs">
              <span className={isFlipped ? 'text-blue-300 font-semibold' : 'text-blue-700 font-semibold'}>
                {isFlipped ? 'Đáp án & Giải thích' : 'Câu hỏi gợi nhớ'}
              </span>
              <span className={isFlipped ? 'text-slate-400' : 'text-slate-400'}>
                Bấm thẻ hoặc nhấn phím Space để lật
              </span>
            </div>

            {!isFlipped ? (
              <div className="my-auto py-4">
                <p className="text-xl sm:text-2xl font-bold leading-snug text-slate-950">
                  {currentCard.front}
                </p>
              </div>
            ) : (
              <div className="my-auto space-y-4">
                <p className="font-mono text-base sm:text-lg font-semibold text-white leading-relaxed">
                  {currentCard.back}
                </p>
                <p className="text-sm text-slate-300 leading-relaxed pt-3 border-t border-slate-700">
                  {currentCard.detail}
                </p>
              </div>
            )}

            <div className="text-xs text-slate-400">
              {isFlipped ? 'Tự đánh giá mức độ nhớ của bạn bên dưới' : 'Tự nhẩm đáp án trước khi lật thẻ'}
            </div>
          </button>

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <ChevronLeft className="w-4 h-4" />
                Thẻ trước
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                Thẻ tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleRate('review')}
                className="px-4 py-2 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 cursor-pointer whitespace-nowrap"
              >
                Cần ôn thêm
              </button>
              <button
                type="button"
                onClick={() => handleRate('mastered')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 cursor-pointer whitespace-nowrap"
              >
                <Check className="w-4 h-4" />
                Đã thuộc chắc
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
