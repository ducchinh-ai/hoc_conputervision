import React, { useEffect } from 'react';
import { X, Download, ExternalLink } from 'lucide-react';

interface PdfReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PDF_PATH = `${import.meta.env.BASE_URL}assets/aistudio/Kien_Truc_Mo_Hinh_Nhan_Dang_Bien_So_VN_2a4b4806.pdf`;

export const PdfReferenceModal: React.FC<PdfReferenceModalProps> = ({
  isOpen,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tài liệu PDF gốc 4 slide kiến trúc mô hình"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl h-[86vh] bg-white rounded-xl border border-slate-200 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 truncate">
              Tài liệu gốc — Kiến trúc mô hình nhận dạng biển số VN (4 slides)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              Slide 01: YOLOv8n-pose · Slide 02: Homography & Tách dòng · Slide 03: CRNN + CTC · Slide 04: Dữ liệu thực nghiệm
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={PDF_PATH}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Mở tab mới
            </a>
            <a
              href={PDF_PATH}
              download="Kien_Truc_Mo_Hinh_Nhan_Dang_Bien_So_VN.pdf"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Tải PDF
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng tài liệu PDF"
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-slate-100">
          <iframe
            src={PDF_PATH}
            title="Kiến trúc mô hình nhận dạng biển số VN PDF"
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
};
