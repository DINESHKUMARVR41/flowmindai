export type UserRole = "CUSTOMER" | "EXECUTIVE" | "ADMIN";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface ExecutiveRequest {
  id: string;
  name: string;
  email: string;
  company: string;
  position: string;
  status: "PENDING" | "APPROVED" | "DECLINED";
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  category: "Laptops" | "Smartphones" | "Accessories" | "Gaming" | "Audio";
  description: string;
  price: number;
  rating: number;
  image: string;
  stock: number;
  salesVolume: number;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  items: OrderItem[];
  total: number;
  status: "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "COMPLETED";
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Complaint {
  id: string;
  userId: string;
  customerName: string;
  orderId?: string;
  text: string;
  sentiment: "positive" | "neutral" | "negative";
  severity: "low" | "medium" | "high" | "critical";
  category: "delivery" | "refund" | "product" | "payment" | "support" | "other";
  confidence: number;
  status: "NEW" | "AI_ANALYZED" | "ASSIGNED" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
  ticketId?: string;
  createdAt: string;
}

export interface RefundRequest {
  id: string;
  orderId: string;
  customerName: string;
  reason: string;
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  complaintId: string;
  customerName: string;
  issueSummary: string;
  priority: "LOW" | "NORMAL" | "HIGH" | "URGENT";
  assignee: string;
  status: "OPEN" | "ACTIVE" | "RESOLVED";
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "customer" | "system" | "coo_assistant" | "executive";
  text: string;
  timestamp: string;
}

export interface RevenueRecord {
  date: string;
  amount: number;
  category: string;
}

export interface BusinessHealth {
  overallScore: number;
  revenueScore: number;
  sentimentScore: number;
  complaintScore: number;
  retentionScore: number;
  supportScore: number;
  trend: "up" | "down" | "stable";
  history: { date: string; score: number }[];
}

export interface PredictiveMetrics {
  revenue: ForecastItem;
  complaints: ForecastItem;
  churn: ForecastItem;
  satisfaction: ForecastItem;
  reputation: ForecastItem;
}

export interface ForecastItem {
  id: string;
  name: string;
  currentValue: number;
  predictedValue: number;
  confidence: number;
  trend: "up" | "down" | "stable";
  recommendation: string;
  history: { date: string; value: number; isForecast?: boolean }[];
}

export interface RiskAlert {
  id: string;
  title: string;
  type: "REVENUE" | "DELIVERY" | "CHURN" | "REPUTATION" | "SUPPORT";
  status: "ACTIVE" | "MITIGATED";
  score: number; // 0-100
  confidence: number; // 0-100
  timeline: string;
  impact: string;
  recommendation: string;
  createdAt: string;
}

export interface RootCause {
  id: string;
  cause: string;
  evidence: string;
  impact: string;
  recommendation: string;
  percentageMatches: number;
}

export interface SimulationResult {
  expectedCost: number;
  expectedImpact: string;
  riskReduction: number; // percentage
  revenueImprovement: number; // percentage
  recommendation: string;
}

export interface RealtimeEvent {
  id: string;
  type: "ORDER_CREATED" | "REVIEW_ADDED" | "COMPLAINT_CREATED" | "REFUND_REQUESTED" | "REVIEW_UPDATED";
  message: string;
  timestamp: string;
  meta: any;
}

export interface ExecutiveAction {
  id: string;
  title: string;
  cost: number;
  impact: string;
  timestamp: string;
}
