import React, { useState } from 'react';
import { Plus, Users, Trash2, KeyRound, UserPlus, ChevronLeft, Copy } from 'lucide-react';
import { Store } from '../../App';
import { User, Classroom } from '../../types';
import { uid, genJoinCode } from '../../services/database';
import { Btn, Field, Modal, inputClass } from '../shared/ui';

const ClassManager: React.FC<{ store: Store; me: User }> = ({ store, me }) => {
  const myClasses = store.classes.filter((c) => c.teacherId === me.id);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showClassModal, setShowClassModal] = useState(false);
  const [newClass, setNewClass] = useState({ name: '', description: '' });

  const [showStudentModal, setShowStudentModal] = useState(false);
  const [newStudent, setNewStudent] = useState({ name: '', username: '', password: '' });
  const [bulk, setBulk] = useState('');

  const selected = myClasses.find((c) => c.id === selectedId) || null;
  const studentsOf = (classId: string) =>
    store.users.filter((u) => u.role === 'student' && u.classId === classId);

  const createClass = () => {
    if (!newClass.name.trim()) return;
    const c: Classroom = {
      id: uid('c-'),
      name: newClass.name.trim(),
      description: newClass.description.trim(),
      teacherId: me.id,
      joinCode: genJoinCode(),
      createdAt: new Date().toISOString(),
    };
    store.setClasses([...store.classes, c]);
    setNewClass({ name: '', description: '' });
    setShowClassModal(false);
  };

  const deleteClass = (id: string) => {
    if (!confirm('Xóa lớp này và toàn bộ tài khoản học sinh trong lớp?')) return;
    store.setClasses(store.classes.filter((c) => c.id !== id));
    store.setUsers(store.users.filter((u) => u.classId !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const addStudent = () => {
    if (!selected || !newStudent.name.trim() || !newStudent.username.trim()) return;
    if (store.users.some((u) => u.username.toLowerCase() === newStudent.username.toLowerCase())) {
      alert('Tên đăng nhập đã tồn tại!');
      return;
    }
    const s: User = {
      id: uid('u-'),
      name: newStudent.name.trim(),
      username: newStudent.username.trim(),
      password: newStudent.password.trim() || '123456',
      role: 'student',
      classId: selected.id,
      createdAt: new Date().toISOString(),
    };
    store.setUsers([...store.users, s]);
    setNewStudent({ name: '', username: '', password: '' });
    setShowStudentModal(false);
  };

  // Thêm hàng loạt: mỗi dòng "Họ tên, username, mật khẩu"
  const addBulk = () => {
    if (!selected) return;
    const lines = bulk.split('\n').map((l) => l.trim()).filter(Boolean);
    const newUsers: User[] = [];
    const existing = new Set<string>(store.users.map((u) => u.username.toLowerCase()));
    for (const line of lines) {
      const parts = line.split(/[,\t;]/).map((p) => p.trim());
      const name = parts[0];
      if (!name) continue;
      let username = parts[1] || makeUsername(name, existing);
      if (existing.has(username.toLowerCase())) username = makeUsername(name, existing);
      existing.add(username.toLowerCase());
      newUsers.push({
        id: uid('u-'),
        name,
        username,
        password: parts[2] || '123456',
        role: 'student',
        classId: selected.id,
        createdAt: new Date().toISOString(),
      });
    }
    if (newUsers.length) store.setUsers([...store.users, ...newUsers]);
    setBulk('');
    alert(`Đã thêm ${newUsers.length} học sinh.`);
  };

  const deleteStudent = (id: string) => {
    if (!confirm('Xóa học sinh này?')) return;
    store.setUsers(store.users.filter((u) => u.id !== id));
  };

  // ---------- Chi tiết một lớp ----------
  if (selected) {
    const students = studentsOf(selected.id);
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <button onClick={() => setSelectedId(null)} className="flex items-center gap-1.5 text-sm font-bold text-slate-500 hover:text-indigo-600">
          <ChevronLeft size={18} /> Quay lại danh sách lớp
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-slate-800">{selected.name}</h1>
            {selected.description && <p className="text-slate-500 mt-1">{selected.description}</p>}
            <div className="flex items-center gap-2 mt-3">
              <span className="text-xs font-bold text-slate-400">Mã lớp:</span>
              <code className="px-2.5 py-1 bg-indigo-50 text-indigo-600 rounded-lg font-black tracking-widest">{selected.joinCode}</code>
              <button onClick={() => navigator.clipboard?.writeText(selected.joinCode)} className="text-slate-400 hover:text-indigo-600"><Copy size={15} /></button>
            </div>
          </div>
          <Btn onClick={() => setShowStudentModal(true)}><UserPlus size={18} /> Thêm học sinh</Btn>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-black text-slate-800">Danh sách học sinh ({students.length})</h3>
          </div>
          {students.length === 0 ? (
            <p className="text-center text-slate-400 py-10 text-sm">Chưa có học sinh. Thêm từng em hoặc nhập hàng loạt.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-400 text-xs uppercase font-bold">
                <tr>
                  <th className="text-left px-5 py-3">Họ và tên</th>
                  <th className="text-left px-5 py-3">Tên đăng nhập</th>
                  <th className="text-left px-5 py-3">Mật khẩu</th>
                  <th className="px-5 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-5 py-3 font-bold text-slate-700">{s.name}</td>
                    <td className="px-5 py-3 text-slate-600">@{s.username}</td>
                    <td className="px-5 py-3 text-slate-500 font-mono flex items-center gap-1.5"><KeyRound size={13} />{s.password}</td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => deleteStudent(s.id)} className="text-rose-400 hover:text-rose-600"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <h3 className="font-black text-slate-800 mb-1">Nhập danh sách hàng loạt</h3>
          <p className="text-sm text-slate-500 mb-3">Mỗi dòng một học sinh, định dạng: <code className="bg-slate-100 px-1 rounded">Họ tên, username, mật khẩu</code> (username & mật khẩu có thể bỏ trống — hệ thống tự tạo).</p>
          <textarea value={bulk} onChange={(e) => setBulk(e.target.value)} rows={5}
            placeholder={'Nguyễn Văn An, an.nv, 123456\nTrần Thị Bình'}
            className={inputClass + ' font-mono'} />
          <div className="mt-3"><Btn variant="soft" onClick={addBulk}><Plus size={16} /> Thêm vào lớp</Btn></div>
        </div>

        <Modal open={showStudentModal} onClose={() => setShowStudentModal(false)} title="Thêm học sinh">
          <div className="space-y-4">
            <Field label="Họ và tên"><input className={inputClass} value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} placeholder="Nguyễn Văn An" /></Field>
            <Field label="Tên đăng nhập"><input className={inputClass} value={newStudent.username} onChange={(e) => setNewStudent({ ...newStudent, username: e.target.value })} placeholder="an.nv" /></Field>
            <Field label="Mật khẩu" hint="Để trống sẽ dùng mặc định 123456"><input className={inputClass} value={newStudent.password} onChange={(e) => setNewStudent({ ...newStudent, password: e.target.value })} /></Field>
            <Btn onClick={addStudent} className="w-full">Tạo tài khoản học sinh</Btn>
          </div>
        </Modal>
      </div>
    );
  }

  // ---------- Danh sách lớp ----------
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Lớp học</h1>
          <p className="text-slate-500 font-medium">Tạo lớp và quản lý tài khoản học sinh.</p>
        </div>
        <Btn onClick={() => setShowClassModal(true)}><Plus size={18} /> Tạo lớp</Btn>
      </div>

      {myClasses.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-12 text-center">
          <Users className="mx-auto text-slate-300 mb-3" size={40} />
          <p className="font-bold text-slate-600">Chưa có lớp học nào</p>
          <p className="text-sm text-slate-400 mb-4">Tạo lớp đầu tiên để bắt đầu thêm học sinh.</p>
          <Btn onClick={() => setShowClassModal(true)} className="mx-auto"><Plus size={18} /> Tạo lớp</Btn>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {myClasses.map((c) => (
            <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-md transition-all">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 bg-indigo-100 rounded-xl flex items-center justify-center mb-3"><Users className="text-indigo-600" size={22} /></div>
                <button onClick={() => deleteClass(c.id)} className="text-slate-300 hover:text-rose-500"><Trash2 size={16} /></button>
              </div>
              <p className="font-black text-slate-800 text-lg">{c.name}</p>
              <p className="text-sm text-slate-500 mb-3 min-h-[20px]">{c.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400">{studentsOf(c.id).length} học sinh</span>
                <button onClick={() => setSelectedId(c.id)} className="text-sm font-bold text-indigo-600 hover:underline">Quản lý →</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showClassModal} onClose={() => setShowClassModal(false)} title="Tạo lớp mới">
        <div className="space-y-4">
          <Field label="Tên lớp"><input className={inputClass} value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} placeholder="VD: Lớp 9A1" /></Field>
          <Field label="Mô tả (tùy chọn)"><input className={inputClass} value={newClass.description} onChange={(e) => setNewClass({ ...newClass, description: e.target.value })} placeholder="Lớp chọn Toán - Tiếng Anh" /></Field>
          <Btn onClick={createClass} className="w-full">Tạo lớp</Btn>
        </div>
      </Modal>
    </div>
  );
};

function makeUsername(name: string, existing: Set<string>): string {
  const base = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .replace(/[^a-z0-9]/g, '');
  let u = base || 'hs';
  let i = 1;
  while (existing.has(u.toLowerCase())) u = base + i++;
  return u;
}

export default ClassManager;
