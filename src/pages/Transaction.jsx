import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import {
  Receipt,
  DollarSign,
  CreditCard,
  BookOpen,
  UserCheck,
  ArrowLeft,
  Plus,
  FileText,
  Download,
  Printer,
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  ChevronRight
} from "lucide-react";
import axios from "axios";

export default function Transaction() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    receipts: 0,
    payments: 0,
    journals: 0,
    customerReceipts: 0
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [receiptsRes, paymentsRes, journalsRes, customerReceiptsRes] = await Promise.all([
        axios.get("http://localhost:5000/api/transactions/receipts"),
        axios.get("http://localhost:5000/api/transactions/payments"),
        axios.get("http://localhost:5000/api/transactions/journals"),
        axios.get("http://localhost:5000/api/transactions/customer-receipts")
      ]);

      setStats({
        receipts: receiptsRes.data.length,
        payments: paymentsRes.data.length,
        journals: journalsRes.data.length,
        customerReceipts: customerReceiptsRes.data.length
      });
    } catch (error) {
      console.error("Error loading transaction stats:", error);
    }
  };

  const transactionModules = [
    {
      id: "receipt",
      title: "Receipt",
      description: "Record incoming payments and generate receipts",
      icon: <DollarSign size={32} />,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      path: "/transaction/receipt",
      stats: stats.receipts,
      statsLabel: "Today's Receipts",
      features: ["Cash Receipts", "Cheque Receipts", "Bank Transfers", "Print Receipts"]
    },
    {
      id: "payment",
      title: "Payment",
      description: "Process payments to suppliers and expenses",
      icon: <CreditCard size={32} />,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      path: "/transaction/payment",
      stats: stats.payments,
      statsLabel: "Today's Payments",
      features: ["Supplier Payments", "Expenses", "Bills Payment", "Payment Vouchers"]
    },
    {
      id: "journal",
      title: "Journal",
      description: "Record general journal entries and adjustments",
      icon: <BookOpen size={32} />,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      path: "/transaction/journal",
      stats: stats.journals,
      statsLabel: "Journal Entries",
      features: ["General Entries", "Adjustments", "Accruals", "Prepayments"]
    },
    {
      id: "customer-receipt",
      title: "Customer Receipt",
      description: "Record customer payments against invoices",
      icon: <UserCheck size={32} />,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      iconBg: "bg-orange-100",
      iconColor: "text-orange-600",
      path: "/transaction/customer-receipt",
      stats: stats.customerReceipts,
      statsLabel: "Pending Receipts",
      features: ["Invoice Settlement", "Partial Payments", "Credit Notes", "Refunds"]
    }
  ];

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>
        
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl">
            <Receipt size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Transaction Management</h1>
            <p className="text-gray-500">Process and manage all financial transactions</p>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {transactionModules.map((module) => (
          <div 
            key={module.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => navigate(module.path)}
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 ${module.iconBg} rounded-lg`}>
                <div className={module.iconColor}>
                  {module.icon}
                </div>
              </div>
              <ChevronRight size={18} className="text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-1">{module.title}</h3>
            <p className="text-2xl font-bold text-gray-900">{module.stats}</p>
            <p className="text-xs text-gray-500 mt-1">{module.statsLabel}</p>
          </div>
        ))}
      </div>

      {/* Transaction Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {transactionModules.map((module) => (
          <div
            key={module.id}
            className="bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
          >
            {/* Header */}
            <div className={`bg-gradient-to-r ${module.color} p-6`}>
              <div className="flex items-center justify-between">
                <div className="p-3 bg-white/20 rounded-xl">
                  <div className="text-white">
                    {module.icon}
                  </div>
                </div>
                <span className="px-3 py-1 bg-white/20 text-white rounded-full text-sm font-medium">
                  {module.stats} Records
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white mt-4 mb-1">{module.title}</h2>
              <p className="text-white/90 text-sm">{module.description}</p>
            </div>

            {/* Body */}
            <div className="p-6">
              <div className="space-y-3 mb-6">
                {module.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => navigate(module.path)}
                  className="flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-lg hover:opacity-90 transition-opacity"
                >
                  <FileText size={16} />
                  New {module.title}
                </button>
                <button
                  onClick={() => navigate(`${module.path}/history`)}
                  className="flex items-center justify-center gap-2 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Clock size={16} />
                  History
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Summary */}
      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Today's Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-green-800">Total Receipts</h4>
              <DollarSign size={18} className="text-green-600" />
            </div>
            <p className="text-2xl font-bold text-green-600">$1,250.00</p>
            <p className="text-xs text-green-700 mt-1">5 transactions</p>
          </div>
          
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-blue-800">Total Payments</h4>
              <CreditCard size={18} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-600">$850.00</p>
            <p className="text-xs text-blue-700 mt-1">3 transactions</p>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-purple-800">Journal Entries</h4>
              <BookOpen size={18} className="text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-purple-600">12</p>
            <p className="text-xs text-purple-700 mt-1">8 posted, 4 draft</p>
          </div>
          
          <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold text-orange-800">Customer Receipts</h4>
              <UserCheck size={18} className="text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-orange-600">$2,100.00</p>
            <p className="text-xs text-orange-700 mt-1">15 invoices settled</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <button
          onClick={() => navigate("/transaction/receipt/new")}
          className="p-4 bg-white border-2 border-dashed border-gray-300 rounded-xl hover:border-green-500 hover:bg-green-50 transition-colors text-center"
        >
          <Plus size={24} className="mx-auto mb-2 text-green-600" />
          <span className="text-sm font-medium text-gray-700">New Receipt</span>
        </button>
        
        <button
          onClick={() => navigate("/transaction/payment/new")}
          className="p-4 bg-white border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
        >
          <Plus size={24} className="mx-auto mb-2 text-blue-600" />
          <span className="text-sm font-medium text-gray-700">New Payment</span>
        </button>
        
        <button
          onClick={() => navigate("/transaction/journal/new")}
          className="p-4 bg-white border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
        >
          <Plus size={24} className="mx-auto mb-2 text-purple-600" />
          <span className="text-sm font-medium text-gray-700">New Journal</span>
        </button>
        
        <button
          onClick={() => navigate("/transaction/customer-receipt/new")}
          className="p-4 bg-white border-2 border-dashed border-gray-300 rounded-xl hover:border-orange-500 hover:bg-orange-50 transition-colors text-center"
        >
          <Plus size={24} className="mx-auto mb-2 text-orange-600" />
          <span className="text-sm font-medium text-gray-700">Customer Receipt</span>
        </button>
      </div>
    </Layout>
  );
}