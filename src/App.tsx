/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Activity, ArrowUpRight, Award, AlertOctagon, Bot, Check, CheckCircle2, 
  ChevronRight, Circle, ClipboardList, Clock, DollarSign, HelpCircle, Inbox, 
  LayoutDashboard, Loader2, LogOut, MessageSquare, Minus, Play, Plus, 
  RefreshCw, RotateCcw, Send, ShieldAlert, ShoppingBag, ShoppingCart, 
  Sparkles, Star, Target, Trash2, TrendingUp, Truck, Users, UserCheck, CheckCircle
} from "lucide-react";

import { 
  User, ExecutiveRequest, Product, CartItem, Order, Review, Complaint, 
  RefundRequest, SupportTicket, ChatMessage, RevenueRecord, BusinessHealth, 
  PredictiveMetrics, RiskAlert, RootCause, SimulationResult, RealtimeEvent, 
  ExecutiveAction 
} from "./types";

export default function App() {
  // Active Simulated Session State
  const [activeUser, setActiveUser] = useState<User>({
    id: "usr-cust-1",
    email: "jane.doe@gmail.com",
    name: "Jane Doe",
    role: "CUSTOMER",
    createdAt: new Date().toISOString()
  });

  const [activeTab, setActiveTab] = useState<"STORE" | "ORDERS" | "COMPLAINTS" | "EXECUTIVE" | "ADMIN">("STORE");

  // Server state caches
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [revenueHistory, setRevenueHistory] = useState<RevenueRecord[]>([]);
  const [events, setEvents] = useState<RealtimeEvent[]>([]);
  const [executiveActions, setExecutiveActions] = useState<ExecutiveAction[]>([]);
  const [businessHealth, setBusinessHealth] = useState<BusinessHealth | null>(null);
  const [riskAlerts, setRiskAlerts] = useState<RiskAlert[]>([]);
  const [forecast, setForecast] = useState<PredictiveMetrics | null>(null);
  const [rootCauses, setRootCauses] = useState<RootCause[]>([]);
  const [executiveRequests, setExecutiveRequests] = useState<ExecutiveRequest[]>([]);
  const [metrics, setMetrics] = useState({ customerRetention: 88, supportEfficiency: 74, logisticsSpeed: 81 });

  // UI state
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");

  // Forms support state
  const [complaintText, setComplaintText] = useState<string>("");
  const [complaintOrderId, setComplaintOrderId] = useState<string>("");
  const [analyzingComplaint, setAnalyzingComplaint] = useState<boolean>(false);
  const [analyzedComplaintResult, setAnalyzedComplaintResult] = useState<any | null>(null);

  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewProductId, setReviewProductId] = useState<string>("");

  const [refundOrderId, setRefundOrderId] = useState<string>("");
  const [refundReason, setRefundReason] = useState<string>("");
  const [refundAmount, setRefundAmount] = useState<number>(0);

  // Executive Assistant chat input
  const [chatInput, setChatInput] = useState<string>("");
  const [sendingChat, setSendingChat] = useState<boolean>(false);

  // Simulation controls state
  const [activeSimId, setActiveSimId] = useState<string>("INCREASE_SUPPORT_STAFF");
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null);
  const [simulating, setSimulating] = useState<boolean>(false);

  // Exec Access Request Form
  const [execReqName, setExecReqName] = useState<string>("");
  const [execReqEmail, setExecReqEmail] = useState<string>("");
  const [execReqCompany, setExecReqCompany] = useState<string>("");
  const [execReqPosition, setExecReqPosition] = useState<string>("");
  const [execReqStatusMsg, setExecReqStatusMsg] = useState<string>("");

  // Risk selector desk
  const [selectedRiskType, setSelectedRiskType] = useState<string>("DELIVERY");

  // Selected forecast toggle
  const [selectedForecastIndex, setSelectedForecastIndex] = useState<"revenue" | "complaints" | "churn" | "satisfaction" | "reputation">("revenue");

  // Auto-event notifier list state
  const [lastFlushedEventId, setLastFlushedEventId] = useState<string>("");

  // Fetch full state cache
  const fetchServerState = async (silently: boolean = false) => {
    if (!silently) setLoading(true);
    try {
      const response = await fetch("/api/state");
      if (response.ok) {
        const data = await response.json();
        setProducts(data.products || []);
        setOrders(data.orders || []);
        setReviews(data.reviews || []);
        setComplaints(data.complaints || []);
        setRefunds(data.refundRequests || []);
        setTickets(data.supportTickets || []);
        setChatMessages(data.chatMessages || []);
        setRevenueHistory(data.revenueHistory || []);
        setEvents(data.realtimeEvents || []);
        setExecutiveActions(data.executiveActions || []);
        setBusinessHealth(data.businessHealth || null);
        setRiskAlerts(data.riskAlerts || []);
        setForecast(data.forecast || null);
        setRootCauses(data.rootCauses || []);
        setMetrics(data.metrics || { customerRetention: 88, supportEfficiency: 74, logisticsSpeed: 81 });
        setExecutiveRequests(data.executiveRequests || []);
      }
    } catch (e) {
      console.error("Error fetching state:", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Poll state on start and set up auto generator updates
  useEffect(() => {
    fetchServerState();
    const interval = setInterval(() => {
      fetchServerState(true);
    }, 4000); // Check updates every 4 seconds to animate realtime actions!
    return () => clearInterval(interval);
  }, []);

  // Sync active view based on role
  useEffect(() => {
    if (activeUser.role === "EXECUTIVE") {
      setActiveTab("EXECUTIVE");
    } else if (activeUser.role === "ADMIN") {
      setActiveTab("ADMIN");
    } else {
      setActiveTab("STORE");
    }
  }, [activeUser]);

  // Run initial simulation calculation
  useEffect(() => {
    triggerSimulation(activeSimId);
  }, [activeSimId]);

  // Sync state after placing a customer purchase/complaint to trigger direct alerts
  const handleUserChange = (u: User) => {
    setActiveUser(u);
  };

  // Reset entire simulation baseline
  const resetSimulationData = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      if (res.ok) {
        await fetchServerState();
        setCart([]);
        setSelectedProduct(null);
        setComplaintText("");
        setReviewComment("");
        setRefundReason("");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRefreshing(false);
    }
  };

  // Add to cart helper
  const addToCart = (product: Product) => {
    const existing = cart.find(itm => itm.productId === product.id);
    if (existing) {
      setCart(cart.map(itm => 
        itm.productId === product.id ? { ...itm, quantity: itm.quantity + 1 } : itm
      ));
    } else {
      setCart([...cart, {
        id: `cart-${Date.now()}`,
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: 1,
        image: product.image
      }]);
    }
  };

  // Remove from cart
  const removeFromCart = (pId: string) => {
    setCart(cart.filter(itm => itm.productId !== pId));
  };

  // Checkout and send order to backend database
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const totalSum = cart.reduce((acc, itm) => acc + (itm.price * itm.quantity), 0);
    try {
      const response = await fetch("/api/customer/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: activeUser.id,
          customerName: activeUser.name,
          items: cart,
          total: totalSum
        })
      });

      if (response.ok) {
        setCart([]);
        await fetchServerState(true);
        setActiveTab("ORDERS");
      }
    } catch (err) {
      console.error("Checkout failed:", err);
    }
  };

  // Submit Complaint via Gemini engine
  const handleRaiseComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!complaintText.trim()) return;

    setAnalyzingComplaint(true);
    setAnalyzedComplaintResult(null);

    try {
      const response = await fetch("/api/customer/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: activeUser.id,
          customerName: activeUser.name,
          orderId: complaintOrderId || undefined,
          text: complaintText
        })
      });

      if (response.ok) {
        const payload = await response.json();
        setAnalyzedComplaintResult(payload.complaint);
        setComplaintText("");
        setComplaintOrderId("");
        await fetchServerState(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzingComplaint(false);
    }
  };

  // Submit Review survey
  const handlePostReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewProductId || !reviewComment.trim()) return;
    const targetProduct = products.find(p => p.id === reviewProductId);
    if (!targetProduct) return;

    try {
      const response = await fetch("/api/customer/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: reviewProductId,
          productName: targetProduct.name,
          customerName: activeUser.name,
          rating: reviewRating,
          comment: reviewComment
        })
      });

      if (response.ok) {
        setReviewComment("");
        setReviewProductId("");
        await fetchServerState(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit refund request
  const handlePostRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundOrderId || !refundReason.trim() || refundAmount <= 0) return;

    try {
      const res = await fetch("/api/customer/refunds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: refundOrderId,
          customerName: activeUser.name,
          reason: refundReason,
          amount: refundAmount
        })
      });

      if (res.ok) {
        setRefundOrderId("");
        setRefundReason("");
        setRefundAmount(0);
        await fetchServerState(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit executive VP request
  const handleRegisterExecutiveReq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!execReqName || !execReqEmail || !execReqCompany || !execReqPosition) {
      setExecReqStatusMsg("Please fill in all requested fields.");
      return;
    }

    try {
      const res = await fetch("/api/auth/register-executive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: execReqName,
          email: execReqEmail,
          company: execReqCompany,
          position: execReqPosition
        })
      });

      if (res.ok) {
        const payload = await res.json();
        setExecReqStatusMsg(payload.message || "Submitted successfully!");
        setExecReqName("");
        setExecReqEmail("");
        setExecReqCompany("");
        setExecReqPosition("");
        await fetchServerState(true);
      } else {
        setExecReqStatusMsg("Submission error. Try again.");
      }
    } catch (err) {
      setExecReqStatusMsg("Connection error.");
    }
  };

  // Approve executive on Admin Desk
  const handleApproveExec = async (reqId: string) => {
    try {
      const response = await fetch(`/api/admin/requests/${reqId}/approve`, {
        method: "POST"
      });
      if (response.ok) {
        await fetchServerState(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Assistant chatbot client
  const handleSendChat = async (e?: React.FormEvent, presetQuery?: string) => {
    if (e) e.preventDefault();
    const query = presetQuery || chatInput;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `chat-usr-${Date.now()}`,
      sender: "executive",
      text: query,
      timestamp: new Date().toISOString()
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setSendingChat(true);

    try {
      const response = await fetch("/api/coo/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg]
        })
      });

      if (response.ok) {
        const payload = await response.json();
        setChatMessages((prev) => [...prev, payload.reply]);
      }
    } catch (err) {
      console.error("Chatbot fault:", err);
    } finally {
      setSendingChat(false);
    }
  };

  // Run Strategic simulation estimates
  const triggerSimulation = async (simId: string) => {
    setSimulating(true);
    try {
      const res = await fetch("/api/coo/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actionType: simId })
      });
      if (res.ok) {
        const payload = await res.json();
        setSimulationResult(payload);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSimulating(false);
    }
  };

  // Deploy simulated active strategic correction direct to company parameters
  const deployStrategyAction = async () => {
    if (!simulationResult) return;
    
    let title = "";
    if (activeSimId === "INCREASE_SUPPORT_STAFF") title = "Scale Executive Customer Support Crew";
    else if (activeSimId === "RETENTION_LOYALTY_CAMPAIGN") title = "Deploy Active Retention Promo Campaign";
    else if (activeSimId === "LOGISTICS_UPGRADE") title = "Bypass Supply Hub / Air Overdrive Route";
    else if (activeSimId === "REPLACE_FAULTY_AUDIO_BATCH") title = "Recall & Swap Earbud Factory Batch";

    try {
      const res = await fetch("/api/coo/execute-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actionType: activeSimId,
          cost: simulationResult.expectedCost,
          title
        })
      });

      if (res.ok) {
        // Display positive deployment alert
        await fetchServerState(true);
        alert(`STRATEGY DEPLOYED: "${title}" has been successfully executed with immediate outcome adjustments! Check Business Health gauges.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter product catalog by category selector
  const filteredProducts = activeCategory === "ALL" 
    ? products 
    : products.filter(p => p.category.toUpperCase() === activeCategory.toUpperCase());

  // Quick stats computed
  const unresolvedComplaintsCount = complaints.filter(c => c.status !== "RESOLVED" && c.status !== "CLOSED").length;
  
  return (
    <div className="flex flex-col min-h-screen bg-[#09090b] text-zinc-100 font-sans selection:bg-indigo-500/20 antialiased">
      
      {/* 🚀 DEMO CONTROLLER HUD HEADER (Floating sandbox configuration desk) */}
      <header className="sticky top-0 z-50 bg-[#0c0c0e]/95 backdrop-blur-xl border-b border-zinc-900 shadow-xl px-4 py-2">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Logo & Hackathon Identity */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center font-black text-xl italic text-white shadow-[0_0_15px_rgba(79,70,229,0.3)]">F</div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-wider text-zinc-100 uppercase">FlowMind AI COO</span>
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">HACKATHON 2026</span>
              </div>
              <p className="text-[10px] text-zinc-400">ShopSwift Tech Ecosystem • AI Decision Portal</p>
            </div>
          </div>

          {/* Quick Sandbox Actor Toggle Desk */}
          <div className="flex flex-wrap items-center gap-2 bg-zinc-950/60 p-1.5 rounded-xl border border-zinc-900/60">
            <span className="text-[10px] font-semibold text-zinc-500 uppercase px-2">Active Persona:</span>
            
            {/* Jane Doe (Customer) */}
            <button 
              onClick={() => handleUserChange({ id: "usr-cust-1", email: "jane.doe@gmail.com", name: "Jane Doe", role: "CUSTOMER", createdAt: "" })}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                activeUser.role === "CUSTOMER" && activeUser.id === "usr-cust-1"
                  ? "bg-zinc-900 text-amber-400 border border-zinc-800 shadow-inner"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Jane Doe (Customer)</span>
            </button>

            {/* Alex Mercer (COO) */}
            <button 
              onClick={() => handleUserChange({ id: "usr-exec", email: "coo@shopswift.com", name: "Alex Mercer", role: "EXECUTIVE", createdAt: "" })}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                activeUser.role === "EXECUTIVE"
                  ? "bg-zinc-900 text-indigo-400 border border-zinc-800 shadow-inner"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Alex Mercer (COO)</span>
            </button>

            {/* Sarah Connor (Admin) */}
            <button 
              onClick={() => handleUserChange({ id: "usr-admin", email: "admin@shopswift.com", name: "Sarah Connor", role: "ADMIN", createdAt: "" })}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all duration-200 flex items-center gap-1.5 ${
                activeUser.role === "ADMIN"
                  ? "bg-zinc-900 text-emerald-400 border border-zinc-800 shadow-inner"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Sarah Connor (Admin)</span>
            </button>
          </div>

          {/* Re-seed Reset Simulation Option */}
          <div className="flex items-center gap-2">
            <button 
              onClick={() => fetchServerState(false)} 
              disabled={refreshing}
              className="p-1.5 rounded-lg border border-zinc-900 bg-zinc-950/40 text-zinc-400 hover:text-white transition-colors"
              title="Manual Sync"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-indigo-400" : ""}`} />
            </button>
            <button 
              onClick={resetSimulationData}
              className="px-3 py-1.5 rounded-lg bg-red-950/20 border border-red-900/30 hover:border-red-700/50 hover:bg-red-950/40 text-red-400 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset 90d Demo Data</span>
            </button>
          </div>

        </div>
      </header>

      {/* 🧭 NAVIGATION FOOTPRINTS BASED ON SELECTED SESSION */}
      <div className="bg-zinc-950/40 py-2 border-b border-zinc-900/40">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs">
            {activeUser.role === "CUSTOMER" && (
              <>
                <button 
                  onClick={() => setActiveTab("STORE")} 
                  className={`px-3 py-1 rounded ${activeTab === "STORE" ? "bg-zinc-900 underline text-white" : "text-zinc-400"}`}
                >
                  Browse Store
                </button>
                <span className="text-zinc-800">/</span>
                <button 
                  onClick={() => setActiveTab("ORDERS")} 
                  className={`px-3 py-1 rounded relative ${activeTab === "ORDERS" ? "bg-zinc-900 underline text-white" : "text-zinc-400"}`}
                >
                  My Orders
                  {orders.filter(o => o.userId === activeUser.id).length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-amber-500 text-[8px] font-extrabold text-black px-1 rounded-full">
                      {orders.filter(o => o.userId === activeUser.id).length}
                    </span>
                  )}
                </button>
                <span className="text-zinc-800">/</span>
                <button 
                  onClick={() => setActiveTab("COMPLAINTS")} 
                  className={`px-3 py-1 rounded relative ${activeTab === "COMPLAINTS" ? "bg-zinc-900 underline text-white" : "text-zinc-400"}`}
                >
                  Complaint & Help Desk
                </button>
              </>
            )}
            {activeUser.role === "EXECUTIVE" && (
              <span className="text-indigo-400 font-bold px-3 py-1 uppercase tracking-wider bg-indigo-500/5 border border-indigo-500/10 rounded-md">
                💼 Executive Officer Boardroom Portal (Bento Deck View)
              </span>
            )}
            {activeUser.role === "ADMIN" && (
              <span className="text-emerald-400 font-bold px-3 py-1 uppercase tracking-wider bg-emerald-500/5 border border-emerald-500/10 rounded-md">
                🛡️ Internal Audit System Admin Console
              </span>
            )}
          </div>

          {/* Systems Live Indicator */}
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-950 rounded-full border border-zinc-900">
            <div className={`w-2 h-2 rounded-full ${unresolvedComplaintsCount > 1 ? "bg-amber-400 animate-pulse shadow-[0_0_8px_#fbbf24]" : "bg-emerald-500 shadow-[0_0_8px_#10b981]"}`}></div>
            <span className="text-[10px] text-zinc-400 font-mono">
              {unresolvedComplaintsCount > 1 ? `Logistics Pressure Alert (${unresolvedComplaintsCount} Backlogs)` : "All Core Systems Live"}
            </span>
          </div>
        </div>
      </div>

      {/* 🧩 CORE VIEW COMPARTMENT */}
      <main className="flex-grow p-4 md:p-6 max-w-7xl mx-auto w-full">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
            <p className="text-zinc-400 text-sm font-mono uppercase tracking-widest">Compiling live company metrics snapshot...</p>
          </div>
        ) : (
          <>
            {/* ========================================================= */}
            {/* COMPONENT A1: CUSTOMER VIEW ("ShopSwift Electronics" Catalog) */}
            {/* ========================================================= */}
            {activeUser.role === "CUSTOMER" && activeTab === "STORE" && (
              <div className="space-y-6">
                
                {/* Promo Hero card */}
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 to-[#100f16] border border-zinc-800 p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-4 max-w-xl">
                    <span className="px-2.5 py-1 text-[10px] font-bold bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 uppercase tracking-widest rounded-full">ShopSwift Tech Launch</span>
                    <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
                      Experience Zero Latency. <br /><span className="bg-gradient-to-r from-indigo-400 via-purple-500 to-pink-500 bg-clip-text text-transparent">Engineered for Executives.</span>
                    </h1>
                    <p className="text-zinc-400 text-xs md:text-sm leading-relaxed">
                      Shop premium ZenBooks, X-Stream phones and ANC Audiophile headphones backed with our state of the art automated instant support protection.
                    </p>
                  </div>
                  <div className="px-5 py-4 bg-zinc-950/60 border border-zinc-800 rounded-2xl flex flex-col items-center gap-1 text-center w-48">
                    <span className="text-[10px] text-zinc-500 uppercase font-mono">Your Satisfaction index</span>
                    <span className="text-3xl font-black text-amber-400">98%+</span>
                    <span className="text-[9px] text-emerald-400">SLA Protected Checkout</span>
                  </div>
                </div>

                {/* Categories bar & Active Cart telemetry */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {["ALL", "Laptops", "Smartphones", "Audio", "Gaming", "Accessories"].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-4 py-2 rounded-2xl text-xs font-semibold tracking-wider transition-all duration-200 ${
                          cat === activeCategory 
                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10" 
                            : "bg-zinc-900/50 hover:bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {/* Active Float Cart list trigger */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-400 font-mono">My Cart ({cart.length} unique items)</span>
                    {cart.length > 0 && (
                      <button 
                        onClick={() => {
                          if (confirm("Execute checkout? This orders the products and automatically updates the Executive Revenue dashboard live!")) {
                            handleCheckout();
                          }
                        }}
                        className="px-4 py-2 rounded-2xl bg-amber-500 text-black text-xs font-black tracking-wider shadow-lg shadow-amber-500/15 flex items-center gap-2 hover:bg-amber-400 transition"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>Checkout Now (${cart.reduce((s, c) => s + (c.price * c.quantity), 0).toLocaleString()})</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Product list bento design row */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts.map(prod => (
                    <div key={prod.id} className="group bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-800/80 rounded-3xl p-5 flex flex-col justify-between transition-all duration-300">
                      
                      {/* Product Thumbnail with stock flag */}
                      <div className="relative rounded-2xl overflow-hidden mb-4 bg-zinc-950 border border-zinc-800/40">
                        <img 
                          src={prod.image} 
                          alt={prod.name} 
                          className="w-full h-44 object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-90"
                        />
                        <div className="absolute top-3 left-3 bg-zinc-900/90 backdrop-blur border border-zinc-800 px-2.5 py-1 rounded-full text-[9px] font-bold text-zinc-300">
                          {prod.category}
                        </div>
                        {prod.stock < 50 ? (
                          <div className="absolute top-3 right-3 bg-red-950 border border-red-900 px-2.5 py-1 rounded-full text-[9px] font-bold text-red-400">
                            Low Stock: {prod.stock} left
                          </div>
                        ) : (
                          <div className="absolute top-3 right-3 bg-emerald-950 border border-emerald-900 px-2.5 py-1 rounded-full text-[9px] font-bold text-emerald-400">
                            Sufficient Stock ({prod.stock})
                          </div>
                        )}
                      </div>

                      {/* Info block */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="font-extrabold text-sm text-white group-hover:text-indigo-400 transition-colors">{prod.name}</h3>
                          <div className="flex items-center gap-1 text-xs text-amber-400 font-bold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 stroke-transparent" />
                            <span>{prod.rating}</span>
                          </div>
                        </div>
                        
                        <p className="text-xs text-zinc-400 leading-relaxed min-h-[36px]">
                          {prod.description}
                        </p>

                        <div className="flex items-center justify-between pt-3 border-t border-zinc-900">
                          <div>
                            <span className="text-[10px] text-zinc-500 uppercase font-mono block">Retail Price</span>
                            <span className="text-lg font-black text-white">${prod.price.toLocaleString()}</span>
                          </div>
                          
                          {/* Buy Button */}
                          <button
                            onClick={() => addToCart(prod)}
                            className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-indigo-600 text-zinc-100 hover:text-white text-xs font-bold transition-all duration-200 flex items-center gap-1.5 border border-zinc-700/60"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  ))}
                </div>

                {/* Shopping Details Widget (Bento layout) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-900/20 p-6 rounded-3xl border border-zinc-800">
                  <div className="space-y-4">
                    <h4 className="text-xs font-black tracking-widest text-zinc-400 uppercase flex items-center gap-2">
                      <ShoppingCart className="w-4 h-4 text-indigo-400" />
                      <span>Shopping Cart Detail Pane</span>
                    </h4>
                    {cart.length === 0 ? (
                      <p className="p-8 text-center text-xs text-zinc-500 border border-dashed border-zinc-800 rounded-2xl bg-zinc-950/20">
                        Your cart is empty. Tap products to populate.
                      </p>
                    ) : (
                      <div className="space-y-3 max-h-72 overflow-y-auto">
                        {cart.map(itm => (
                          <div key={itm.productId} className="flex items-center justify-between p-3 bg-zinc-950/60 rounded-xl border border-zinc-900">
                            <div className="flex items-center gap-3">
                              <img src={itm.image} alt="" className="w-10 h-10 object-cover rounded-lg" />
                              <div>
                                <span className="font-bold text-xs block text-white">{itm.productName}</span>
                                <span className="text-[10px] text-zinc-500 font-mono">${itm.price} x {itm.quantity}</span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-xs font-extrabold text-indigo-400 font-mono">${(itm.price * itm.quantity).toLocaleString()}</span>
                              <button 
                                onClick={() => removeFromCart(itm.productId)}
                                className="p-1 rounded text-red-400 hover:bg-red-950/30 hover:text-red-500 transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black tracking-widest text-zinc-400 uppercase flex items-center gap-2">
                      <Star className="w-4 h-4 text-amber-400" />
                      <span>Provide Product Review Survey</span>
                    </h4>
                    <form onSubmit={handlePostReview} className="space-y-3 bg-zinc-950/40 p-4 rounded-2xl border border-zinc-800">
                      <div>
                        <label className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Select Product Purchased</label>
                        <select 
                          value={reviewProductId} 
                          onChange={(e) => setReviewProductId(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-850 px-3 py-2 rounded-xl text-xs text-white"
                          required
                        >
                          <option value="">-- Choose Product --</option>
                          {products.map(p => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Rating Stars</label>
                          <div className="flex gap-1.5 items-center bg-zinc-900 p-2 rounded-xl border border-zinc-850">
                            {[1, 2, 3, 4, 5].map(val => (
                              <button
                                type="button"
                                key={val}
                                onClick={() => setReviewRating(val)}
                                className="hover:scale-110 transition"
                              >
                                <Star className={`w-4 h-4 ${val <= reviewRating ? "fill-amber-400 text-transparent" : "text-zinc-650"}`} />
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-end">
                          <button 
                            type="submit"
                            className="w-full bg-indigo-600 hover:bg-indigo-500 px-4 py-2.5 rounded-xl text-xs font-black text-white hover:shadow-lg hover:shadow-indigo-600/10 transition"
                          >
                            Publish Review
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Comment & Feedback</label>
                        <textarea
                          placeholder="Type your authentic feedback..."
                          rows={2}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          className="w-full bg-zinc-900 border border-zinc-850 px-3 py-2 rounded-xl text-xs text-white"
                          required
                        />
                      </div>
                    </form>
                  </div>
                </div>

              </div>
            )}

            {/* ========================================================= */}
            {/* COMPONENT A2: MY ORDERS LIST (Customer view tracking orders) */}
            {/* ========================================================= */}
            {activeUser.role === "CUSTOMER" && activeTab === "ORDERS" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold tracking-wider text-white">📦 Your Historical Order Log</h2>
                  <button onClick={() => setActiveTab("STORE")} className="text-xs text-indigo-400 hover:underline">← Back to shop catalog</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Order tracking records */}
                  <div className="md:col-span-2 space-y-4">
                    {orders.filter(o => o.userId === activeUser.id).length === 0 ? (
                      <div className="bg-zinc-900/40 p-12 text-center rounded-3xl border border-zinc-800 flex flex-col items-center gap-3">
                        <Inbox className="w-12 h-12 text-zinc-650" />
                        <h4 className="font-extrabold text-sm text-zinc-400">No active purchases registered under your user profile.</h4>
                        <button onClick={() => setActiveTab("STORE")} className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition">Shop our collection</button>
                      </div>
                    ) : (
                      orders.filter(o => o.userId === activeUser.id).map(ord => (
                        <div key={ord.id} className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 space-y-4">
                          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-zinc-9d0 pb-3 gap-2">
                            <div>
                              <span className="text-[10px] text-zinc-500 font-mono block">ORDER NO.</span>
                              <span className="font-black text-sm text-indigo-400">{ord.id}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-500 font-mono block">PURCHASE DATE</span>
                              <span className="text-xs text-zinc-300">{new Date(ord.createdAt).toLocaleString()}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-500 font-mono block">DELIVERY STATUS INDICATOR</span>
                              <span className={`px-2.5 py-1 text-[9px] font-bold tracking-widest rounded-full uppercase ${
                                ord.status === "DELIVERED" || ord.status === "COMPLETED"
                                  ? "bg-emerald-950 border border-emerald-900 text-emerald-400"
                                  : "bg-amber-950 border border-amber-900 text-amber-400 animate-pulse"
                              }`}>
                                {ord.status}
                              </span>
                            </div>
                            <div>
                              <span className="text-[10px] text-zinc-500 font-mono block">GRAND TOTAL</span>
                              <span className="font-extrabold text-white text-sm">${ord.total.toLocaleString()}</span>
                            </div>
                          </div>

                          {/* Line items details */}
                          <div className="space-y-2">
                            <span className="text-[11px] text-zinc-400 uppercase font-mono block">Items ordered</span>
                            {ord.items.map((itm, i) => (
                              <div key={i} className="flex items-center justify-between text-xs py-1.5 border-b border-zinc-950/40">
                                <span className="font-bold text-zinc-350">{itm.name} <span className="text-[10px] text-zinc-500">x{itm.quantity}</span></span>
                                <span className="font-mono text-zinc-400">${(itm.price * itm.quantity).toLocaleString()}</span>
                              </div>
                            ))}
                          </div>

                          {/* Quick delivery progression illustration */}
                          <div className="pt-2 flex items-center justify-between">
                            <div className="flex gap-4 items-center">
                              <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">Transit status log:</span>
                              <div className="flex items-center gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-indigo-500"></div>
                                <span className="text-[10px] text-zinc-300 font-mono">Fulfillment Center Receipt</span>
                              </div>
                              <ChevronRight className="w-3 h-3 text-zinc-800" />
                              <div className="flex items-center gap-1.5">
                                <div className={`w-2.5 h-2.5 rounded-full ${ord.status !== "PENDING" ? "bg-indigo-500" : "bg-zinc-800"}`}></div>
                                <span className="text-[10px] text-zinc-300 font-mono">Warehouse sorting</span>
                              </div>
                              <ChevronRight className="w-3 h-3 text-zinc-800" />
                              <div className={`flex items-center gap-1.5 ${ord.status === "DELIVERED" ? "text-emerald-400" : "text-zinc-500"}`}>
                                <Check className="w-3.5 h-3.5" />
                                <span className="text-[10px] font-mono">Fenced client handoff</span>
                              </div>
                            </div>
                          </div>
                          
                        </div>
                      ))
                    )}
                  </div>

                  {/* Complaint Quick Trigger & Dispute Side Bar layout */}
                  <div className="space-y-6">
                    <div className="bg-zinc-900/40 border border-red-950/40 p-6 rounded-3xl space-y-4">
                      <div className="flex items-center gap-2.5 text-red-400">
                        <AlertOctagon className="w-5 h-5" />
                        <h3 className="text-xs font-black uppercase tracking-wider">Raise Client Dispute</h3>
                      </div>
                      <p className="text-zinc-400 text-xs leading-relaxed">
                        Unhappy with shipping times, defective batch or billing anomaly? Type a complaint below. 
                        Our server-side **Gemini AI engine** analyzes findings to spawn automated high priority service tickets instantly.
                      </p>
                      
                      <form onSubmit={handleRaiseComplaint} className="space-y-3">
                        <div>
                          <label className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Assign Incident to Order # (Optional)</label>
                          <select 
                            value={complaintOrderId}
                            onChange={(e) => setComplaintOrderId(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                          >
                            <option value="">-- Choose Order --</option>
                            {orders.filter(o => o.userId === activeUser.id).map(o => (
                              <option key={o.id} value={o.id}>{o.id} (${o.total})</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] text-zinc-400 uppercase font-mono block mb-1">Complaint Description</label>
                          <textarea
                            placeholder="Example: My ZenBook order has been delayed and nobody is responding at the warehouse!"
                            rows={3}
                            value={complaintText}
                            onChange={(e) => setComplaintText(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={analyzingComplaint}
                          className="w-full py-2.5 bg-red-600 hover:bg-red-500 active:scale-95 disabled:opacity-55 transition text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 inline-block shadow-lg shadow-red-950/30 font-black cursor-pointer"
                        >
                          {analyzingComplaint ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin text-white" />
                              <span>Gemini Analyzing Complaint Metrics...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4 text-amber-300" />
                              <span>Submit Complaint via Gemini AI</span>
                            </>
                          )}
                        </button>
                      </form>

                      {/* Display analysis output */}
                      {analyzedComplaintResult && (
                        <div className="mt-4 p-4 rounded-2xl bg-zinc-950 border border-red-900/30 space-y-3">
                          <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                            ✓ Success: Analysis Locked
                          </span>
                          
                          <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-400">
                            <div className="bg-zinc-900 px-3 py-2 rounded-xl">
                              <span className="text-[9px] text-zinc-500 block">Sentiment Classified:</span>
                              <span className="font-extrabold capitalize text-red-400">{analyzedComplaintResult.sentiment}</span>
                            </div>
                            <div className="bg-zinc-900 px-3 py-2 rounded-xl border border-red-900/20">
                              <span className="text-[9px] text-zinc-500 block">Severity Score:</span>
                              <span className="font-extrabold uppercase text-amber-400">{analyzedComplaintResult.severity}</span>
                            </div>
                            <div className="bg-zinc-900 px-3 py-2 rounded-xl">
                              <span className="text-[9px] text-zinc-500 block">Assigned Topic:</span>
                              <span className="font-extrabold uppercase text-indigo-400">{analyzedComplaintResult.category}</span>
                            </div>
                            <div className="bg-zinc-900 px-3 py-2 rounded-xl">
                              <span className="text-[9px] text-zinc-500 block">Assigned SLA Priority:</span>
                              <span className="font-extrabold text-white">NORMAL SUPPORT</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Refund Desk */}
                    <div className="bg-zinc-900/40 border border-zinc-800 p-6 rounded-3xl space-y-4">
                      <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-1.5"><DollarSign className="w-4 h-4 text-emerald-400" /> Request Refund Ticket</h4>
                      <form onSubmit={handlePostRefund} className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[9px] text-zinc-500 uppercase block mb-1">Order #</label>
                            <input 
                              type="text" 
                              placeholder="ord-1002"
                              value={refundOrderId}
                              onChange={(e) => setRefundOrderId(e.target.value)}
                              className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                              required
                            />
                          </div>
                          <div>
                            <label className="text-[9px] text-zinc-500 uppercase block mb-1">Amount ($)</label>
                            <input 
                              type="number" 
                              value={refundAmount === 0 ? "" : refundAmount}
                              onChange={(e) => setRefundAmount(Number(e.target.value))}
                              placeholder="249"
                              className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-[9px] text-zinc-500 uppercase block mb-1">Reason for refund request</label>
                          <input 
                            type="text" 
                            placeholder="Defective left earbud crackling"
                            value={refundReason}
                            onChange={(e) => setRefundReason(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                            required
                          />
                        </div>
                        <button type="submit" className="w-full bg-zinc-850 hover:bg-zinc-800 py-2 rounded-xl text-xs font-semibold text-zinc-300 transition">
                          Submit Refund Request
                        </button>
                      </form>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* ========================================================= */}
            {/* COMPONENT A3: HELP DESK / TICKETS COMPRESSION */}
            {/* ========================================================= */}
            {activeUser.role === "CUSTOMER" && activeTab === "COMPLAINTS" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-black text-white">📋 Active Disputes & AI Escalations</h2>
                  <button onClick={() => setActiveTab("STORE")} className="text-xs text-indigo-400 hover:underline">← Buy Products</button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Complaints Log */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest">A1. Filed Complaints Analects</h3>
                    {complaints.filter(c => c.userId === activeUser.id).length === 0 ? (
                      <p className="p-8 text-center bg-zinc-900/40 text-xs text-zinc-500 rounded-3xl border border-zinc-800">No registered complaints. Fill out form inside "My Orders" view.</p>
                    ) : (
                      complaints.filter(c => c.userId === activeUser.id).map(cmp => (
                        <div key={cmp.id} className="bg-zinc-900/40 p-5 rounded-3xl border border-zinc-800 space-y-3">
                          <div className="flex justify-between items-center bg-zinc-950/60 p-2 rounded-xl border border-zinc-900">
                            <div>
                              <span className="text-[9px] text-zinc-500 font-mono">COMPLAINT ID:</span>
                              <span className="text-xs font-extrabold text-white ml-2">{cmp.id}</span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                              cmp.sentiment === "negative" ? "bg-red-950 text-red-400" : "bg-zinc-900 text-zinc-400"
                            }`}>{cmp.sentiment} sentiment</span>
                          </div>
                          
                          <p className="text-xs italic text-zinc-300">
                            "{cmp.text}"
                          </p>

                          <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-zinc-400">
                            <span className="p-1 text-center bg-zinc-900 rounded">Category: <span className="text-indigo-400 capitalize">{cmp.category}</span></span>
                            <span className="p-1 text-center bg-zinc-900 rounded">Risk Status: <span className="text-amber-400 capitalize">{cmp.severity}</span></span>
                            <span className="p-1 text-center bg-indigo-950/30 rounded text-indigo-300">Confidence: {Math.round(cmp.confidence * 100)}%</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Operational Tickets Generated */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest font-bold">A2. Automated Service Tickets Spatials</h3>
                    {tickets.length === 0 ? (
                      <p className="p-8 text-center bg-zinc-900/40 text-xs text-zinc-500 rounded-3xl border border-zinc-800">No active support tickets.</p>
                    ) : (
                      tickets.map(t => {
                        const referenceCmp = complaints.find(c => c.id === t.complaintId);
                        return (
                          <div key={t.id} className="bg-zinc-900/40 p-5 rounded-3xl border border-zinc-840 space-y-3">
                            <div className="flex justify-between items-center text-xs">
                              <span className="text-indigo-400 font-extrabold">{t.id}</span>
                              <span className={`px-2 py-0.5 text-[8px] font-bold rounded-full ${
                                t.status === "RESOLVED"
                                  ? "bg-emerald-950 border border-emerald-900 text-emerald-400"
                                  : "bg-amber-950 border border-amber-900 text-amber-400"
                              }`}>
                                {t.status}
                              </span>
                            </div>
                            <span className="block text-xs font-extrabold text-white">"{t.issueSummary}"</span>
                            <div className="flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                              <span>Assignee: <span className="text-zinc-350">{t.assignee}</span></span>
                              <span>Priority: <span className="text-red-400 font-extrabold">{t.priority}</span></span>
                            </div>
                            {referenceCmp && (
                              <div className="p-2 bg-zinc-950/80 rounded-xl text-[10px] border border-zinc-900 text-zinc-400">
                                Assigned after analyzing original complaint: <span className="text-zinc-300 italic">{referenceCmp.id}</span>
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>

                </div>
              </div>
            )}


            {/* ========================================================= */}
            {/* COMPONENT B: EXECUTIVE BOARDROOM (Bento Grid Dashboard Layout) */}
            {/* ========================================================= */}
            {activeUser.role === "EXECUTIVE" && activeTab === "EXECUTIVE" && (
              <div className="space-y-5">
                
                {/* Executive Top Title row & seed status card */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-3xl bg-zinc-900/40 border border-indigo-500/15">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/10 flex items-center justify-center border border-indigo-500/25">
                      <LayoutDashboard className="w-5 h-5 text-indigo-400" />
                    </div>
                    <div>
                      <h2 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                        <span>FLOWMIND EXECUTIVE INTELLIGENCE cockpit</span>
                      </h2>
                      <p className="text-xs text-zinc-400">Real-Time Data Streams synced directly with client chat feeds</p>
                    </div>
                  </div>
                  
                  {/* Stats quick panel */}
                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
                    <div className="bg-zinc-950 px-3.5 py-1.5 rounded-xl border border-zinc-900 text-zinc-400">
                      Unresolved: <span className="text-amber-400 font-bold">{unresolvedComplaintsCount} Incidents</span>
                    </div>
                    <div className="bg-zinc-950 px-3.5 py-1.5 rounded-xl border border-zinc-900 text-zinc-400">
                      SLA Solved: <span className="text-emerald-400 font-bold">{complaints.filter(c => c.status === "RESOLVED").length} Items</span>
                    </div>
                    <div className="bg-zinc-950 px-3.5 py-1.5 rounded-xl border border-zinc-900 text-zinc-400">
                      Deployed Actions: <span className="text-indigo-400 font-bold">{executiveActions.length} Strategic Runs</span>
                    </div>
                  </div>
                </div>

                {/* 📊 COMPLEX BENTO GRID FRAMEWORK */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 auto-rows-[160px] md:auto-rows-[170px]">
                  
                  {/* BENTO 1: BUSINESS HEALTH GAUGE (col-span-4 row-span-2) */}
                  <div className="md:col-span-4 md:row-span-2 bg-[#0d0d10] border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between hover:border-zinc-700/80 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Business Health Score</h4>
                        <p className="text-[44px] font-black text-white leading-tight">
                          {businessHealth ? businessHealth.overallScore : "84"}
                          <span className="text-xs text-emerald-400 font-bold ml-1.5">✓ STABLE</span>
                        </p>
                      </div>
                      <div className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-850 text-[9px] font-mono text-zinc-400">
                        Goal: &gt;80
                      </div>
                    </div>

                    {/* Progress score indicators */}
                    <div className="space-y-2 pt-2">
                      <div>
                        <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-0.5">
                          <span>Revenue index (30%)</span>
                          <span className="text-indigo-400 font-bold">{businessHealth ? businessHealth.revenueScore : 92}%</span>
                        </div>
                        <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500" style={{ width: `${businessHealth ? businessHealth.revenueScore : 92}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-0.5">
                          <span>Client Sentiment rating (25%)</span>
                          <span className="text-purple-405 font-bold text-purple-400">{businessHealth ? businessHealth.sentimentScore : 78}%</span>
                        </div>
                        <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500" style={{ width: `${businessHealth ? businessHealth.sentimentScore : 78}%` }}></div>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[10px] text-zinc-400 font-mono mb-0.5">
                          <span>Complaint Suppression (20%)</span>
                          <span className="text-red-405 font-bold text-red-400">{businessHealth ? businessHealth.complaintScore : 85}%</span>
                        </div>
                        <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                          <div className="h-full bg-red-500" style={{ width: `${businessHealth ? businessHealth.complaintScore : 85}%` }}></div>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[9px] font-mono text-zinc-500 pt-1">
                        <div className="bg-zinc-950 p-1.5 rounded-lg border border-zinc-900/60 flex flex-col">
                          <span>Support Eff. (10%)</span>
                          <span className="text-white text-xs font-black">{metrics.supportEfficiency}%</span>
                        </div>
                        <div className="bg-zinc-950 p-1.5 rounded-lg border border-zinc-900/60 flex flex-col">
                          <span>Retention Index (15%)</span>
                          <span className="text-white text-xs font-black">{metrics.customerRetention}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BENTO 2: REVENUE FORECAST GRAPH (col-span-8 row-span-2) */}
                  <div className="md:col-span-8 md:row-span-2 bg-[#0d0d10] border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between hover:border-zinc-700/80 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">90-Day Revenue Trend Historiograph</span>
                        <p className="text-xl font-extrabold text-white">Daily Average: $9,380</p>
                      </div>
                      
                      {/* Live flashing tag */}
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                        <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></div>
                        <span className="text-[9px] font-bold text-indigo-400 uppercase">Live Pipeline</span>
                      </div>
                    </div>

                    {/* Pure High-Contrast Custom SVG Chart to represent the 90-day trajectory in pixel precision */}
                    <div className="flex-grow w-full h-24 pt-3 flex items-end">
                      <div className="relative w-full h-full flex items-end justify-between px-2">
                        {/* Static vertical scale indicators */}
                        <div className="absolute top-1 left-1 text-[8px] font-mono text-zinc-650 flex flex-col gap-1 z-0">
                          <span>$14,000 max</span>
                          <span>$6,000 base</span>
                        </div>
                        
                        {/* Render 20 column points of the 90-day history */}
                        {revenueHistory.slice(-22).map((rev, idx) => {
                          // Height percentages
                          const pct = Math.max(15, Math.min(100, Math.round((rev.amount / 14000) * 100)));
                          const isToday = idx === 18;
                          const isFuture = idx > 18;

                          return (
                            <div key={idx} className="flex-grow flex flex-col items-center justify-end h-full group relative px-0.5">
                              {/* Hover state values */}
                              <div className="absolute -top-7 hidden group-hover:block bg-zinc-950/95 border border-zinc-800 rounded px-1.5 py-0.5 text-[8px] text-white font-mono z-50 pointer-events-none whitespace-nowrap leading-none">
                                {rev.date} : ${rev.amount.toLocaleString()}
                              </div>
                              
                              <div 
                                className={`w-full rounded-t transition-all duration-300 ${
                                  isToday 
                                    ? "bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-[0_0_12px_#6366f1]" 
                                    : isFuture 
                                      ? "bg-zinc-850/30 border-t border-dashed border-zinc-600" 
                                      : "bg-indigo-950/30 group-hover:bg-indigo-500/25"
                                }`}
                                style={{ height: `${pct}%` }}
                              >
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Chart legends */}
                    <div className="flex justify-between text-[9px] font-mono text-zinc-500 border-t border-zinc-900 pt-2 shrink-0">
                      <span>90 days ago</span>
                      <span>Product Spike</span>
                      <span className="text-zinc-400 font-bold">Today (Jun 07)</span>
                      <span className="text-zinc-600 italic">Predictive (7d)</span>
                    </div>
                  </div>

                  {/* BENTO 3: CRISIS PREVENTION / RISK CENTER (col-span-4 row-span-2) */}
                  <div className="md:col-span-4 md:row-span-2 bg-red-950/15 border border-red-900/35 rounded-3xl p-5 flex flex-col justify-between hover:border-red-900/50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]"></div>
                        <h4 className="text-[10px] font-black text-red-400 uppercase tracking-widest">Crisis Prevention Center</h4>
                      </div>

                      {/* Risks interactive list selector */}
                      <div className="space-y-2.5 max-h-36 overflow-y-auto pr-1">
                        {riskAlerts.map(risk => (
                          <div 
                            key={risk.id}
                            onClick={() => setSelectedRiskType(risk.type)}
                            className={`p-2.5 rounded-2xl cursor-pointer border transition-all ${
                              selectedRiskType === risk.type 
                                ? "bg-red-900/15 border-red-800" 
                                : "bg-zinc-950/40 border-zinc-900"
                            }`}
                          >
                            <div className="flex justify-between items-center text-[10px] mb-1">
                              <span className="font-extrabold text-red-400 uppercase tracking-wider">{risk.type} Crisis</span>
                              <span className="font-mono text-zinc-400">Score: {risk.score}</span>
                            </div>
                            <h5 className="text-xs font-bold text-white line-clamp-1">{risk.title}</h5>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Risk correction advice box */}
                    {riskAlerts.length > 0 && (
                      <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-red-900/20 text-[10px] text-zinc-400">
                        <span className="text-red-400 font-bold block mb-1">AI Mitigation Recommendation:</span>
                        {riskAlerts.find(rk => rk.type === selectedRiskType)?.recommendation || "Select active risk details above."}
                      </div>
                    )}
                  </div>

                  {/* BENTO 4: ROOT CAUSE ANALYSIS ENGINE (col-span-4 row-span-2) */}
                  <div className="md:col-span-4 md:row-span-2 bg-[#0d0d10] border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between hover:border-zinc-700/80 transition-colors">
                    <div>
                      <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-3">Complaint Root Causes Map</h4>
                      
                      {/* List of Causes */}
                      <div className="space-y-3">
                        {rootCauses.map(rc => (
                          <div key={rc.id} className="space-y-1">
                            <div className="flex justify-between items-center text-[11px]">
                              <span className="font-bold text-zinc-300">{rc.cause}</span>
                              <span className="font-mono text-indigo-400 font-bold bg-indigo-500/5 px-1.5 rounded">{rc.percentageMatches}% match</span>
                            </div>
                            <div className="h-1 bg-zinc-950 rounded-full overflow-hidden">
                              <div className="h-full bg-indigo-500/80" style={{ width: `${rc.percentageMatches}%` }}></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Root evidence analysis */}
                    <div className="bg-zinc-950/60 p-2.5 rounded-xl border border-zinc-900 text-[9.5px] text-zinc-400 leading-relaxed pt-2">
                      <span className="font-bold text-white uppercase block mb-1 font-mono">Current Logistics Telemetry:</span>
                      {rootCauses[0]?.evidence || "Awaiting complaints analyze stream."}
                    </div>
                  </div>

                  {/* BENTO 5: STRATEGIC ACTION SIMULATOR (col-span-4 row-span-2) */}
                  <div className="md:col-span-4 md:row-span-2 bg-indigo-950/5 border border-indigo-500/20 rounded-3xl p-5 flex flex-col justify-between hover:border-indigo-500/35 transition-colors">
                    <div>
                      <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-2.5">Active Strategy Decision Board</h4>
                      
                      {/* Selector buttons */}
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { id: "INCREASE_SUPPORT_STAFF", label: "Scale Support" },
                          { id: "RETENTION_LOYALTY_CAMPAIGN", label: "Promo Campaign" },
                          { id: "LOGISTICS_UPGRADE", label: "Bypass Hub" },
                          { id: "REPLACE_FAULTY_AUDIO_BATCH", label: "Swap Earbuds" }
                        ].map(act => (
                          <button
                            key={act.id}
                            onClick={() => setActiveSimId(act.id)}
                            className={`p-2 rounded-xl text-[10px] font-bold text-center border transition-all ${
                              activeSimId === act.id 
                                ? "bg-indigo-600 border-indigo-500 text-white" 
                                : "bg-zinc-950/50 border-zinc-900 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {act.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Simulation Estimates */}
                    <div className="bg-zinc-950/60 p-3 rounded-2xl border border-indigo-900/10 space-y-2">
                      <div className="flex justify-between text-[11px] font-mono border-b border-zinc-900 pb-1">
                        <span className="text-zinc-500">Capex Spend:</span>
                        <span className="text-amber-400 font-bold">${simulationResult ? simulationResult.expectedCost.toLocaleString() : "4,500"}</span>
                      </div>
                      <div className="text-[10px] text-zinc-300 leading-relaxed italic">
                        "{simulationResult ? simulationResult.expectedImpact : "Calculated support crew multipliers."}"
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-[9px] text-zinc-400 font-mono text-center">
                        <div className="bg-zinc-900/80 p-1.5 rounded-lg">
                          <span>Risk Decay</span>
                          <span className="block text-emerald-400 font-bold">-{simulationResult ? simulationResult.riskReduction : 42}%</span>
                        </div>
                        <div className="bg-zinc-900/80 p-1.5 rounded-lg">
                          <span>Revenue Lift</span>
                          <span className="block text-indigo-400 font-bold">+{simulationResult ? simulationResult.revenueImprovement : 3.5}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Deploy strategic correction button */}
                    <button 
                      onClick={deployStrategyAction}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-black tracking-widest text-center cursor-pointer rounded-xl transition shadow-lg shadow-indigo-600/10 uppercase"
                    >
                      ✓ Deployed Active Strategy
                    </button>
                  </div>

                  {/* BENTO 6: COO ASSISTANT GEOMATIC CHAT DESK (col-span-8 row-span-3) */}
                  <div className="md:col-span-8 md:row-span-3 bg-[#0d0d10] border border-indigo-500/15 rounded-3xl p-5 flex flex-col justify-between hover:border-indigo-500/25 transition-colors">
                    
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">COO assistant chat desk</h4>
                          <p className="text-[9px] text-zinc-500">Ask strategic questions powered by Google Gemini-3.5-Flash</p>
                        </div>
                      </div>

                      {/* Telemetry info */}
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded-full border border-emerald-500/10">
                        Context Length: ~4k tokens auto-snapshot
                      </span>
                    </div>

                    {/* Chat Messages area */}
                    <div className="flex-grow my-4 overflow-y-auto space-y-3.5 max-h-[290px] pr-2">
                      {chatMessages.map(msg => (
                        <div key={msg.id} className={`flex gap-3 text-xs ${msg.sender === "executive" ? "justify-end" : "justify-start"}`}>
                          
                          {/* Logo if bot */}
                          {msg.sender !== "executive" && (
                            <div className="w-5 h-5 bg-indigo-500/20 text-indigo-400 rounded flex items-center justify-center shrink-0 mt-0.5">
                              🤖
                            </div>
                          )}

                          <div 
                            className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                              msg.sender === "executive" 
                                ? "bg-indigo-600 text-white font-medium" 
                                : "bg-zinc-900 border border-zinc-800 text-zinc-350"
                            }`}
                          >
                            {/* Render text with line breaks preserved */}
                            <p className="whitespace-pre-line">{msg.text}</p>
                            <span className="block text-[8px] text-zinc-500 font-mono mt-1 text-right">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                        </div>
                      ))}

                      {sendingChat && (
                        <div className="flex gap-3 text-xs justify-start items-center">
                          <div className="w-5 h-5 bg-indigo-500/20 text-indigo-400 rounded flex items-center justify-center">
                            🤖
                          </div>
                          <div className="p-3 rounded-2xl bg-zinc-900 text-zinc-500 italic flex items-center gap-1.5 border border-zinc-850">
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                            <span>AI COO is evaluating logistics delay matrices...</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Quick inquiry chips */}
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                      <span className="text-[9px] font-mono text-zinc-500">Quick inquiries:</span>
                      {[
                        "Why are complaints increasing?",
                        "What are our biggest risks?",
                        "What is hurting revenue?",
                        "How can we reduce churn?"
                      ].map((chip) => (
                        <button
                          key={chip}
                          onClick={() => handleSendChat(undefined, chip)}
                          className="px-2.5 py-1 bg-zinc-950 hover:bg-zinc-900 border border-zinc-900 rounded-full text-[9.5px] text-zinc-400 hover:text-white transition cursor-pointer"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    {/* Input box */}
                    <form onSubmit={handleSendChat} className="relative">
                      <input
                        type="text"
                        placeholder="Inquire about ShopSwift sales trends, supply bottlenecks, or risk values..."
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                        required
                      />
                      <button 
                        type="submit" 
                        className="absolute right-2 top-1.5 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>

                  </div>

                  {/* BENTO 7: REALTIME LIVE OPERATIONS STREAM FEED (col-span-4 row-span-3) */}
                  <div className="md:col-span-4 md:row-span-3 bg-[#0d0d10] border border-zinc-800 rounded-3xl p-5 flex flex-col justify-between hover:border-zinc-700/80 transition-colors">
                    <div>
                      <div className="flex items-center justify-between border-b border-zinc-900 pb-2 mb-3">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">Real-Time Event Engine</h4>
                        </div>
                        <span className="text-[10px] font-mono text-zinc-500">Supabase Socket simulated</span>
                      </div>

                      {/* Feed content scrollable */}
                      <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                        {events.map((evt, index) => (
                          <div 
                            key={evt.id} 
                            className={`p-2.5 rounded-2xl text-[11px] border transition-all duration-300 ${
                              index === 0 
                                ? "bg-indigo-950/15 border-indigo-700/40 animate-pulse" 
                                : "bg-zinc-950/50 border-zinc-900"
                            }`}
                          >
                            <div className="flex justify-between items-center text-[10px] text-zinc-500 mb-1">
                              <span className="font-mono text-indigo-400 font-bold">{evt.type}</span>
                              <span>{new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                            </div>
                            <span className="text-zinc-250 leading-relaxed block">{evt.message}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Simulation metrics parameters status bar */}
                    <div className="pt-3 border-t border-zinc-900">
                      <span className="text-[9px] font-bold text-zinc-650 uppercase block mb-1">Telemetry Metrics status:</span>
                      <div className="grid grid-cols-3 gap-2 text-center text-[9px] font-mono text-zinc-400">
                        <div className="bg-zinc-950 p-1.5 rounded-lg">
                          <span>Support SLA</span>
                          <span className="block text-emerald-400 font-bold">{metrics.supportEfficiency}%</span>
                        </div>
                        <div className="bg-zinc-950 p-1.5 rounded-lg">
                          <span>Retention Index</span>
                          <span className="block text-indigo-400 font-bold">{metrics.customerRetention}%</span>
                        </div>
                        <div className="bg-zinc-950 p-1.5 rounded-lg">
                          <span>Logistics Speed</span>
                          <span className="block text-purple-400 font-bold">{metrics.logisticsSpeed}%</span>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

                {/* DYNAMIC EXECUTIVE BRIEFING BANNER */}
                <div className="bg-zinc-900/50 rounded-3xl border border-zinc-800 p-6">
                  <div className="flex items-center gap-2 text-amber-400 mb-3">
                    <Award className="w-5 h-5" />
                    <h3 className="text-sm font-black uppercase tracking-wider">FlowMind Executive Action Briefing</h3>
                  </div>
                  <p className="text-zinc-400 text-xs leading-relaxed">
                    Corporate health index settles at **{businessHealth ? businessHealth.overallScore : "84"}/100**. 
                    Your biggest opportunities exist in maximizing premium **Laptops ZenBook conversions** and deploying the regional **logistics upgrade program**.
                  </p>
                </div>

              </div>
            )}


            {/* ========================================================= */}
            {/* COMPONENT C: CORPORATE ADMIN PANEL */}
            {/* ========================================================= */}
            {activeUser.role === "ADMIN" && activeTab === "ADMIN" && (
              <div className="space-y-6">
                
                {/* Title */}
                <div className="p-5 rounded-3xl bg-zinc-900/40 border border-emerald-500/10 flex flex-col md:flex-row justify-between md:items-center gap-4">
                  <div>
                    <h2 className="text-lg font-black text-white uppercase tracking-tight">Corporate Audit Telemetry Desk</h2>
                    <p className="text-xs text-zinc-400">Approve pending officer role credentials & review live databases logs</p>
                  </div>
                  
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2.5 py-1 border border-emerald-500/20 rounded-full">
                    Role: Sarah Connor (Supreme Administrator)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Executive Requests Panel */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest">VP Officer Signups Backlogs</h3>
                    {executiveRequests.length === 0 ? (
                      <p className="p-8 text-center bg-zinc-900/40 text-xs text-zinc-500 rounded-3xl border border-zinc-805">No outstanding executive requests.</p>
                    ) : (
                      <div className="space-y-3">
                        {executiveRequests.map(req => (
                          <div key={req.id} className="bg-zinc-900/40 p-4 rounded-3xl border border-zinc-800 flex justify-between items-center">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-black text-white">{req.name}</span>
                                <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                                  req.status === "PENDING" ? "bg-amber-950 text-amber-500" : "bg-emerald-950 text-emerald-300"
                                }`}>{req.status}</span>
                              </div>
                              <span className="block text-[11px] text-zinc-400">{req.position} at <span className="text-indigo-400">{req.company}</span></span>
                              <span className="block text-[9px] text-zinc-550 font-mono">{req.email}</span>
                            </div>
                            
                            {req.status === "PENDING" && (
                              <button 
                                onClick={() => handleApproveExec(req.id)}
                                className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-bold transition hover:shadow-lg hover:shadow-emerald-600/10"
                              >
                                Approve Access
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Operational Telemetry Metrics Audit Logger */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest block font-bold">Standard DB Security Audit Logs</h3>
                    <div className="bg-zinc-950 p-4 rounded-3xl border border-zinc-900 overflow-y-auto max-h-[350px]">
                      <code className="text-[10px] font-mono text-zinc-400 space-y-2 block">
                        <p className="text-emerald-400">[02:30:11 UTC] SECURE CONTEXT INITIALIZED. POSTGRES ATTACHED SUCCESS.</p>
                        <p className="text-zinc-500">[02:30:12 UTC] Syncing schema for table 'users' with roles constraint check.</p>
                        <p className="text-zinc-500">[02:31:05 UTC] API Query: fetched business health score - Output classified: 79% health.</p>
                        <p className="text-zinc-500">[02:32:41 UTC] API Post: raising customer complaint for order ord-1003. Streaming parameters...</p>
                        <p className="text-amber-400">[02:32:44 UTC] INTEL SERVICE: Gemini analyzed complaint successfully. confidence index: 0.94.</p>
                        <p className="text-red-400">[02:32:44 UTC] CRITICAL THREAD: Spawned ticket 'tkt-201' for incident and registered penalty to Support SLA efficiency.</p>
                        <p className="text-zinc-500">[02:35:10 UTC] API Post: client simulator trigger requested for Staff escalation campaign.</p>
                        {executiveActions.length > 0 && executiveActions.map((act) => (
                          <p key={act.id} className="text-indigo-400">
                            [{new Date(act.timestamp).toLocaleTimeString()}] ADMIN AUDIT: Strategic override deployed. Title: "{act.title}", Spendy cost: ${act.cost}. Metric recovery verified.
                          </p>
                        ))}
                      </code>
                    </div>
                  </div>

                </div>

                {/* Quick VP Request Access Simulator Form */}
                <div className="bg-zinc-900/30 p-6 rounded-3xl border border-zinc-800">
                  <div className="max-w-md mx-auto space-y-4">
                    <h4 className="text-xs font-extrabold text-zinc-300 uppercase tracking-wider text-center">Simulate Request Executive Boardroom Credentials</h4>
                    <form onSubmit={handleRegisterExecutiveReq} className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          type="text" 
                          placeholder="Full Name"
                          value={execReqName}
                          onChange={(e) => setExecReqName(e.target.value)}
                          className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                          required
                        />
                        <input 
                          type="email" 
                          placeholder="Corp Email ID"
                          value={execReqEmail}
                          onChange={(e) => setExecReqEmail(e.target.value)}
                          className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          type="text" 
                          placeholder="Company name"
                          value={execReqCompany}
                          onChange={(e) => setExecReqCompany(e.target.value)}
                          className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                          required
                        />
                        <input 
                          type="text" 
                          placeholder="Position Title"
                          value={execReqPosition}
                          onChange={(e) => setExecReqPosition(e.target.value)}
                          className="bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-xs text-white"
                          required
                        />
                      </div>
                      <button type="submit" className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition">
                        Submit Officer Access Application Request
                      </button>
                    </form>
                    {execReqStatusMsg && (
                      <p className="text-center text-[10px] text-amber-400 font-mono">{execReqStatusMsg}</p>
                    )}
                  </div>
                </div>

              </div>
            )}
          </>
        )}
      </main>

      {/* 🏁 DOCK BAR & METADATA FOOTER */}
      <footer className="mt-auto border-t border-zinc-900 bg-[#07070a] py-4 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-[10px] text-zinc-500 gap-3">
          <div className="flex gap-4 font-mono">
            <span>DB SERVER STATE: Postgres-Post-Cache-Active</span>
            <span>ENGINE CLUSTER: Google GenAI Gemini-3.5-Flash SDK</span>
            <span>SLA BOUNDARY: Zero-Latency Instant Tickets Engine</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
            <span className="uppercase tracking-widest text-[9px] font-bold text-zinc-400">FlowZint Hackathon Corporate Dashboard 2026</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
