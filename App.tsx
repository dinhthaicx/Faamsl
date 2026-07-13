import React, { useEffect, useMemo, useState } from 'react';
import { User, Classroom, Exam, Assignment, Submission } from './types';
import { DB, DB_KEYS } from './services/database';
import AuthView from './components/AuthView';
import TeacherApp from './components/teacher/TeacherApp';
import StudentApp from './components/student/StudentApp';

// Kho dữ liệu trung tâm truyền xuống các màn hình con
export interface Store {
  users: User[];
  classes: Classroom[];
  exams: Exam[];
  assignments: Assignment[];
  submissions: Submission[];
  setUsers: (u: User[]) => void;
  setClasses: (c: Classroom[]) => void;
  setExams: (e: Exam[]) => void;
  setAssignments: (a: Assignment[]) => void;
  setSubmissions: (s: Submission[]) => void;
}

const App: React.FC = () => {
  const [users, setUsersState] = useState<User[]>(() => DB.get(DB_KEYS.USERS, []));
  const [classes, setClassesState] = useState<Classroom[]>(() => DB.get(DB_KEYS.CLASSES, []));
  const [exams, setExamsState] = useState<Exam[]>(() => DB.get(DB_KEYS.EXAMS, []));
  const [assignments, setAssignmentsState] = useState<Assignment[]>(() => DB.get(DB_KEYS.ASSIGNMENTS, []));
  const [submissions, setSubmissionsState] = useState<Submission[]>(() => DB.get(DB_KEYS.SUBMISSIONS, []));
  const [currentUser, setCurrentUser] = useState<User | null>(() => DB.get(DB_KEYS.SESSION, null));

  // Đồng bộ tự động xuống storage mỗi khi dữ liệu thay đổi
  const setUsers = (u: User[]) => { setUsersState(u); DB.set(DB_KEYS.USERS, u); };
  const setClasses = (c: Classroom[]) => { setClassesState(c); DB.set(DB_KEYS.CLASSES, c); };
  const setExams = (e: Exam[]) => { setExamsState(e); DB.set(DB_KEYS.EXAMS, e); };
  const setAssignments = (a: Assignment[]) => { setAssignmentsState(a); DB.set(DB_KEYS.ASSIGNMENTS, a); };
  const setSubmissions = (s: Submission[]) => { setSubmissionsState(s); DB.set(DB_KEYS.SUBMISSIONS, s); };

  useEffect(() => {
    if (currentUser) DB.set(DB_KEYS.SESSION, currentUser);
    else DB.remove(DB_KEYS.SESSION);
  }, [currentUser]);

  // Đồng bộ dữ liệu từ server (nếu có PHP backend) khi khởi động
  useEffect(() => {
    DB.loadFromServer().then((changed) => {
      if (!changed) return;
      setUsersState(DB.get(DB_KEYS.USERS, []));
      setClassesState(DB.get(DB_KEYS.CLASSES, []));
      setExamsState(DB.get(DB_KEYS.EXAMS, []));
      setAssignmentsState(DB.get(DB_KEYS.ASSIGNMENTS, []));
      setSubmissionsState(DB.get(DB_KEYS.SUBMISSIONS, []));
    });
  }, []);

  const store: Store = useMemo(
    () => ({
      users, classes, exams, assignments, submissions,
      setUsers, setClasses, setExams, setAssignments, setSubmissions,
    }),
    [users, classes, exams, assignments, submissions],
  );

  const handleRegisterTeacher = (u: User) => setUsers([...users, u]);
  const handleLogout = () => setCurrentUser(null);

  // Đồng bộ user hiện tại nếu danh sách user đổi
  const liveUser = currentUser ? users.find((u) => u.id === currentUser.id) || currentUser : null;

  if (!liveUser) {
    return (
      <AuthView
        users={users}
        onLogin={setCurrentUser}
        onRegisterTeacher={handleRegisterTeacher}
      />
    );
  }

  if (liveUser.role === 'teacher') {
    return <TeacherApp store={store} me={liveUser} onLogout={handleLogout} />;
  }

  return <StudentApp store={store} me={liveUser} onLogout={handleLogout} />;
};

export default App;
