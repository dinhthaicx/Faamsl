// ===================================================================
// Lớp lưu trữ dữ liệu: LocalStorage (chạy ngay) + đồng bộ PHP (tùy chọn)
// ===================================================================

const API_URL = 'thai.php';

export const DB_KEYS = {
  USERS: 'edu_users',
  CLASSES: 'edu_classes',
  EXAMS: 'edu_exams',
  ASSIGNMENTS: 'edu_assignments',
  SUBMISSIONS: 'edu_submissions',
  SESSION: 'edu_session',
} as const;

export const DB = {
  /** Đọc một bảng dữ liệu, trả về mảng (hoặc giá trị mặc định). */
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },

  /** Ghi dữ liệu vào LocalStorage và âm thầm đồng bộ lên server (nếu có). */
  set(key: string, data: any) {
    localStorage.setItem(key, JSON.stringify(data));
    try {
      fetch(`${API_URL}?action=save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, data }),
      }).catch(() => {});
    } catch {
      /* bỏ qua khi chạy offline */
    }
  },

  remove(key: string) {
    localStorage.removeItem(key);
  },

  clearAll() {
    Object.values(DB_KEYS).forEach((k) => localStorage.removeItem(k));
  },

  /**
   * Tải dữ liệu từ server (nếu có PHP backend) vào LocalStorage để đồng bộ
   * giữa nhiều thiết bị. Trả về true nếu lấy được dữ liệu.
   */
  async loadFromServer(): Promise<boolean> {
    try {
      const res = await fetch(`${API_URL}?action=load`, { cache: 'no-store' });
      if (!res.ok) return false;
      const data = await res.json();
      let changed = false;
      const map: Record<string, string> = {
        edu_users: DB_KEYS.USERS,
        edu_classes: DB_KEYS.CLASSES,
        edu_exams: DB_KEYS.EXAMS,
        edu_assignments: DB_KEYS.ASSIGNMENTS,
        edu_submissions: DB_KEYS.SUBMISSIONS,
      };
      for (const [serverKey, localKey] of Object.entries(map)) {
        if (data[serverKey] != null) {
          localStorage.setItem(localKey, JSON.stringify(data[serverKey]));
          changed = true;
        }
      }
      return changed;
    } catch {
      return false; // chạy offline / không có backend
    }
  },
};

/** Sinh mã định danh ngắn gọn, dễ đọc. */
export const uid = (prefix = ''): string =>
  prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Sinh mã tham gia lớp (6 ký tự in hoa). */
export const genJoinCode = (): string =>
  Math.random().toString(36).slice(2, 8).toUpperCase();
