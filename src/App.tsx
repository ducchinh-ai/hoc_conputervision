import { useState, useEffect } from 'react';
import { TopBar, type AppSection } from './components/TopBar';
import { FoundationsView } from './components/FoundationsView';
import { VisualModelStudio } from './components/VisualModelStudio';
import { StagesCurriculum } from './components/StagesCurriculum';
import { InteractiveLabs } from './components/InteractiveLabs';
import { PracticeHubView, type PracticeTab } from './components/PracticeHubView';
import type { FlashcardStatus } from './components/FlashcardsView';
import { PdfReferenceModal } from './components/PdfReferenceModal';
import type { StageId } from './data/curriculum';
import { FLASHCARDS, QUIZ_QUESTIONS } from './data/studyData';

interface StudyProgress {
  completedStages: StageId[];
  flashcardStatuses: Record<string, FlashcardStatus>;
  bestQuizScore: number | null;
}

const STORAGE_KEY = 'alpr_vn_study_progress_v1';

function loadProgress(): StudyProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { completedStages: [], flashcardStatuses: {}, bestQuizScore: null };
    }
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      completedStages: Array.isArray(parsed.completedStages) ? parsed.completedStages : [],
      flashcardStatuses: parsed.flashcardStatuses ?? {},
      bestQuizScore: typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : null,
    };
  } catch {
    return { completedStages: [], flashcardStatuses: {}, bestQuizScore: null };
  }
}

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('foundations');
  const [activeStageId, setActiveStageId] = useState<StageId>('stage1');
  const [activeLabId, setActiveLabId] = useState<StageId>('stage1');
  const [practiceTab, setPracticeTab] = useState<PracticeTab>('flashcards');
  const [isPdfOpen, setIsPdfOpen] = useState(false);
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [progress]);

  const handleSelectSection = (section: AppSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToStage = (stageId: StageId) => {
    setActiveStageId(stageId);
    setActiveSection('stages');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToLab = (stageId: StageId) => {
    setActiveLabId(stageId);
    setActiveSection('labs');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenQuiz = () => {
    setPracticeTab('quiz');
    setActiveSection('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleStageComplete = (stageId: StageId) => {
    setProgress((prev) => {
      const exists = prev.completedStages.includes(stageId);
      const next = exists
        ? prev.completedStages.filter((id) => id !== stageId)
        : [...prev.completedStages, stageId];
      return { ...prev, completedStages: next };
    });
  };

  const handleUpdateFlashcardStatus = (cardId: string, status: FlashcardStatus) => {
    setProgress((prev) => ({
      ...prev,
      flashcardStatuses: { ...prev.flashcardStatuses, [cardId]: status },
    }));
  };

  const handleResetFlashcards = () => {
    setProgress((prev) => ({ ...prev, flashcardStatuses: {} }));
  };

  const handleSaveQuizScore = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      bestQuizScore: prev.bestQuizScore === null ? score : Math.max(prev.bestQuizScore, score),
    }));
  };

  const masteredFlashcardsCount = FLASHCARDS.filter(
    (c) => progress.flashcardStatuses[c.id] === 'mastered'
  ).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <TopBar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        onOpenPdf={() => setIsPdfOpen(true)}
      />

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {activeSection === 'foundations' && (
          <FoundationsView
            onStartVisualModel={() => handleSelectSection('model')}
            onJumpToStage={handleJumpToStage}
          />
        )}

        {activeSection === 'model' && (
          <VisualModelStudio
            completedStages={progress.completedStages}
            masteredFlashcardsCount={masteredFlashcardsCount}
            totalFlashcardsCount={FLASHCARDS.length}
            bestQuizScore={progress.bestQuizScore}
            totalQuizQuestions={QUIZ_QUESTIONS.length}
            onJumpToStage={handleJumpToStage}
            onJumpToLab={handleJumpToLab}
            onNavigate={handleSelectSection}
          />
        )}

        {activeSection === 'stages' && (
          <StagesCurriculum
            activeStageId={activeStageId}
            onSelectStage={setActiveStageId}
            completedStages={progress.completedStages}
            onToggleStageComplete={handleToggleStageComplete}
            onOpenLabForStage={handleJumpToLab}
          />
        )}

        {activeSection === 'labs' && (
          <InteractiveLabs activeLabId={activeLabId} onSelectLab={setActiveLabId} />
        )}

        {activeSection === 'practice' && (
          <PracticeHubView
            initialTab={practiceTab}
            flashcardStatuses={progress.flashcardStatuses}
            onUpdateFlashcardStatus={handleUpdateFlashcardStatus}
            onResetFlashcards={handleResetFlashcards}
            bestQuizScore={progress.bestQuizScore}
            onSaveQuizScore={handleSaveQuizScore}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            Giáo trình tương tác Kiến trúc Nhận dạng Biển số Xe máy Việt Nam (từ nền tảng CV đến 4 slide)
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleSelectSection('foundations')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Nền tảng từ số 0
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setIsPdfOpen(true)}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Mở tài liệu PDF gốc
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleOpenQuiz}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Kiểm tra 16 câu hỏi
            </button>
          </div>
        </div>
      </footer>

      <PdfReferenceModal isOpen={isPdfOpen} onClose={() => setIsPdfOpen(false)} />
    </div>
  );
}
