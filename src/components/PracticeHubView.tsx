import React, { useState, useEffect } from 'react';
import { FlashcardsView, type FlashcardStatus } from './FlashcardsView';
import { QuizAndDefenseView } from './QuizAndDefenseView';

export type PracticeTab = 'flashcards' | 'quiz';

interface PracticeHubViewProps {
  initialTab?: PracticeTab;
  flashcardStatuses: Record<string, FlashcardStatus>;
  onUpdateFlashcardStatus: (cardId: string, status: FlashcardStatus) => void;
  onResetFlashcards: () => void;
  bestQuizScore: number | null;
  onSaveQuizScore: (score: number) => void;
}

export const PracticeHubView: React.FC<PracticeHubViewProps> = ({
  initialTab = 'flashcards',
  flashcardStatuses,
  onUpdateFlashcardStatus,
  onResetFlashcards,
  bestQuizScore,
  onSaveQuizScore,
}) => {
  const [activeTab, setActiveTab] = useState<PracticeTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Củng cố kiến thức · Ghi nhớ chủ động, Trắc nghiệm 16 câu &amp; Luyện vấn đáp
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Chọn hình thức ôn tập và kiểm tra"
          className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl"
        >
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'flashcards'}
            onClick={() => setActiveTab('flashcards')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'flashcards'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Thẻ ghi nhớ (24)
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={activeTab === 'quiz'}
            onClick={() => setActiveTab('quiz')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'quiz'
                ? 'bg-white text-slate-950 shadow-sm'
                : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Trắc nghiệm &amp; Vấn đáp
          </button>
        </div>
      </div>

      {activeTab === 'flashcards' ? (
        <FlashcardsView
          statuses={flashcardStatuses}
          onUpdateStatus={onUpdateFlashcardStatus}
          onResetAll={onResetFlashcards}
        />
      ) : (
        <QuizAndDefenseView
          bestQuizScore={bestQuizScore}
          onSaveQuizScore={onSaveQuizScore}
        />
      )}
    </div>
  );
};
