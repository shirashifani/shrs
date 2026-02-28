import { useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CreditCard,
  Search,
  Plus,
  Printer,
  Download,
  Calendar,
  User,
  FileText,
  Landmark,
  CheckCircle
} from "lucide-react";

export default function Payment() {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="mb-6">
        <button
          onClick={() => navigate("/transaction")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Back to Transaction</span>
        </button>
        
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
            <CreditCard size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Payment</h1>
            <p className="text-gray-500">Process payments to suppliers and expenses</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center py-12">
          <CreditCard size={64} className="text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Payment Management</h2>
          <p className="text-gray-500 mb-6">This page is under construction</p>
          <button
            onClick={() => navigate("/transaction")}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:opacity-90"
          >
            Back to Transaction
          </button>
        </div>
      </div>
    </Layout>
  );
}