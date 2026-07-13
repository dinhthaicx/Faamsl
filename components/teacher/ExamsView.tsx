import React, { useState } from 'react';
import { Plus, FileText, Trash2, Pencil, Send, Eye, Clock } from 'lucide-react';
import { Store } from '../../App';
import { User, Exam, Assignment } from '../../types';
import { uid } from '../../services/database';
import { Btn, Modal, SubjectBadge, Field, inputClass } from '../shared/ui';
import ExamBuilder from './ExamBuilder';

const ExamsView: React.FC<{ store: Store; me: User }> = ({ store, me }) => {
  const myExams = store.exams.filter((e) => e.teacherId === me.id);
  const myClasses = store.classes.filter((c) => c.teacherId === me.id);
  const [editing, setEditing] = useState<Exam | null | 'new'>(null);
  const [assignExam, setAssignExam] = useState<Exam | null>(null);
  const [preview, setPreview] = useState<Exam | null>(null);

  const saveExam = (exam: Exam) => {
    const exists = store.exams.some((e) => e.id === exam.id);
    store.setExams(exists ? store.exams.map((e) => (e.id === exam.id ? exam : e)) : [...store.exams, exam]);
    setEditing(null);
  };

  const deleteExam = (id: string) => {
    if (!confirm('Xóa đề thi này? Các bài giao liên quan cũng sẽ bị gỡ.')) return;
    store.setExams(store.exams.filter((e) => e.id !== id));
    store.setAssignments(store.assignments.filter((a) => a.examId !== id));
  };

  if (editing) {
    return (
      <ExamBuilder me={me} initial={editing === 'new' ? null : editing}
        onSave={saveExam} onCancel={() => setEditing(null)} />
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Đề thi</h1>
          <p className="text-slate-500 font-medium">Tạo đề bằng AI và giao cho lớp.</p>
        </div>
        <Btn onClick={() => setEditing('new')}><Plus size={18} /> Tạo đề thi</Btn>
      </div>

      {myExams.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <FileText className="mx-auto text-slate-300 mb-3" size={40} />
          <p className="font-bold text-slate-600">Chưa có đề thi nào</p>
          <p className="text-sm text-slate-400 mb-4">Hãy để AI giúp bạn soạn đề đầu tiên.</p>
          <Btn onClick={() => setEditing('new')} className="mx-auto"><Plus size={18} /> Tạo đề thi</Btn>
        </div>
      ) : (
        <div className="space-y-3">
          {myExams.slice().reverse().map((e) => {
            const assignedCount = store.assignments.filter((a) => a.examId === e.id).length;
            const pts = e.questions.reduce((s, q) => s + q.points, 0);
            return (
              <div key={e.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <SubjectBadge subject={e.subject} skill={e.skill} />
                    {e.grade && <span className="text-xs font-bold text-slate-400">{e.grade}</span>}
                  </div>
                  <p className="font-black text-slate-800 truncate">{e.title}</p>
                  <div className="flex items-center gap-4 mt-1.5 text-xs text-slate-400 font-medium">
                    <span>{e.questions.length} câu · {pts} điểm</span>
                    <span className="flex items-center gap-1"><Clock size={13} />{e.durationMinutes} phút</span>
                    {assignedCount > 0 && <span className="text-emerald-600 font-bold">Đã giao {assignedCount} lớp</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPreview(e)} title="Xem trước" className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"><Eye size={17} /></button>
                  <button onClick={() => setEditing(e)} title="Sửa" className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600"><Pencil size={17} /></button>
                  <button onClick={() => deleteExam(e.id)} title="Xóa" className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-500"><Trash2 size={17} /></button>
                  <Btn onClick={() => setAssignExam(e)}><Send size={16} /> Giao bài</Btn>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {assignExam && (
        <AssignModal exam={assignExam} classes={myClasses} store={store} onClose={() => setAssignExam(null)} />
      )}
      {preview && <PreviewModal exam={preview} onClose={() => setPreview(null)} />}
    </div>
  );
};

const AssignModal: React.FC<{
  exam: Exam; classes: any[]; store: Store; onClose: () => void;
}> = ({ exam, classes, store, onClose }) => {
  const assignedClassIds = store.assignments.filter((a) => a.examId === exam.id).map((a) => a.classId);
  const [selected, setSelected] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');

  const toggle = (id: string) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const assign = () => {
    const news: Assignment[] = selected
      .filter((cid) => !assignedClassIds.includes(cid))
      .map((cid) => ({
        id: uid('a-'), examId: exam.id, classId: cid,
        assignedAt: new Date().toISOString(), dueDate: dueDate || undefined, title: exam.title,
      }));
    if (news.length) store.setAssignments([...store.assignments, ...news]);
    onClose();
  };

  return (
    <Modal open onClose={onClose} title={`Giao "${exam.title}"`}>
      <div className="space-y-4">
        {classes.length === 0 ? (
          <p className="text-sm text-slate-500">Bạn chưa có lớp nào. Hãy tạo lớp trước.</p>
        ) : (
          <>
            <p className="text-sm font-bold text-slate-600">Chọn lớp để giao:</p>
            <div className="space-y-2">
              {classes.map((c) => {
                const already = assignedClassIds.includes(c.id);
                return (
                  <label key={c.id} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer ${already ? 'bg-emerald-50 border-emerald-200' : 'border-slate-200 hover:border-indigo-300'}`}>
                    <input type="checkbox" disabled={already} checked={already || selected.includes(c.id)} onChange={() => toggle(c.id)} className="w-4 h-4" />
                    <span className="font-bold text-slate-700">{c.name}</span>
                    {already && <span className="text-xs text-emerald-600 font-bold ml-auto">Đã giao</span>}
                  </label>
                );
              })}
            </div>
            <Field label="Hạn nộp (tùy chọn)">
              <input type="date" className={inputClass} value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </Field>
            <Btn onClick={assign} disabled={selected.length === 0} className="w-full"><Send size={18} /> Giao cho {selected.length} lớp</Btn>
          </>
        )}
      </div>
    </Modal>
  );
};

const PreviewModal: React.FC<{ exam: Exam; onClose: () => void }> = ({ exam, onClose }) => (
  <Modal open onClose={onClose} title={exam.title} wide>
    <div className="space-y-5">
      {exam.description && <p className="text-slate-500 italic">{exam.description}</p>}
      {exam.questions.map((q, i) => (
        <div key={q.id} className="border-b border-slate-100 pb-4">
          <p className="font-bold text-slate-800">Câu {i + 1}. <span className="text-slate-400 text-xs">({q.points}đ · {q.type})</span></p>
          {q.passage && <p className="text-sm text-slate-500 italic my-1 pl-3 border-l-2 border-slate-200">{q.passage}</p>}
          {q.audioScript && <p className="text-sm text-emerald-600 my-1">🔊 {q.audioScript}</p>}
          <p className="text-slate-700 mt-1">{q.prompt}</p>
          {q.options && (
            <ul className="mt-2 space-y-1">
              {q.options.map((o, x) => (
                <li key={x} className={`text-sm pl-3 ${o === q.correctAnswer ? 'text-emerald-600 font-bold' : 'text-slate-600'}`}>
                  {String.fromCharCode(65 + x)}. {o} {o === q.correctAnswer && '✓'}
                </li>
              ))}
            </ul>
          )}
          {q.sampleAnswer && <p className="text-sm text-slate-400 mt-2">Đáp án mẫu: {q.sampleAnswer}</p>}
        </div>
      ))}
    </div>
  </Modal>
);

export default ExamsView;
