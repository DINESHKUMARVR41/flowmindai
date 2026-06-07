import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import * as dotenv from "dotenv";
import { 
  User, ExecutiveRequest, Product, Order, Review, Complaint, 
  RefundRequest, SupportTicket, RealtimeEvent, ExecutiveAction 
} from "./src/types";

dotenv.config();

// Initialize Express
const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini API Client with header telemetry
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// ==========================================
// IN-MEMORY COMPREHENSIVE BUSINESS STATE STORE
// ==========================================

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-1",
    name: "ShopSwift ZenBook Pro 15",
    category: "Laptops" as const,
    description: "Ultra-thin 15.6 inch OLED Display with AMD Ryzen 9, 32GB RAM, 1TB SSD. Built for computing power and battery reliability.",
    price: 1399,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&auto=format&fit=crop&q=60",
    stock: 45,
    salesVolume: 240
  },
  {
    id: "prod-2",
    name: "ShopSwift Phone 14 X-Stream",
    category: "Smartphones" as const,
    description: "6.7 inch Super Retina display, 5G compatible, Dual 48MP camera setup with 120Hz smooth scrolling refresh rate.",
    price: 999,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=60",
    stock: 82,
    salesVolume: 350
  },
  {
    id: "prod-3",
    name: "Elite ANC Wireless Headphones",
    category: "Audio" as const,
    description: "Active Noise Cancelling over-ear headphones with 45-hour battery life and custom hi-res bass tuning.",
    price: 249,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=60",
    stock: 120,
    salesVolume: 410
  },
  {
    id: "prod-4",
    name: "AeroStrike Pro Wireless Gamepad",
    category: "Gaming" as const,
    description: "Zero-latency mechanical switches, customizable trigger stops, mapped paddles, and dynamic haptic vibration engines.",
    price: 89,
    rating: 4.2,
    image: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&auto=format&fit=crop&q=60",
    stock: 65,
    salesVolume: 185
  },
  {
    id: "prod-5",
    name: "AeroShield Thunderbolt Dual Dock",
    category: "Accessories" as const,
    description: "14-in-1 multi-port docking station with dual 4K 60Hz display support and 100W power delivery output.",
    price: 180,
    rating: 4.4,
    image: "https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?w=600&auto=format&fit=crop&q=60",
    stock: 150,
    salesVolume: 120
  }
];

const INITIAL_USERS: User[] = [
  { id: "usr-admin", email: "admin@shopswift.com", name: "Sarah Connor (Admin)", role: "ADMIN", createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString() },
  { id: "usr-exec", email: "coo@shopswift.com", name: "Alex Mercer (Executive)", role: "EXECUTIVE", createdAt: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString() },
  { id: "usr-cust-1", email: "jane.doe@gmail.com", name: "Jane Doe", role: "CUSTOMER", createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString() },
  { id: "usr-cust-2", email: "john.smith@yahoo.com", name: "John Smith", role: "CUSTOMER", createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString() }
];

const INITIAL_REQUESTS: ExecutiveRequest[] = [
  { id: "req-1", name: "David Miller", email: "miller.d@shopswift.com", company: "ShopSwift Corp", position: "VP of Supply Chain", status: "PENDING", createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString() },
  { id: "req-2", name: "Christine Cho", email: "christine.cho@shopswift.com", company: "ShopSwift Corp", position: "Director of Support", status: "PENDING", createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString() },
  { id: "req-3", name: "James Vance", email: "james.vance@vancestorage.com", company: "Vance Retail Group", position: "Chief Strategy Analyst", status: "APPROVED", createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString() }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: "ord-1001",
    userId: "usr-cust-1",
    customerName: "Jane Doe",
    items: [{ productId: "prod-1", name: "ShopSwift ZenBook Pro 15", price: 1399, quantity: 1 }],
    total: 1399,
    status: "PROCESSING" as const,
    createdAt: new Date(Date.now() - 4 * 3600 * 1000).toISOString()
  },
  {
    id: "ord-1002",
    userId: "usr-cust-2",
    customerName: "John Smith",
    items: [
      { productId: "prod-3", name: "Elite ANC Wireless Headphones", price: 249, quantity: 2 },
      { productId: "prod-4", name: "AeroStrike Pro Wireless Gamepad", price: 89, quantity: 1 }
    ],
    total: 587,
    status: "SHIPPED" as const,
    createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString()
  },
  {
    id: "ord-1003",
    userId: "usr-cust-1",
    customerName: "Jane Doe",
    items: [{ productId: "prod-2", name: "ShopSwift Phone 14 X-Stream", price: 999, quantity: 1 }],
    total: 999,
    status: "DELIVERED" as const,
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  }
];

const INITIAL_REVIEWS: Review[] = [
  { id: "rev-1", productId: "prod-1", productName: "ShopSwift ZenBook Pro 15", customerName: "Jane Doe", rating: 5, comment: "Incredibly fast laptop. Screen is absolutely beautiful. Highly recommend!", createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString() },
  { id: "rev-2", productId: "prod-3", productName: "Elite ANC Wireless Headphones", customerName: "Bobby Lee", rating: 4, comment: "Noise cancellation is amazing, bass is a little prominent but sounds great.", createdAt: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString() },
  { id: "rev-3", productId: "prod-2", productName: "ShopSwift Phone 14 X-Stream", customerName: "Sarah Connor", rating: 2, comment: "Product seems alright but delivery was extremely delayed. It took 8 days!", createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString() }
];

const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: "cmp-001",
    userId: "usr-cust-1",
    customerName: "Jane Doe",
    orderId: "ord-1003",
    text: "My laptop order (ZenBook) has been stuck at the warehouse for almost a week with zero updates! Unacceptable service.",
    sentiment: "negative" as const,
    severity: "critical" as const,
    category: "delivery" as const,
    confidence: 0.94,
    status: "NEW" as const,
    ticketId: "tkt-201",
    createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "cmp-002",
    userId: "usr-cust-2",
    customerName: "John Smith",
    orderId: "ord-1002",
    text: "I received my Elite ANC Headphones, but the left earbud makes a strange clicking noise when ANC is enabled.",
    sentiment: "negative" as const,
    severity: "medium" as const,
    category: "product" as const,
    confidence: 0.98,
    status: "ASSIGNED" as const,
    ticketId: "tkt-202",
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString()
  },
  {
    id: "cmp-003",
    userId: "usr-cust-1",
    customerName: "Jane Doe",
    text: "Your website double-charged my card for the accessories purchase. Please issue an immediate refund.",
    sentiment: "negative" as const,
    severity: "high" as const,
    category: "payment" as const,
    confidence: 0.91,
    status: "IN_PROGRESS" as const,
    ticketId: "tkt-203",
    createdAt: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString()
  }
];

const INITIAL_TICKETS: SupportTicket[] = [
  { id: "tkt-201", complaintId: "cmp-001", customerName: "Jane Doe", issueSummary: "Severe shipment delay stuck at logistics warehouse", priority: "URGENT" as const, assignee: "Alex Vance", status: "OPEN" as const, createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString() },
  { id: "tkt-202", complaintId: "cmp-002", customerName: "John Smith", issueSummary: "Hardware defect: clicking noise in left earbud", priority: "NORMAL" as const, assignee: "Sarah Connor", status: "ACTIVE" as const, createdAt: new Date(Date.now() - 1.5 * 24 * 3600 * 1000).toISOString() },
  { id: "tkt-203", complaintId: "cmp-003", customerName: "Jane Doe", issueSummary: "Double charge billing correction", priority: "HIGH" as const, assignee: "Finances Team", status: "ACTIVE" as const, createdAt: new Date(Date.now() - 2.5 * 24 * 3600 * 1000).toISOString() }
];

const INITIAL_EVENTS: RealtimeEvent[] = [
  { id: "evt-1", type: "ORDER_CREATED" as const, message: "Order ord-1003 was created by usr-cust-1 ($999.00)", timestamp: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(), meta: { orderId: "ord-1003" } },
  { id: "evt-2", type: "COMPLAINT_CREATED" as const, message: "A highly critical complaint regarding delivery was submitted by Jane Doe", timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(), meta: { complaintId: "cmp-001" } },
  { id: "evt-3", type: "REVIEW_ADDED" as const, message: "A new negative 2-star review was left for ShopSwift Phone 14 X-Stream", timestamp: new Date(Date.now() - 6 * 3600 * 1000).toISOString(), meta: { rating: 2 } }
];

// Helper to generate 90 days of revenue
const generate90DaysRevenue = () => {
  const data = [];
  const start = Date.now() - 90 * 24 * 3600 * 1000;
  for (let i = 0; i <= 90; i++) {
    const current = new Date(start + i * 24 * 3600 * 1000);
    const dateStr = current.toISOString().split("T")[0];
    
    // Create baseline revenue with weekend fluctuations and spikes
    const dayOfWeek = current.getDay();
    let base = 8000;
    if (dayOfWeek === 0 || dayOfWeek === 6) base = 5000; // soft weekends
    
    // Add minor random noise
    base += Math.random() * 3000;
    
    // Add product launch spike around day 65
    if (i >= 60 && i <= 70) {
      base += 6000;
    }
    
    data.push({
      date: dateStr,
      amount: Math.round(base),
      category: "Electronics"
    });
  }
  return data;
};

// Application Global State Variable
let DB_STATE = {
  users: [...INITIAL_USERS],
  executiveRequests: [...INITIAL_REQUESTS],
  products: [...INITIAL_PRODUCTS],
  orders: [...INITIAL_ORDERS],
  reviews: [...INITIAL_REVIEWS],
  complaints: [...INITIAL_COMPLAINTS],
  refundRequests: [] as any[],
  supportTickets: [...INITIAL_TICKETS],
  chatMessages: [
    { id: "chat-init-1", sender: "system" as const, text: "System connection established.", timestamp: new Date(Date.now() - 100000).toISOString() },
    { id: "chat-init-2", sender: "coo_assistant" as const, text: "Welcome back, Chief! I am your AI COO assistant. I monitor high-priority items across logistics, client sentiment, and cash flows. Ask me anything, or run simulations to solve current operational risks.", timestamp: new Date(Date.now() - 80000).toISOString() }
  ] as any[],
  revenueHistory: generate90DaysRevenue(),
  realtimeEvents: [...INITIAL_EVENTS],
  executiveActionsDone: [] as any[],

  // System Parameters Affected by simulation/actions
  customerRetention: 88, // %
  supportEfficiency: 74, // %
  logisticsSpeedScore: 81, // 0-100
};

// ==========================================
// DYNAMIC ENGINE FORMULAS
// ==========================================

function calculateBusinessHealth() {
  const recentComplaints = DB_STATE.complaints;
  const recentReviews = DB_STATE.reviews;
  
  // 1. Revenue Score (out of 100)
  // Max potential daily revenue baseline is $15,000. Let's inspect latest 7 days.
  const latest7Days = DB_STATE.revenueHistory.slice(-7);
  const totalRevenue = latest7Days.reduce((acc, x) => acc + x.amount, 0);
  const dailyAvg = totalRevenue / 7;
  const revenueScore = Math.min(100, Math.round((dailyAvg / 12000) * 100));

  // 2. Sentiment Score (out of 100)
  // Based on reviews
  const avgReviewRating = recentReviews.length > 0 
    ? recentReviews.reduce((acc, x) => acc + x.rating, 0) / recentReviews.length 
    : 4.5;
  const sentimentScore = Math.round((avgReviewRating / 5) * 100);

  // 3. Complaint Volume Score (out of 100)
  // Fewer unresolved high/critical complaints = higher score.
  const unresolvedComplaintsIndex = recentComplaints.filter(c => c.status !== "RESOLVED" && c.status !== "CLOSED").length;
  // Let's safe-clamp complaint score
  const complaintScore = Math.max(0, 100 - (unresolvedComplaintsIndex * 15));

  // 4. Retention Score (derived with modification from actions)
  const retentionScore = DB_STATE.customerRetention;

  // 5. Support Efficiency Score
  const supportScore = DB_STATE.supportEfficiency;

  // Overall Business Score Formula:
  // Revenue = 30%, Sentiment = 25%, Complaint Volume = 20%, Retention = 15%, Support Efficiency = 10%
  const overall = Math.round(
    (revenueScore * 0.3) +
    (sentimentScore * 0.25) +
    (complaintScore * 0.2) +
    (retentionScore * 0.15) +
    (supportScore * 0.1)
  );

  return {
    overallScore: Math.max(0, Math.min(100, overall)),
    revenueScore,
    sentimentScore,
    complaintScore,
    retentionScore,
    supportScore,
    trend: overall > 78 ? ("up" as const) : ("down" as const),
    history: [
      { date: "May 25", score: 71 },
      { date: "May 28", score: 74 },
      { date: "May 31", score: 76 },
      { date: "Jun 03", score: 79 },
      { date: "Jun 06", score: 81 },
      { date: "Jun 07 (Today)", score: overall }
    ]
  };
}

// Generate active risks based on complaints, orders, or support backlog.
function getRiskAlerts() {
  const unresolvedCriticals = DB_STATE.complaints.filter(c => c.severity === "critical" && c.status !== "RESOLVED").length;
  const supportBacklog = DB_STATE.complaints.filter(c => c.status === "NEW" || c.status === "ASSIGNED").length;
  const customerRating = DB_STATE.reviews.slice(-5).reduce((acc, r) => acc + r.rating, 0) / 5;

  const list = [];

  // Risk 1: Logistics Delay Risk
  if (DB_STATE.logisticsSpeedScore < 85 || unresolvedCriticals > 0) {
    list.push({
      id: "risk-delivery",
      title: "Warehouse Logistics Friction Detected",
      type: "DELIVERY" as const,
      status: "ACTIVE" as const,
      score: Math.min(100, 45 + (unresolvedCriticals * 20)),
      confidence: 94,
      timeline: "Next 48 Hours",
      impact: "High risk of delivery SLA breach leading to customer churn spikes (-4.5% LTV).",
      recommendation: "Deploy express logistics partners and escalate pending warehouse complaints."
    });
  }

  // Risk 2: Support Ticket Congestion
  if (supportBacklog > 2) {
    list.push({
      id: "risk-support",
      title: "Support Ticket Backlog Alert",
      type: "SUPPORT" as const,
      status: "ACTIVE" as const,
      score: Math.min(100, 30 + (supportBacklog * 12)),
      confidence: 88,
      timeline: "7 Days Horizon",
      impact: "SLA response delay could trigger negative billing disputes and Social Media brand risk.",
      recommendation: "Activate instant support staff simulator overrides or mobilize tier-2 escalation teams."
    });
  }

  // Risk 3: Churn Surge Risk
  if (customerRating < 4.0 || DB_STATE.customerRetention < 90) {
    list.push({
      id: "risk-churn",
      title: "Pre-emptive High Churn Risk Indicator",
      type: "CHURN" as const,
      status: "ACTIVE" as const,
      score: 72,
      confidence: 85,
      timeline: "14 Days Horizon",
      impact: "Lower average ratings for smartphones could impact next quarter sales forecasts.",
      recommendation: "Launch direct feedback loyalty campaigns and dispatch instant compensation vouchers."
    });
  }

  return list;
}

// Predict metrics for 7 Days horizon
function getPredictiveForecasting() {
  const health = calculateBusinessHealth();
  const backlog = DB_STATE.complaints.filter(c => c.status !== "RESOLVED").length;

  return {
    revenue: {
      id: "fore-1",
      name: "Weekly Cumulative Revenue",
      currentValue: 62450,
      predictedValue: Math.round(62450 * (1 + (health.overallScore - 80) / 200)),
      confidence: 91,
      trend: health.overallScore >= 80 ? "up" as const : "down" as const,
      recommendation: "Launch premium ZenBook flash sales to capitalize on positive current sentiment trends.",
      history: [
        { date: "Jun 01", value: 8500 },
        { date: "Jun 02", value: 8900 },
        { date: "Jun 03", value: 9200 },
        { date: "Jun 04", value: 8100 },
        { date: "Jun 05", value: 9400 },
        { date: "Jun 06", value: 10100 },
        { date: "Jun 07 (Today)", value: 9100 },
        { date: "Jun 08 (Forecast)", value: Math.round(9100 * (1 + (health.overallScore - 80) / 200)), isForecast: true },
        { date: "Jun 09 (Forecast)", value: Math.round(9300 * (1 + (health.overallScore - 80) / 200)), isForecast: true },
        { date: "Jun 10 (Forecast)", value: Math.round(9500 * (1 + (health.overallScore - 80) / 200)), isForecast: true },
      ]
    },
    complaints: {
      id: "fore-2",
      name: "Unresolved Complaint Volume",
      currentValue: backlog,
      predictedValue: Math.max(0, Math.round(backlog * (1.2 - (DB_STATE.supportEfficiency / 100)))),
      confidence: 85,
      trend: DB_STATE.supportEfficiency > 80 ? "down" as const : "up" as const,
      recommendation: "Maintain support speed levels. Increasing personnel cuts backlog inside 3 hours.",
      history: [
        { date: "Jun 01", value: 5 },
        { date: "Jun 02", value: 4 },
        { date: "Jun 03", value: 6 },
        { date: "Jun 04", value: 3 },
        { date: "Jun 05", value: 4 },
        { date: "Jun 06", value: 3 },
        { date: "Jun 07 (Today)", value: backlog },
        { date: "Jun 08 (Forecast)", value: Math.max(0, Math.round(backlog * 0.9)), isForecast: true },
        { date: "Jun 09 (Forecast)", value: Math.max(0, Math.round(backlog * 0.7)), isForecast: true },
        { date: "Jun 10 (Forecast)", value: Math.max(0, Math.round(backlog * 0.5)), isForecast: true },
      ]
    },
    churn: {
      id: "fore-3",
      name: "Churn Rate Protection Index",
      currentValue: Math.round(100 - DB_STATE.customerRetention),
      predictedValue: Math.max(2, Math.round((100 - DB_STATE.customerRetention) * 0.9)),
      confidence: 84,
      trend: "down" as const,
      recommendation: "Improve checkout experience metrics by integrating simplified dispute workflows.",
      history: [
        { date: "Jun 01", value: 14 },
        { date: "Jun 03", value: 13 },
        { date: "Jun 05", value: 12 },
        { date: "Jun 07 (Today)", value: Math.round(100 - DB_STATE.customerRetention) },
        { date: "Jun 10 (Forecast)", value: Math.max(2, Math.round((100 - DB_STATE.customerRetention) * 0.9)), isForecast: true },
      ]
    },
    satisfaction: {
      id: "fore-4",
      name: "Customer Satisfaction (CSAT)",
      currentValue: Math.round(health.sentimentScore),
      predictedValue: Math.min(100, Math.round(health.sentimentScore * (1 + (DB_STATE.supportEfficiency - 70) / 300))),
      confidence: 89,
      trend: DB_STATE.supportEfficiency > 75 ? "up" as const : "down" as const,
      recommendation: "Ensure quality assurance. Resolve delivery SLA issues to cement CSAT in the 90%+ tier.",
      history: [
        { date: "Jun 01", value: 78 },
        { date: "Jun 03", value: 81 },
        { date: "Jun 05", value: 83 },
        { date: "Jun 07 (Today)", value: Math.round(health.sentimentScore) },
        { date: "Jun 10 (Forecast)", value: Math.min(100, Math.round(health.sentimentScore * 1.05)), isForecast: true },
      ]
    },
    reputation: {
      id: "fore-5",
      name: "Brand Equity Indicator",
      currentValue: Math.round((health.overallScore + health.sentimentScore) / 2),
      predictedValue: Math.min(100, Math.round((health.overallScore + health.sentimentScore) * 0.52)),
      confidence: 82,
      trend: "up" as const,
      recommendation: "Market positive customer feedback ratings across marketing channels to drive organic expansion.",
      history: [
        { date: "Jun 01", value: 75 },
        { date: "Jun 03", value: 78 },
        { date: "Jun 05", value: 80 },
        { date: "Jun 07 (Today)", value: Math.round((health.overallScore + health.sentimentScore) / 2) },
        { date: "Jun 10 (Forecast)", value: Math.min(100, Math.round((health.overallScore + health.sentimentScore) * 0.52)), isForecast: true },
      ]
    }
  };
}

// Dynamic Root Cause Analysis
function getRootCauseAnalysis() {
  const totalComplaints = DB_STATE.complaints.length;
  const deliveryComplaints = DB_STATE.complaints.filter(c => c.category === "delivery").length;
  const productComplaints = DB_STATE.complaints.filter(c => c.category === "product").length;
  const paymentComplaints = DB_STATE.complaints.filter(c => c.category === "payment").length;

  return [
    {
      id: "rc-1",
      cause: "Logistics Peak Congestion",
      evidence: `Identified inside ${deliveryComplaints} critical delivery delays. Delivery SLA average fulfillment latency increased from 2.4 days to 5.8 days.`,
      impact: "Severe. Causes immediate negative customer reviews (-25 points CSAT impact).",
      recommendation: "Optimize regional hubs and bypass stuck postal terminals.",
      percentageMatches: totalComplaints > 0 ? Math.round((deliveryComplaints / totalComplaints) * 100) : 40
    },
    {
      id: "rc-2",
      cause: "Audio Bluetooth Synchronization Fault",
      evidence: `Present in ${productComplaints} reviews pointing directly to left earbud crackle noise and active pairing disconnect feedback loop.`,
      impact: "Medium. Triggers product refund requests and warranty exchange costs.",
      recommendation: "Collaborate with manufacturing line QA engineers. Deploy pre-tested replacements.",
      percentageMatches: totalComplaints > 0 ? Math.round((productComplaints / totalComplaints) * 100) : 30
    },
    {
      id: "rc-3",
      cause: "Stripe Double-Charge Billing Jitter",
      evidence: "Spotted in recent user logs. High confidence overlap when credit card processing experiences retry requests under pressure.",
      impact: "High financial friction. Leads to complaints and support queue escalation.",
      recommendation: "Deploy server-side idempotency keys for checkout API calls.",
      percentageMatches: totalComplaints > 0 ? Math.round((paymentComplaints / totalComplaints) * 100) : 15
    }
  ];
}

// Generate an automated seed endpoint
function seedState() {
  DB_STATE.complaints = [...INITIAL_COMPLAINTS];
  DB_STATE.orders = [...INITIAL_ORDERS];
  DB_STATE.reviews = [...INITIAL_REVIEWS];
  DB_STATE.supportTickets = [...INITIAL_TICKETS];
  DB_STATE.customerRetention = 88;
  DB_STATE.supportEfficiency = 74;
  DB_STATE.logisticsSpeedScore = 81;
  DB_STATE.realtimeEvents = [...INITIAL_EVENTS];
  DB_STATE.executiveActionsDone = [];
}

// ==========================================
// API ROUTE HANDLERS
// ==========================================

// 1. Unified State Getter
app.get("/api/state", (req, res) => {
  const health = calculateBusinessHealth();
  const risks = getRiskAlerts();
  const forecast = getPredictiveForecasting();
  const rootCauses = getRootCauseAnalysis();

  res.json({
    users: DB_STATE.users,
    executiveRequests: DB_STATE.executiveRequests,
    products: DB_STATE.products,
    orders: DB_STATE.orders,
    reviews: DB_STATE.reviews,
    complaints: DB_STATE.complaints,
    refundRequests: DB_STATE.refundRequests,
    supportTickets: DB_STATE.supportTickets,
    chatMessages: DB_STATE.chatMessages,
    revenueHistory: DB_STATE.revenueHistory,
    realtimeEvents: DB_STATE.realtimeEvents,
    executiveActions: DB_STATE.executiveActionsDone,
    businessHealth: health,
    riskAlerts: risks,
    forecast,
    rootCauses,
    metrics: {
      customerRetention: DB_STATE.customerRetention,
      supportEfficiency: DB_STATE.supportEfficiency,
      logisticsSpeed: DB_STATE.logisticsSpeedScore
    }
  });
});

// 2. Authentication Login API
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email) {
    return res.status(400).json({ error: "Email is required." });
  }

  // Simple demo login resolver
  const existingUser = DB_STATE.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (existingUser) {
    return res.json({ token: `demo-jwt-token-for-${existingUser.id}`, user: existingUser });
  }

  // If email is not registered but looks like an executive/admin, mock register safely for demo ease:
  if (email.includes("admin")) {
    const newUser = { id: `usr-${Date.now()}`, email, name: "Sarah Connor (Admin)", role: "ADMIN" as const, createdAt: new Date().toISOString() };
    DB_STATE.users.push(newUser);
    return res.json({ token: `demo-jwt-token-for-${newUser.id}`, user: newUser });
  } else if (email.includes("coo") || email.includes("exec")) {
    const newUser = { id: `usr-${Date.now()}`, email, name: "Alex Mercer (Executive)", role: "EXECUTIVE" as const, createdAt: new Date().toISOString() };
    DB_STATE.users.push(newUser);
    return res.json({ token: `demo-jwt-token-for-${newUser.id}`, user: newUser });
  } else {
    // Treat as customer
    const parts = email.split("@");
    const name = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    const newUser = { id: `usr-${Date.now()}`, email, name, role: "CUSTOMER" as const, createdAt: new Date().toISOString() };
    DB_STATE.users.push(newUser);
    return res.json({ token: `demo-jwt-token-for-${newUser.id}`, user: newUser });
  }
});

// 3. Register Executive Access
app.post("/api/auth/register-executive", (req, res) => {
  const { name, email, company, position } = req.body;
  if (!name || !email || !company || !position) {
    return res.status(400).json({ error: "All parameters are required (name, email, company, position)." });
  }

  const newRequest = {
    id: `req-${Date.now()}`,
    name,
    email,
    company,
    position,
    status: "PENDING" as const,
    createdAt: new Date().toISOString()
  };

  DB_STATE.executiveRequests.unshift(newRequest);

  // Trigger event log
  DB_STATE.realtimeEvents.unshift({
    id: `evt-req-${Date.now()}`,
    type: "REVIEW_UPDATED" as const, // standard trigger
    message: `New Executive access request submitted by ${name} (${position} at ${company})`,
    timestamp: new Date().toISOString(),
    meta: { requestId: newRequest.id }
  });

  res.json({ message: "Access request successfully submitted. Standing by for Admin approval.", request: newRequest });
});

// 4. Admin Actions: Approve/Declined Requests
app.post("/api/admin/requests/:id/approve", (req, res) => {
  const { id } = req.params;
  const request = DB_STATE.executiveRequests.find(r => r.id === id);
  if (!request) {
    return res.status(404).json({ error: "Executive request not found." });
  }

  request.status = "APPROVED";

  // Create real user
  const newUser = {
    id: `usr-exec-${Date.now()}`,
    email: request.email,
    name: `${request.name} (Executive)`,
    role: "EXECUTIVE" as const,
    createdAt: new Date().toISOString()
  };
  DB_STATE.users.push(newUser);

  // LOG event
  DB_STATE.realtimeEvents.unshift({
    id: `evt-app-${Date.now()}`,
    type: "ORDER_CREATED" as const, // proxy trigger
    message: `Executive access request APPROVED for ${request.name}. Executive user profile initialized.`,
    timestamp: new Date().toISOString(),
    meta: { userId: newUser.id }
  });

  res.json({ message: "Request approved! User account initialized successfully.", request });
});

// 5. Customer Place Order API
app.post("/api/customer/orders", (req, res) => {
  const { userId, customerName, items, total } = req.body;
  if (!userId || !items || items.length === 0) {
    return res.status(400).json({ error: "Invalid order parameters." });
  }

  const orderId = `ord-${1004 + DB_STATE.orders.length}`;
  const newOrder = {
    id: orderId,
    userId,
    customerName: customerName || "Customer",
    items: items.map((itm: any) => ({
      productId: itm.productId,
      name: itm.productName,
      price: itm.price,
      quantity: itm.quantity
    })),
    total,
    status: "PENDING" as const,
    createdAt: new Date().toISOString()
  };

  DB_STATE.orders.unshift(newOrder);

  // Update sales volumes on products
  newOrder.items.forEach(itm => {
    const prod = DB_STATE.products.find(p => p.id === itm.productId);
    if (prod) {
      prod.salesVolume += itm.quantity;
      prod.stock = Math.max(0, prod.stock - itm.quantity);
    }
  });

  // Append to revenue history
  const todayStr = new Date().toISOString().split("T")[0];
  const revRecord = DB_STATE.revenueHistory.find(r => r.date === todayStr);
  if (revRecord) {
    revRecord.amount += total;
  } else {
    DB_STATE.revenueHistory.push({ date: todayStr, amount: total, category: "Electronics" });
  }

  // Trigger realtime event
  DB_STATE.realtimeEvents.unshift({
    id: `evt-ord-${Date.now()}`,
    type: "ORDER_CREATED",
    message: `Order ${orderId} placed successfully by ${newOrder.customerName} - Total: $${total.toFixed(2)}`,
    timestamp: new Date().toISOString(),
    meta: { orderId }
  });

  res.json({ message: "Order processed successfully", order: newOrder });
});

// 6. Raise Complaint: Gemini Intelligence Engine
app.post("/api/customer/complaints", async (req, res) => {
  const { userId, customerName, orderId, text } = req.body;
  if (!userId || !text) {
    return res.status(400).json({ error: "Complaint text and user ID are required." });
  }

  const gemini = getGeminiClient();
  let analysisResult;

  if (gemini) {
    try {
      console.log(`Analyzing customer complaint via Gemini 3.5 Flash: "${text}"`);
      const response = await gemini.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze this customer complaint. Classify its sentiment, severity, category, and provide your percentage confidence:
"${text}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: {
                type: Type.STRING,
                description: "Must be 'positive', 'neutral', or 'negative'"
              },
              severity: {
                type: Type.STRING,
                description: "Must be 'low', 'medium', 'high', or 'critical'"
              },
              category: {
                type: Type.STRING,
                description: "Must be 'delivery', 'refund', 'product', 'payment', 'support', or 'other'"
              },
              confidence: {
                type: Type.NUMBER,
                description: "Confidence from 0.0 to 1.0 (e.g., 0.95)"
              }
            },
            required: ["sentiment", "severity", "category", "confidence"]
          }
        }
      });

      const bodyText = response.text?.trim() || "";
      const parsed = JSON.parse(bodyText);
      
      analysisResult = {
        sentiment: (parsed.sentiment || "negative").toLowerCase(),
        severity: (parsed.severity || "medium").toLowerCase(),
        category: (parsed.category || "other").toLowerCase(),
        confidence: parsed.confidence || 0.90
      };
    } catch (err) {
      console.error("Failed utilizing Gemini analyzer. Deploying fallback rules engine.", err);
      analysisResult = getRuleBasedAnalysis(text);
    }
  } else {
    console.log("No Gemini API Key found in env. Running rule-based complaint analyzer fallback.");
    analysisResult = getRuleBasedAnalysis(text);
  }

  // Create Complaint
  const complaintId = `cmp-${100 + DB_STATE.complaints.length}`;
  const ticketId = `tkt-${200 + DB_STATE.supportTickets.length}`;

  const newComplaint = {
    id: complaintId,
    userId,
    customerName: customerName || "Customer",
    orderId: orderId || undefined,
    text,
    sentiment: analysisResult.sentiment as any,
    severity: analysisResult.severity as any,
    category: analysisResult.category as any,
    confidence: analysisResult.confidence,
    status: "NEW" as const,
    ticketId,
    createdAt: new Date().toISOString()
  };

  DB_STATE.complaints.unshift(newComplaint);

  // Create associated Support Ticket automatically
  let priorityVal: "LOW" | "NORMAL" | "HIGH" | "URGENT" = "NORMAL";
  if (analysisResult.severity === "critical") priorityVal = "URGENT";
  else if (analysisResult.severity === "high") priorityVal = "HIGH";
  else if (analysisResult.severity === "low") priorityVal = "LOW";

  const newTicket = {
    id: ticketId,
    complaintId,
    customerName: customerName || "Customer",
    issueSummary: text.length > 60 ? text.substring(0, 57) + "..." : text,
    priority: priorityVal,
    assignee: "Assigned AI Escalation Bot",
    status: "OPEN" as const,
    createdAt: new Date().toISOString()
  };

  DB_STATE.supportTickets.unshift(newTicket);

  // Trigger realtime support score penalty immediately (restored via executive staff action!)
  DB_STATE.supportEfficiency = Math.max(30, DB_STATE.supportEfficiency - 4);
  DB_STATE.customerRetention = Math.max(50, DB_STATE.customerRetention - 1);

  // Push Live Event Log
  DB_STATE.realtimeEvents.unshift({
    id: `evt-cmp-${Date.now()}`,
    type: "COMPLAINT_CREATED",
    message: `[AI Classified ${analysisResult.sentiment.toUpperCase()}/${analysisResult.severity.toUpperCase()}] New complaint filed by ${newComplaint.customerName}: ${newComplaint.text.substring(0, 50)}...`,
    timestamp: new Date().toISOString(),
    meta: { complaintId, ticketId }
  });

  res.json({
    message: "Complaint analyzed and support ticket initialized successfully.",
    complaint: newComplaint,
    ticket: newTicket
  });
});

// Automated keyword-resolver fallback when API Key is missing
function getRuleBasedAnalysis(text: string) {
  const lowercase = text.toLowerCase();
  let category: "delivery" | "refund" | "product" | "payment" | "support" | "other" = "other";
  let severity: "low" | "medium" | "high" | "critical" = "medium";

  if (lowercase.includes("delivery") || lowercase.includes("shipping") || lowercase.includes("delay") || lowercase.includes("tracking") || lowercase.includes("received")) {
    category = "delivery";
  } else if (lowercase.includes("refund") || lowercase.includes("charge") || lowercase.includes("billing") || lowercase.includes("payment")) {
    category = "refund";
  } else if (lowercase.includes("earbud") || lowercase.includes("defect") || lowercase.includes("audio") || lowercase.includes("crackle") || lowercase.includes("screen") || lowercase.includes("laptop")) {
    category = "product";
  }

  if (lowercase.includes("angry") || lowercase.includes("unacceptable") || lowercase.includes("disaster") || lowercase.includes("lawyer") || lowercase.includes("double charge") || lowercase.includes("critical")) {
    severity = "critical";
  } else if (lowercase.includes("broken") || lowercase.includes("delay") || lowercase.includes("hurry")) {
    severity = "high";
  }

  return {
    sentiment: "negative" as const,
    severity,
    category,
    confidence: 0.82
  };
}

// 7. Request Refunds API
app.post("/api/customer/refunds", (req, res) => {
  const { orderId, customerName, reason, amount } = req.body;
  
  const refund = {
    id: `ref-${Date.now()}`,
    orderId,
    customerName,
    reason,
    amount: Number(amount),
    status: "PENDING" as const,
    createdAt: new Date().toISOString()
  };

  DB_STATE.refundRequests.unshift(refund);

  DB_STATE.realtimeEvents.unshift({
    id: `evt-refnd-${Date.now()}`,
    type: "REFUND_REQUESTED",
    message: `Refund of $${Number(amount).toFixed(2)} requested for Order ${orderId} by ${customerName}`,
    timestamp: new Date().toISOString(),
    meta: { refundId: refund.id }
  });

  res.json({ message: "Refund requested created", refund });
});

// 8. Add Product Reviews
app.post("/api/customer/reviews", (req, res) => {
  const { productId, productName, customerName, rating, comment } = req.body;

  const review = {
    id: `rev-${Date.now()}`,
    productId,
    productName,
    customerName,
    rating: Number(rating),
    comment,
    createdAt: new Date().toISOString()
  };

  DB_STATE.reviews.unshift(review);

  // Re-adjust product values slightly
  const prod = DB_STATE.products.find(p => p.id === productId);
  if (prod) {
    prod.rating = Number(((prod.rating * 4 + Number(rating)) / 5).toFixed(1));
  }

  DB_STATE.realtimeEvents.unshift({
    id: `evt-rev-${Date.now()}`,
    type: "REVIEW_ADDED",
    message: `Product Review added by ${customerName}: ${rating}/5 Stars for ${productName}`,
    timestamp: new Date().toISOString(),
    meta: { rating }
  });

  res.json({ message: "Review posted successfully", review });
});

// 9. Root Action Simulator API (Fast Decision forecasting outcomes)
app.post("/api/coo/simulate", (req, res) => {
  const { actionType } = req.body;
  
  let result = {
    expectedCost: 0,
    expectedImpact: "",
    riskReduction: 0,
    revenueImprovement: 0,
    recommendation: ""
  };

  if (actionType === "INCREASE_SUPPORT_STAFF") {
    result = {
      expectedCost: 4500,
      expectedImpact: "Support Ticket Backlog diminishes by 80% and SLA response times dip under 4 minutes.",
      riskReduction: 42,
      revenueImprovement: 3.5,
      recommendation: "Highly recommended. Resolves immediate high escalation customer support friction."
    };
  } else if (actionType === "RETENTION_LOYALTY_CAMPAIGN") {
    result = {
      expectedCost: 8000,
      expectedImpact: "Re-engages delayed customers with a 15% discount voucher. Drives retention upward immediately.",
      riskReduction: 30,
      revenueImprovement: 8.4,
      recommendation: "Excellent strategic balance to secure customer LTV during logistic disruptions."
    };
  } else if (actionType === "LOGISTICS_UPGRADE") {
    result = {
      expectedCost: 12000,
      expectedImpact: "Drafts automated air courier partner redirects bypassing the stalled ground hub terminals.",
      riskReduction: 65,
      revenueImprovement: 5.0,
      recommendation: "Mandatory if unresolved delivery complaints are above 3 items to avoid brand crisis damage."
    };
  } else if (actionType === "REPLACE_FAULTY_AUDIO_BATCH") {
    result = {
      expectedCost: 3500,
      expectedImpact: "Issues immediate free wireless docking replacements and emails active apologizing updates.",
      riskReduction: 50,
      revenueImprovement: 2.0,
      recommendation: "Preserves ShopSwift Audio brand rating score on the main ecommerce product catalog."
    };
  }

  res.json(result);
});

// 10. Executive Action Deployer - Deploys actual change to state metrics
app.post("/api/coo/execute-action", (req, res) => {
  const { actionType, cost, title } = req.body;

  const newAction = {
    id: `act-${Date.now()}`,
    title,
    cost: Number(cost),
    timestamp: new Date().toISOString()
  };

  DB_STATE.executiveActionsDone.unshift(newAction);

  // Apply real effects to parameters
  if (actionType === "INCREASE_SUPPORT_STAFF") {
    DB_STATE.supportEfficiency = Math.min(100, DB_STATE.supportEfficiency + 18);
    // Resolve all Assigned or In_Progress tickets
    DB_STATE.supportTickets.forEach(t => {
      if (t.priority !== "URGENT") t.status = "RESOLVED";
    });
    DB_STATE.complaints.forEach(c => {
      if (c.severity !== "critical") c.status = "RESOLVED";
    });
  } 
  else if (actionType === "RETENTION_LOYALTY_CAMPAIGN") {
    DB_STATE.customerRetention = Math.min(100, DB_STATE.customerRetention + 9);
  } 
  else if (actionType === "LOGISTICS_UPGRADE") {
    DB_STATE.logisticsSpeedScore = Math.min(100, DB_STATE.logisticsSpeedScore + 22);
    // Resolve any critical shipping delays
    DB_STATE.supportTickets.forEach(t => {
      if (t.issueSummary.toLowerCase().includes("logistics") || t.issueSummary.toLowerCase().includes("delay")) {
        t.status = "RESOLVED";
      }
    });
    DB_STATE.complaints.forEach(c => {
      if (c.category === "delivery") c.status = "RESOLVED";
    });
  }
  else if (actionType === "REPLACE_FAULTY_AUDIO_BATCH") {
    DB_STATE.reviews.forEach(r => {
      if (r.rating < 3) r.rating = 5; // customers are happy due to free docking replacements!
    });
  }

  // Deduct from current day's revenue record to reflect real spend
  const todayStr = new Date().toISOString().split("T")[0];
  const revRecord = DB_STATE.revenueHistory.find(r => r.date === todayStr);
  if (revRecord) {
    revRecord.amount = Math.max(1000, revRecord.amount - Number(cost));
  }

  // Realtime Log Trigger
  DB_STATE.realtimeEvents.unshift({
    id: `evt-deploy-${Date.now()}`,
    type: "ORDER_CREATED", // proxy
    message: `[EXECUTIVE COO IMPACT] Deployed "${title}" spending $${cost}. System health parameters optimized.`,
    timestamp: new Date().toISOString(),
    meta: { actionId: newAction.id }
  });

  res.json({ message: "Strategic action deployed successfully!", action: newAction });
});

// 11. AI COO Assistant Chatbot Endpoint
app.post("/api/coo/assistant", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required." });
  }

  const userMessage = messages[messages.length - 1]?.text || "";
  const gemini = getGeminiClient();

  if (!gemini) {
    // Elegant system rule-based response when key is absent
    const reply = getMockAssistantResponse(userMessage);
    const newMsg = {
      id: `chat-${Date.now()}`,
      sender: "coo_assistant" as const,
      text: reply,
      timestamp: new Date().toISOString()
    };
    DB_STATE.chatMessages.push({ id: `usr-msg-${Date.now()}`, sender: "executive", text: userMessage, timestamp: new Date().toISOString() });
    DB_STATE.chatMessages.push(newMsg);
    return res.json({ reply: newMsg });
  }

  try {
    // Generate current company metrics snapshot to feed Gemini context
    const health = calculateBusinessHealth();
    const risks = getRiskAlerts();
    const backlogCount = DB_STATE.complaints.filter(c => c.status !== "RESOLVED").length;
    const resolvedCount = DB_STATE.complaints.filter(c => c.status === "RESOLVED").length;
    
    const contextSnapshot = `
--- CURRENT SHOPWIFT ELECTRONICS snapshot ---
Business Health Score: ${health.overallScore}/100 (Goal: >80)
Weekly Revenue Trend: Daily average around $9,100 (Total 7-day cumulative: $62,450)
Unresolved Complaint Count: ${backlogCount}
Resolved Complaint Count: ${resolvedCount}
Support Efficiency Rating: ${DB_STATE.supportEfficiency}%
Logistics Speed Rating: ${DB_STATE.logisticsSpeedScore}%
Key Risks: ${risks.map(r => `[Risk: ${r.type}] Description: ${r.title}, Impact: ${r.impact}`).join("; ")}
Current Root Causes Tracked: Warehouse delays, Bluetooth pairing jitter inside Headphones batch.
    `;

    console.log("Analyzing message with Gemini 3.5 Flash Model.");
    
    const chat = gemini.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: `You are the highly analytical FlowMind AI COO.
You analyze realtime customer conversations and compile findings into executive strategic suggestions.
Refer directly to the following factual metric snapshot to answer. Never hallucinate metrics.
Always present your thinking formatted visually into 4 distinct areas:
- **Observation**: State direct facts and anomalies you see in current complaints or numbers
- **Analysis**: Explain exactly how/why they impact the operational funnel
- **Prediction**: State the estimated forecast or timeline damage if left unresolved
- **Recommendation**: Provide high-leverage business actions that can be executed now

Factual Context:
${contextSnapshot}`,
      }
    });

    const response = await chat.sendMessage({ message: userMessage });
    const textReply = response.text || "I apologize, but I could not compute a resolution. Let me re-verify current metrics.";

    const newMsg = {
      id: `chat-${Date.now()}`,
      sender: "coo_assistant" as const,
      text: textReply,
      timestamp: new Date().toISOString()
    };

    DB_STATE.chatMessages.push({ id: `usr-msg-${Date.now()}`, sender: "executive", text: userMessage, timestamp: new Date().toISOString() });
    DB_STATE.chatMessages.push(newMsg);

    res.json({ reply: newMsg });

  } catch (error) {
    console.error("Gemini assistant chat error:", error);
    // Fallback gracefully
    const reply = getMockAssistantResponse(userMessage);
    const newMsg = {
      id: `chat-fb-${Date.now()}`,
      sender: "coo_assistant" as const,
      text: reply + "\n\n*(Note: Gemini Assistant operates with rule-based fallback model due to high traffic limits)*",
      timestamp: new Date().toISOString()
    };
    res.json({ reply: newMsg });
  }
});

// Local Rule-Based QA Response for local developer ease
function getMockAssistantResponse(query: string): string {
  const q = query.toLowerCase();
  
  if (q.includes("complaint") || q.includes("why")) {
    return `**Observation**: Unresolved complaint count has climbed. Customer satisfaction metrics show friction.
**Analysis**: Severe warehouse bottlenecks are lengthening standard fulfillment parameters, resulting in delivery delays.
**Prediction**: Continued delays could cascade into a 5.5% drop in monthly customer retention indexes.
**Recommendation**: Increase support staff parameters immediately to handle outstanding queries and deploy the logistics upgrade bypassing ground hubs.`;
  }
  
  if (q.includes("revenue") || q.includes("hurt")) {
    return `**Observation**: Revenue indicates a minor offset compared to our $10k daily projection goals.
**Analysis**: Disrupted shipments deter customers from placing high-volume premium laptop orders.
**Prediction**: Revenue could drop below $8k average per day if logistics delays aren't escalated.
**Recommendation**: Deploy the Logistics Overdrive upgrade program and launch an engagement coupon campaign to drive laptop purchases.`;
  }

  if (q.includes("risk")) {
    return `**Observation**: Logistics bottlenecks and headphone component returns are triggering risk alerts.
**Analysis**: Quality assurance errors on ANC headsets are driving micro-complaints.
**Prediction**: Our Brand Equity index could slide to 72% within the week if replacements are delayed.
**Recommendation**: Approve replacements immediately and coordinate with the audio manufacturing QA crew.`;
  }

  return `**Observation**: Standing by to help optimize corporate performance.
**Analysis**: Business operations are currently processing active orders.
**Prediction**: High parameters of support efficiency lead to stable cumulative growth.
**Recommendation**: Let me know if you would like me to summarize delivery reports, review score trends, or forecast financial data.`;
}

// 12. Re-Seed Endpoint
app.post("/api/admin/seed", (req, res) => {
  seedState();
  res.json({ message: "Business database successfully restored to raw baseline 90-day mock simulation data." });
});


// ==========================================
// BACKGROUND DYNAMIC CUSTOMER ACTIVITY GENERATOR
// ==========================================

// Runs constantly every 35 seconds to simulate organic user ecosystem activity!
// Gives the executive a truly active "live dashboard feed" update!
setInterval(() => {
  const users = DB_STATE.users.filter(u => u.role === "CUSTOMER");
  if (users.length === 0) return;

  const randomUser = users[Math.floor(Math.random() * users.length)];
  const categories = ["Laptops", "Smartphones", "Audio", "Gaming", "Accessories"];
  const selectType = Math.random();

  if (selectType < 0.45) {
    // 1. Simulate Order Created
    const randomProduct = DB_STATE.products[Math.floor(Math.random() * DB_STATE.products.length)];
    const qty = Math.floor(Math.random() * 2) + 1;
    const amt = randomProduct.price * qty;
    const orderId = `ord-${1004 + DB_STATE.orders.length}`;

    const newOrder = {
      id: orderId,
      userId: randomUser.id,
      customerName: randomUser.name,
      items: [{ productId: randomProduct.id, name: randomProduct.name, price: randomProduct.price, quantity: qty }],
      total: amt,
      status: "PENDING" as const,
      createdAt: new Date().toISOString()
    };

    DB_STATE.orders.unshift(newOrder);
    
    // Update Revenue history today
    const todayStr = new Date().toISOString().split("T")[0];
    const rec = DB_STATE.revenueHistory.find(r => r.date === todayStr);
    if (rec) rec.amount += amt;

    DB_STATE.realtimeEvents.unshift({
      id: `evt-bg-ord-${Date.now()}`,
      type: "ORDER_CREATED",
      message: `[Ecosystem Live] Subscriber ${randomUser.name} bought ${qty}x ${randomProduct.name} ($${amt})`,
      timestamp: new Date().toISOString(),
      meta: { orderId }
    });

    console.log(`[Ecosystem Sim] Created order ${orderId}`);
  }
  else if (selectType < 0.70) {
    // 2. Simulate Review
    const randomProduct = DB_STATE.products[Math.floor(Math.random() * DB_STATE.products.length)];
    const starVal = Math.random() < 0.25 ? 2 : 5; // sometimes customers get angry
    const comments = starVal === 2 
      ? "Delivery is slow, I've asked for information but didn't get any." 
      : "Stellar electronics suite. Fully content with the rapid response.";

    const review = {
      id: `rev-${Date.now()}`,
      productId: randomProduct.id,
      productName: randomProduct.name,
      customerName: randomUser.name,
      rating: starVal,
      comment: comments,
      createdAt: new Date().toISOString()
    };

    DB_STATE.reviews.unshift(review);

    DB_STATE.realtimeEvents.unshift({
      id: `evt-bg-rev-${Date.now()}`,
      type: "REVIEW_ADDED",
      message: `[Ecosystem Live] ${randomUser.name} rated ${randomProduct.name} - ${starVal}/5 Stars`,
      timestamp: new Date().toISOString(),
      meta: { rating: starVal }
    });
  }
  else {
    // 3. Simulate automatic complaint
    const texts = [
      "I've been waiting for my accessories package to arrive since Tuesday. Why is shipment stalled?",
      "The charging terminal on my tablet accessory has started overheating. Is it eligible for replacement?",
      "The system double billed my Visa during checkout checkout. Please audit."
    ];
    const pickedText = texts[Math.floor(Math.random() * texts.length)];
    const analysis = getRuleBasedAnalysis(pickedText);

    const complaintId = `cmp-${100 + DB_STATE.complaints.length}`;
    const ticketId = `tkt-${200 + DB_STATE.supportTickets.length}`;

    DB_STATE.complaints.unshift({
      id: complaintId,
      userId: randomUser.id,
      customerName: randomUser.name,
      text: pickedText,
      sentiment: "negative",
      severity: analysis.severity,
      category: analysis.category,
      confidence: 0.88,
      status: "NEW",
      ticketId,
      createdAt: new Date().toISOString()
    });

    DB_STATE.supportTickets.unshift({
      id: ticketId,
      complaintId,
      customerName: randomUser.name,
      issueSummary: pickedText.substring(0, 50) + "...",
      priority: "HIGH",
      assignee: "Assigned AI Escalation Bot",
      status: "OPEN",
      createdAt: new Date().toISOString()
    });

    // Penalties
    DB_STATE.supportEfficiency = Math.max(30, DB_STATE.supportEfficiency - 3);

    DB_STATE.realtimeEvents.unshift({
      id: `evt-bg-cmp-${Date.now()}`,
      type: "COMPLAINT_CREATED",
      message: `[Ecosystem Live] Complaint initiated by ${randomUser.name} - Assigned to Support Bot.`,
      timestamp: new Date().toISOString(),
      meta: { complaintId }
    });
  }

  // Trim event feed to keep system sleek
  if (DB_STATE.realtimeEvents.length > 50) {
    DB_STATE.realtimeEvents = DB_STATE.realtimeEvents.slice(0, 50);
  }
}, 35000);


// ==========================================
// VITE CLIENT/SERVER DEVELOPMENT BOOTSTRAP
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting full-stack dev server with live Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets safely from compiled /dist direction
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FlowMind AI COO full-stack server running successfully on container port ${PORT}`);
  });
}

startServer();
