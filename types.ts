
export interface Category {
  id: string;
  name: string;
  description: string;
}

export interface MasterStage {
  id: string;
  name: string;
  description?: string;
  order: number;
}

export interface Device {
  id: string;
  categoryId: string;
  name: string;
  image: string;
  description: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  note: string;
  sku: string;
}

export interface Permissions {
  canViewDashboard: boolean;
  canManageCategories: boolean;
  canManageDevices: boolean;
  canManageCustomers: boolean;
  canManageQuotes: boolean;
  canManageSettings: boolean;
  canManageStaff: boolean;
  canManageProjects: boolean;
  canManageMasterStages: boolean;
  canManageTechnicalProgress: boolean;
  canManageFinancialProgress: boolean;
}

export interface Staff {
  id: string;
  name: string;
  username: string;
  password?: string;
  avatar?: string;
  role: 'Admin' | 'Nhân viên';
  email: string;
  phone?: string;
  permissions: Permissions;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  email?: string;
  note?: string;
  createdAt: string;
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  type: string;
  uploadedAt: string;
  size?: number;
}

export interface ProjectStage {
  id: string;
  name: string;
  staffIds: string[];
  status: 'pending' | 'in_progress' | 'completed';
  isCompleted: boolean;
  completedAt?: string;
  attachments?: Attachment[];
}

export interface ProjectComment {
  id: string;
  staffId: string;
  staffName: string;
  content: string;
  timestamp: string;
}

export interface PaymentStage {
  id: string;
  name: string;
  amount: number;
  isPaid: boolean;
  paidAt?: string;
  attachments?: Attachment[];
}

export interface AssignedDevice {
  deviceId: string;
  quantity: number;
}

export interface WarrantyItem {
  id: string;
  name: string;
  durationMonths: number;
  startDate?: string;
  note?: string;
}

export interface Project {
  id: string;
  name: string;
  customerId: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  surveyNotes?: string;
  totalValue: number;
  createdAt: string;
  deadline: string;
  stages: ProjectStage[];
  payments: PaymentStage[];
  assignedDevices?: AssignedDevice[];
  comments?: ProjectComment[];
  status: 'Planning' | 'Construction' | 'Testing' | 'Completed' | 'Delayed';
  handoverDate?: string;
  warrantyMonths?: number;
  warrantyItems?: WarrantyItem[]; // Danh sách các hạng mục bảo hành chi tiết
  quotationId?: string;
}

export interface QuoteItem {
  deviceId: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Quotation {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: QuoteItem[];
  includeVat: boolean;
  vatRate: number;
  date: string;
  expiryDate: string;
  subTotal: number;
  vatAmount: number;
  grandTotal: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected';
  createdById: string;
}

export interface CompanyInfo {
  name: string;
  address: string;
  hotline: string;
  email: string;
  website: string;
  representativeName: string;
  representativeRole: string;
  logo: string;
}

export interface QuotationSettings {
  title: string;
  defaultVatRate: number;
  footerNotes: string;
  bankInfo: string;
  // Visual & Colors
  primaryColor: string;
  accentColor: string;
  headerTextColor: string;
  tableHeaderBgColor: string;
  tableHeaderTextColor: string;
  // Typography
  fontFamily: string;
  titleFontSize: number;
  contentFontSize: number;
  tableFontSize: number;
  footerFontSize: number;
  signatureFontSize: number;
  nationalMottoFontSize: number;
  // Labels
  signatureLeftTitle: string;
  signatureRightTitle: string;
  showQrCode: boolean;
  showBankInfo: boolean;
}

export type ViewType = 'dashboard' | 'categories' | 'devices' | 'master-stages' | 'quotes' | 'projects' | 'staff' | 'settings' | 'customers' | 'profile' | 'warranty';
