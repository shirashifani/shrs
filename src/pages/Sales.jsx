import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  Plus,
  Search,
  Filter,
  Download,
  Printer,
  Eye,
  Edit,
  Trash2,
  DollarSign,
  Calendar,
  CheckCircle,
  User,
  Package,
  TrendingUp,
  X,
  Save,
  Clock,
  CreditCard,
  Percent,
  Hash,
  FileText,
  ArrowLeft,
  AlertCircle,
  Check,
  Receipt,
  ShieldCheck,
  ChevronRight
} from "lucide-react";

export default function NewInvoice() {
  const navigate = useNavigate();

  const breadcrumbItems = [
    { label: "Sales", path: "/sales" },
    { label: "New Invoice" }
  ];

  return (
    <Layout>
      {/* <Breadcrumb items={breadcrumbItems} /> */}

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <Receipt size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Create New Invoice</h1>
              <p className="text-gray-500">Select the type of invoice you want to create</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Cash Invoice Card */}
          <div 
            className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            onClick={() => navigate("/sales/cash-invoice")}
          >
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <DollarSign size={32} className="text-white" />
                </div>
                <span className="px-4 py-2 bg-white text-green-700 rounded-full font-bold text-sm">
                  INSTANT
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Cash Invoice</h2>
              <p className="text-green-100">For walk-in customers and immediate payments</p>
            </div>
            
            <div className="p-6">
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3">
                  <CheckCircle size={18} className="text-green-600" />
                  <span className="text-gray-700">Cash Customer (enter details manually)</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle size={18} className="text-green-600" />
                  <span className="text-gray-700">Cash received & balance calculation</span>
                </div>
                <div className="flex items-center gap-3">
                  <CheckCircle size={18} className="text-green-600" />
                  <span className="text-gray-700">No customer account required</span>
                </div>
              </div>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/sales/cash-invoice");
                }}
                className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl font-bold text-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-3"
              >
                <DollarSign size={24} />
                Create Cash Invoice
              </button>
            </div>
          </div>

          {/* Credit Invoice Card */}
          <div 
            className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            onClick={() => navigate("/sales/credit-invoice")}
          >
            <div className="bg-gradient-to-r from-blue-500 to-blue-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white/20 rounded-xl">
                  <CreditCard size={32} className="text-white" />
                </div>
                <span className="px-4 py-2 bg-white text-blue-700 rounded-full font-bold text-sm">
                  CREDIT
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Credit Invoice</h2>
              <p className="text-blue-100">For registered customers with credit terms</p>
            </div>
            
            <div className="p-6">
              <div className="space-y-4 mb-6">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={18} className="text-blue-600" />
                  <span className="text-gray-700">Select from customer master</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock size={18} className="text-blue-600" />
                  <span className="text-gray-700">Credit limit & outstanding checks</span>
                </div>
                <div className="flex items-center gap-3">
                  <Percent size={18} className="text-blue-600" />
                  <span className="text-gray-700">Customer-specific discounts & VAT</span>
                </div>
              </div>
              
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/sales/credit-invoice");
                }}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-bold text-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-3"
              >
                <CreditCard size={24} />
                Create Credit Invoice
              </button>
            </div>
          </div>
        </div>

        {/* Quick Info */}
        <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
          <h3 className="font-semibold text-blue-800 mb-2">Need help?</h3>
          <p className="text-blue-600 text-sm">
            Choose Cash Invoice for walk-in customers. You can enter customer details manually.
            Choose Credit Invoice for registered customers with credit terms and limits.
          </p>
        </div>
      </div>
    </Layout>
  );
}