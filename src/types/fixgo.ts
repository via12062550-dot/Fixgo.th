export type ServiceGroup = 'all' | 'home' | 'cooling' | 'car' | 'moto';

export interface FixgoService {
  id: string;
  category: string;
  group: Exclude<ServiceGroup, 'all'>;
  nameTh: string;
  descriptionTh: string;
  durationMinutes: number;
  estimateLabor: number;
  requiresVehicle: boolean;
}

export interface Technician {
  id: string;
  displayName: string;
  specialty: string;
  serviceArea: string;
  availability: 'available' | 'busy';
  rating: number;
  jobsCompleted: number;
  verified: boolean;
  focusGroups: Exclude<ServiceGroup, 'all'>[];
}

export type ReminderCategory =
  | 'aircon'
  | 'car_oil'
  | 'moto_oil'
  | 'battery'
  | 'tire'
  | 'appliance'
  | 'custom';

export interface MaintenanceReminder {
  id: string;
  category: ReminderCategory;
  title: string;
  assetName: string;
  lastServiceDate: string; // YYYY-MM-DD
  intervalMonths: number;
  estimatedCost: number;
  linkedServiceId: string;
  note?: string;
}

export type ReminderUrgency = 'overdue' | 'due_soon' | 'upcoming';

export interface ReminderComputed {
  reminder: MaintenanceReminder;
  nextDueDate: string;
  daysUntilDue: number;
  urgency: ReminderUrgency;
  progressPercent: number;
}

export type BookingStatus =
  | 'requested'
  | 'matched'
  | 'quoted'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'disputed';

export interface JobPhotoProof {
  id: string;
  jobId: string;
  status: BookingStatus;
  statusLabel: string;
  imageDataUrl: string;
  capturedAtIso: string;
  capturedAtText: string;
  timeSource?: 'server' | 'device';
  area: string;
  note?: string;
  verificationCode: string;
  consentAccepted: boolean;
}

export interface BookingRecord {
  id: string;
  createdAt: string;
  serviceId: string;
  serviceName: string;
  technicianId?: string;
  technicianName?: string;
  customerName: string;
  phone: string;
  area: string;
  preferredDate: string;
  problemDetail: string;
  vehicleInfo?: {
    brandModel: string;
    plate: string;
    parkingSpot: string;
  };
  estimatedLabor: number;
  status: BookingStatus;
  isSample?: boolean;
  proofs?: JobPhotoProof[];
  quoteApproved?: boolean;
  disputeReason?: string;
  cancelReason?: string;
  preferredSlot?: string;
  paymentMethod?: PaymentMethod;
}

export type RoleView = 'customer' | 'technician' | 'shop' | 'admin';

export interface QuotePreview {
  id: string;
  label: string;
  serviceId: string;
  title: string;
  scope: string;
  laborPrice: number;
  partsPolicy: string;
  travelPolicy: string;
  durationText: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BudgetState {
  monthlyBudget: number;
  spentAmount: number;
  techGrossIncome: number;
  techExpenses: number;
}

export type AiUrgencyLevel = 'urgent' | 'soon' | 'normal';

export interface AiProblemAnalysis {
  recommendedServiceId: string;
  recommendedServiceName: string;
  recommendedCategory: string;
  urgencyLevel: AiUrgencyLevel;
  urgencyLabel: string;
  summary: string;
  possibleCauses: string[];
  laborMin: number;
  laborMax: number;
  partsMin: number;
  partsMax: number;
  travelEstimate: number;
  totalMin: number;
  totalMax: number;
  estimatedDurationMinutes: number;
  recommendedIntervalMonths: number;
  diySafetyTips: string[];
  costExplanation: string;
}

export interface AiReminderPriorityItem {
  assetName: string;
  action: string;
  reason: string;
}

export interface AiReminderAnalysis {
  headline: string;
  riskLevel: 'high' | 'medium' | 'low';
  totalProjectedAnnualCost: number;
  recommendedMonthlyReserve: number;
  next30DaysCost: number;
  budgetGap: number;
  budgetAssessment: string;
  priorityItems: AiReminderPriorityItem[];
  bundleSuggestions: string[];
  savingTips: string[];
}

export type CurrencyCode = 'THB' | 'USD' | 'SGD';
export type UiLang = 'th' | 'en';

export interface RoadmapPhase {
  phase: string;
  titleTh: string;
  titleEn: string;
  goalTh: string;
  goalEn: string;
  status: 'completed' | 'in_progress' | 'planned';
  progress: number;
}

export interface EscrowTransaction {
  id: string;
  jobId: string;
  title: string;
  type: 'hold' | 'release' | 'fee' | 'refund';
  amountThb: number;
  statusLabel: string;
  date: string;
  isSample?: boolean;
}

export interface ShopPartItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  stock: number;
  priceThb: number;
  status: 'in_stock' | 'low_stock';
}

export interface CustomerReview {
  id: string;
  jobId: string;
  serviceName: string;
  technicianName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface WarrantyClaim {
  id: string;
  jobId: string;
  issue: string;
  status: 'pending_review' | 'approved' | 'resolved';
  createdAt: string;
}

export type MemberRole = 'customer' | 'technician' | 'shop';
export type KycStatus = 'unverified' | 'pending' | 'verified';

export interface MemberAccount {
  id: string;
  fullName: string;
  phone: string;
  role: MemberRole;
  area: string;
  specialty?: string;
  shopName?: string;
  otpVerified: boolean;
  kycStatus: KycStatus;
  idLast4?: string;
  kycDocPreview?: string;
  coverImageUrl?: string;
  storefrontImageUrl?: string;
  createdAt: string;
}

export type AppView =
  | 'overview'
  | 'services'
  | 'bookings'
  | 'reminders'
  | 'analytics'
  | 'shop'
  | 'admin';

export type ThemeMode = 'dark' | 'light';

export type PaymentMethod = 'promptpay' | 'card' | 'wallet';

export interface TechnicianCategoryCard {
  id: string;
  nameTh: string;
  nameEn: string;
  subtitleTh: string;
  subtitleEn: string;
  image: string;
  serviceId: string;
  group: Exclude<ServiceGroup, 'all'>;
  startingPriceThb: number;
  techCount: number;
}

export interface TeamMember {
  id: string;
  name: string;
  specialty: string;
  area: string;
  distanceKm: number;
  rating: number;
  jobsCompleted: number;
  certificates: number;
  online: boolean;
  onJob?: boolean;
  phoneMasked: string;
}

export interface IncomingJobRequest {
  id: string;
  serviceId: string;
  serviceName: string;
  customerLabel: string;
  area: string;
  distanceKm: number;
  preferredSlot: string;
  estimatedPayoutThb: number;
  expiresInSeconds: number;
  note: string;
  isUrgent?: boolean;
}

export interface CarePlan {
  id: 'once' | 'home' | 'pro';
  nameTh: string;
  nameEn: string;
  audienceTh: string;
  priceMonthlyThb: number;
  highlightsTh: string[];
  inspectionQuota: string;
  discountText: string;
  recommended?: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  timeLabel: string;
  targetView: AppView;
  severity: 'info' | 'warning' | 'urgent';
  read?: boolean;
}

