
import { Category, Device, Staff, Quotation, Project, Customer, MasterStage, CompanyInfo, QuotationSettings } from '../types';

const API_URL = 'thai.php'; 

export const DB_KEYS = {
  CATEGORIES: 'faam_categories',
  DEVICES: 'faam_devices',
  STAFF: 'faam_staff',
  QUOTES: 'faam_quotes',
  PROJECTS: 'faam_projects',
  CUSTOMERS: 'faam_customers',
  MASTER_STAGES: 'faam_master_stages',
  COMPANY_INFO: 'faam_company_info',
  QUOTE_SETTINGS: 'faam_quote_settings'
};

export const DB = {
  save: async (key: string, data: any) => {
    // Luôn lưu vào LocalStorage để chạy thử tức thì
    localStorage.setItem(key, JSON.stringify(data));
    
    // Thử đồng bộ lên server nếu có (âm thầm)
    try {
      fetch(`${API_URL}?action=save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, data })
      }).catch(() => {});
    } catch (e) {}
    
    return { status: 'success' };
  },

  getAll: async () => {
    const data: any = {};
    const keys = Object.entries(DB_KEYS);
    
    for (const [name, key] of keys) {
      const cleanName = name.toLowerCase().replace('_', '');
      const local = localStorage.getItem(key);
      data[cleanName] = local ? JSON.parse(local) : null;
    }

    return {
      categories: data.categories,
      devices: data.devices,
      staff: data.staff,
      quotes: data.quotes,
      projects: data.projects,
      customers: data.customers,
      masterstages: data.masterstages,
      companyinfo: data.companyinfo,
      quotesettings: data.quotesettings
    };
  },

  clearAll: async () => {
    if (confirm('Xác nhận xóa sạch toàn bộ dữ liệu chạy thử và khởi động lại?')) {
      localStorage.clear();
      window.location.reload();
    }
  }
};
