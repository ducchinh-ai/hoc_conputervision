import React, { useState, useMemo } from 'react';
import { Check, X, RotateCcw, Eye, EyeOff } from 'lucide-react';
import { QUIZ_QUESTIONS, DEFENSE_PROMPTS } from '../data/studyData';
import type { StageId } from '../data/curriculum';

interface QuizAndDefenseViewProps {
  bestQuizScore: number | null;
  onSaveQuizScore: (score: number) => void;
}

const STAGE_NAMES: Record<StageId, string> = {
  stage1: 'Giai đoạn 1 · YOLOv8n-pose',
  stage2: 'Giai đoạn 2 · Homography & Tách dòng',
  stage3: 'Giai đoạn 3 · CRNN + CTC',
  stage4: 'Dữ liệu thực nghiệm & dHash',
};

export const QuizAndDefenseView: React.FC<QuizAndDefenseViewProps> = ({
  bestQuizScore,
  onSaveQuizScore,
}) => {
  const [mode, setMode] = useState<'quiz' | 'defense'>('quiz');

  // Quiz state
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [onlyMissedMode, setOnlyMissedMode] = useState(false);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  // Defense state
  const [selectedDefenseId, setSelectedDefenseId] = useState(DEFENSE_PROMPTS[0].id);
  const [checkedPoints, setCheckedPoints] = useState<Record<string, boolean>>({});
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const activeQuestions = useMemo(() => {
    if (!onlyMissedMode) return QUIZ_QUESTIONS;
    const missed = QUIZ_QUESTIONS.filter(
      (q) => answers[q.id] !== undefined && answers[q.id] !== q.correctIndex
    );
    return missed.length > 0 ? missed : QUIZ_QUESTIONS;
  }, [onlyMissedMode, answers]);

  const currentQuestion = activeQuestions[Math.min(activeQuestionIdx, activeQuestions.length - 1)];
  const selectedChoice = currentQuestion ? answers[currentQuestion.id] : undefined;
  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    if (answers[questionId] !== undefined) return;
    const updated = { ...answers, [questionId]: optionIdx };
    setAnswers(updated);
    if (Object.keys(updated).length === QUIZ_QUESTIONS.length) {
      const finalScore = QUIZ_QUESTIONS.filter((q) => updated[q.id] === q.correctIndex).length;
      onSaveQuizScore(finalScore);
    }
  };

  const handleRestartQuiz = (missedOnly = false) => {
    if (missedOnly) {
      const missedIds = new Set(
        QUIZ_QUESTIONS.filter((q) => answers[q.id] !== q.correctIndex).map((q) => q.id)
      );
      const nextAnswers = { ...answers };
      missedIds.forEach((id) => delete nextAnswers[id]);
      setAnswers(nextAnswers);
      setOnlyMissedMode(true);
    } else {
      setAnswers({});
      setOnlyMissedMode(false);
    }
    setActiveQuestionIdx(0);
    setShowSummary(false);
  };

  const stageBreakdown = useMemo(() => {
    return (['stage1', 'stage2', 'stage3', 'stage4'] as StageId[]).map((sid) => {
      const qs = QUIZ_QUESTIONS.filter((q) => q.stageId === sid);
      const correct = qs.filter((q) => answers[q.id] === q.correctIndex).length;
      return { stageId: sid, label: STAGE_NAMES[sid], total: qs.length, correct };
    });
  }, [answers]);

  const activeDefense =
    DEFENSE_PROMPTS.find((d) => d.id === selectedDefenseId) ?? DEFENSE_PROMPTS[0];

  return (
    <div className="space-y-8">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Đánh giá năng lực · Trắc nghiệm 16 câu phân tầng & Luyện trả lời hội đồng vấn đáp
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-950">
            Kiểm tra tổng hợp & Chuẩn bị bảo vệ
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Chọn chế độ kiểm tra"
          className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit"
        >
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'quiz'}
            onClick={() => setMode('quiz')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'quiz' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Trắc nghiệm (16 câu)
          </button>
          <button
            role="tab"
            type="button"
            aria-selected={mode === 'defense'}
            onClick={() => setMode('defense')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'defense' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-slate-950'
            }`}
          >
            Luyện vấn đáp (8 câu)
          </button>
        </div>
      </div>

      {/* MODE 1: DIAGNOSTIC QUIZ */}
      {mode === 'quiz' && (
        <div className="space-y-6">
          {/* Progress header strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm tabular-nums">
            <div className="flex flex-wrap items-center gap-4 text-slate-600">
              <span>
                Đã trả lời: <strong className="text-slate-950">{answeredCount} / {QUIZ_QUESTIONS.length}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Đúng hiện tại: <strong className="text-emerald-700">{correctCount}</strong>
              </span>
              {bestQuizScore !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Kỷ lục cá nhân: <strong className="text-blue-700">{bestQuizScore} / {QUIZ_QUESTIONS.length}</strong>
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSummary((s) => !s)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                {showSummary ? 'Quay lại câu hỏi' : 'Xem bảng điểm theo giai đoạn'}
              </button>
              <button
                type="button"
                onClick={() => handleRestartQuiz(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Làm lại từ đầu
              </button>
            </div>
          </div>

          {showSummary ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs font-semibold text-blue-700">Báo cáo phân tích theo từng slide</p>
                  <h2 className="text-2xl font-bold text-slate-950 mt-1 tabular-nums">
                    Tổng điểm: {correctCount} / {QUIZ_QUESTIONS.length} ({Math.round((correctCount / QUIZ_QUESTIONS.length) * 100)}%)
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  {correctCount < QUIZ_QUESTIONS.length && answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={() => handleRestartQuiz(true)}
                      className="px-4 py-2 text-xs font-medium text-white bg-amber-700 rounded-lg hover:bg-amber-800 cursor-pointer whitespace-nowrap"
                    >
                      Ôn lại các câu sai
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleRestartQuiz(false)}
                    className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                  >
                    Thi lại toàn bộ
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stageBreakdown.map((item) => {
                  const pct = Math.round((item.correct / item.total) * 100);
                  return (
                    <div key={item.stageId} className="p-4 rounded-lg border border-slate-200 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900">{item.label}</span>
                        <span className="font-mono font-bold text-slate-800 tabular-nums">
                          {item.correct} / {item.total} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${
                            pct >= 75 ? 'bg-emerald-600' : pct >= 50 ? 'bg-amber-600' : 'bg-red-600'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Question Navigator */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <p className="text-xs font-semibold text-slate-700">
                  Danh sách câu hỏi ({activeQuestions.length} câu)
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {activeQuestions.map((q, idx) => {
                    const ans = answers[q.id];
                    const isCurrent = idx === activeQuestionIdx;
                    let style = 'bg-white text-slate-700 border-slate-200 hover:border-slate-400';
                    if (ans !== undefined) {
                      style =
                        ans === q.correctIndex
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-semibold'
                          : 'bg-red-50 text-red-800 border-red-300 font-semibold';
                    }
                    if (isCurrent) {
                      style = 'bg-slate-900 text-white border-slate-900 font-semibold';
                    }
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setActiveQuestionIdx(idx)}
                        className={`h-10 rounded-lg border text-xs font-mono tabular-nums transition-colors cursor-pointer ${style}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Màu xanh lá: Trả lời đúng · Màu đỏ: Trả lời sai · Nhấn trực tiếp số thứ tự để chuyển nhanh.
                </p>
              </div>

              {/* Right Active Question Card */}
              {currentQuestion && (
                <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-semibold text-blue-700">
                      Câu {activeQuestionIdx + 1} / {activeQuestions.length} · {currentQuestion.stageName}
                    </span>
                    <span>Mức độ: {currentQuestion.difficulty}</span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-bold text-slate-950 leading-snug">
                    {currentQuestion.question}
                  </h2>

                  <div className="space-y-3">
                    {currentQuestion.options.map((opt, idx) => {
                      const isAnswered = selectedChoice !== undefined;
                      const isChosen = selectedChoice === idx;
                      const isCorrect = idx === currentQuestion.correctIndex;

                      let btnStyle = 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50 hover:border-slate-400';
                      if (isAnswered) {
                        if (isCorrect) {
                          btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 font-medium';
                        } else if (isChosen) {
                          btnStyle = 'bg-red-50 border-red-400 text-red-950';
                        } else {
                          btnStyle = 'bg-white border-slate-200 text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleSelectOption(currentQuestion.id, idx)}
                          className={`w-full text-left p-4 rounded-xl border text-sm transition-colors flex items-start justify-between gap-3 ${btnStyle} ${
                            isAnswered ? 'cursor-default' : 'cursor-pointer'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="font-mono text-xs font-semibold mt-0.5 shrink-0">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <span className="leading-relaxed">{opt}</span>
                          </div>
                          {isAnswered && isCorrect && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                              <Check className="w-4 h-4" />
                              Đúng
                            </span>
                          )}
                          {isAnswered && isChosen && !isCorrect && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 shrink-0">
                              <X className="w-4 h-4" />
                              Sai
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Immediate Explanation */}
                  {selectedChoice !== undefined && (
                    <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                      <p
                        className={`text-xs font-bold ${
                          selectedChoice === currentQuestion.correctIndex
                            ? 'text-emerald-700'
                            : 'text-red-700'
                        }`}
                      >
                        {selectedChoice === currentQuestion.correctIndex
                          ? 'Chính xác! Giải thích chi tiết:'
                          : 'Chưa đúng — Xem giải thích để nắm chắc:'}
                      </p>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {currentQuestion.explanation}
                      </p>
                    </div>
                  )}

                  {/* Prev / Next */}
                  <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={activeQuestionIdx === 0}
                      onClick={() => setActiveQuestionIdx((i) => Math.max(0, i - 1))}
                      className="px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      ← Câu trước
                    </button>
                    {activeQuestionIdx < activeQuestions.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => setActiveQuestionIdx((i) => i + 1)}
                        className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
                      >
                        Câu tiếp theo →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowSummary(true)}
                        className="px-4 py-2 text-xs font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 cursor-pointer"
                      >
                        Xem kết quả tổng hợp
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* MODE 2: ORAL DEFENSE TRAINER */}
      {mode === 'defense' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Question List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200">
              <h2 className="text-sm font-bold text-slate-950">8 câu hỏi trọng tâm từ hội đồng</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tự trình bày thành lời trước rồi đối chiếu checklist ý chính
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {DEFENSE_PROMPTS.map((item, idx) => {
                const selected = item.id === activeDefense.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedDefenseId(item.id)}
                    className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                      selected ? 'bg-slate-900 text-white' : 'bg-white text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <p
                      className={`text-xs font-semibold ${
                        selected ? 'text-blue-300' : 'text-slate-400'
                      }`}
                    >
                      Câu {idx + 1} · {item.stageName}
                    </p>
                    <p className="mt-1 text-xs sm:text-sm font-medium line-clamp-2">{item.question}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Oral Defense Card */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-semibold text-blue-700">{activeDefense.stageName}</p>
              <h2 className="mt-1.5 text-xl font-bold text-slate-950 leading-snug">
                {activeDefense.question}
              </h2>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">
                Checklist các ý bắt buộc cần nêu đủ khi trả lời (tự tích khi bạn nói được)
              </h3>
              <div className="space-y-2.5">
                {activeDefense.keyPoints.map((pt, idx) => {
                  const key = `${activeDefense.id}-${idx}`;
                  const checked = !!checkedPoints[key];
                  return (
                    <label
                      key={key}
                      className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                        checked
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/70'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setCheckedPoints((prev) => ({ ...prev, [key]: !prev[key] }))
                        }
                        className="mt-1 w-4 h-4 accent-emerald-700 cursor-pointer shrink-0"
                      />
                      <span className="text-sm leading-relaxed">{pt}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <button
                type="button"
                onClick={() =>
                  setRevealedAnswers((prev) => ({
                    ...prev,
                    [activeDefense.id]: !prev[activeDefense.id],
                  }))
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                {revealedAnswers[activeDefense.id] ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    Ẩn câu trả lời mẫu chuẩn
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    Xem câu trả lời mẫu chuẩn hội đồng
                  </>
                )}
              </button>

              {revealedAnswers[activeDefense.id] && (
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed">
                  {activeDefense.modelAnswer}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
