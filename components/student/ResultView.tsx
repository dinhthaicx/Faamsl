import React from 'react';
import { Sparkles, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { Exam, Submission, AI_GRADED_TYPES } from '../../types';
import { Modal } from '../shared/ui';

const round = (n: number) => Math.round(n * 100) / 100;

const ResultView: React.FC<{ submission: Submission; exam: Exam; onClose: () => void }> = ({
  submission, exam, onClose,
}) => {
  const grade10 = submission.maxScore ? round((submission.score / submission.maxScore) * 10) : 0;
  const pending = submission.status === 'submitted';

  return (
    <Modal open onClose={onClose} title="Kết quả bài làm" wide>
      <div className="space-y-5">
        <div className={`rounded-2xl p-6 text-center ${grade10 >= 5 ? 'bg-emerald-50' : 'bg-rose-50'}`}>
          <p className="text-sm font-bold text-slate-500">{exam.title}</p>
          {pending ? (
            <div className="mt-2">
              <Clock className="mx-auto text-amber-500 mb-1" size={32} />
              <p className="font-black text-amber-600">Đang chờ giáo viên chấm phần tự luận</p>
              <p className="text-sm text-slate-500 mt-1">Điểm trắc nghiệm tạm tính: {round(submission.score)}/{submission.maxScore}</p>
            </div>
          ) : (
            <>
              <p className={`text-5xl font-black mt-2 ${grade10 >= 5 ? 'text-emerald-600' : 'text-rose-500'}`}>{grade10}</p>
              <p className="text-sm font-bold text-slate-400">/ 10 điểm · ({round(submission.score)}/{submission.maxScore})</p>
            </>
          )}
        </div>

        {submission.aiOverallFeedback && (
          <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
            <p className="text-xs font-bold text-indigo-600 flex items-center gap-1 mb-1"><Sparkles size={13} /> Nhận xét của AI</p>
            <p className="text-sm text-indigo-800">{submission.aiOverallFeedback}</p>
          </div>
        )}

        <div className="space-y-3">
          {exam.questions.map((q, i) => {
            const ans = submission.answers.find((a) => a.questionId === q.id);
            const isAuto = !AI_GRADED_TYPES.includes(q.type);
            const correct = ans?.isCorrect;
            return (
              <div key={q.id} className="border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-slate-800">
                    Câu {i + 1}. {isAuto && (correct ? <CheckCircle2 className="inline text-emerald-500" size={16} /> : <XCircle className="inline text-rose-500" size={16} />)}
                  </p>
                  <span className="text-sm font-black text-slate-600 shrink-0">{round(ans?.awardedPoints ?? 0)}/{q.points}đ</span>
                </div>
                {q.passage && <p className="text-xs text-slate-400 italic mt-1">{q.passage}</p>}
                <p className="text-slate-600 text-sm mt-1">{q.prompt}</p>

                <div className="mt-2 text-sm">
                  <span className="font-bold text-slate-400">Bạn trả lời: </span>
                  <span className={isAuto ? (correct ? 'text-emerald-600 font-bold' : 'text-rose-500 font-bold') : 'text-slate-700'}>
                    {ans?.response || '(Không trả lời)'}
                  </span>
                </div>
                {isAuto && !correct && q.correctAnswer && (
                  <p className="text-sm text-emerald-600 font-bold mt-0.5">Đáp án đúng: {q.correctAnswer}</p>
                )}
                {q.explanation && <p className="text-xs text-slate-400 mt-1">💡 {q.explanation}</p>}
                {ans?.aiFeedback && (
                  <div className="mt-2 bg-violet-50 rounded-lg p-3 border border-violet-100">
                    <p className="text-xs font-bold text-violet-600 flex items-center gap-1 mb-0.5"><Sparkles size={12} /> Nhận xét AI</p>
                    <p className="text-sm text-violet-800">{ans.aiFeedback}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

export default ResultView;
