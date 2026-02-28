import { useState } from "react";
import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate } from "react-router-dom";
import {
  CreditCard,
  ArrowLeft,
  User,
  Package,
  DollarSign,
  Percent,
  Calculator,
  FileText,
  X,
  Plus,
  Trash2,
  Save,
  ShoppingCart,
  CheckCircle,
  AlertCircle
} from "lucide-react";

export default function CreditInvoice() {
  const navigate = useNavigate();

  const breadcrumbItems = [
    { label: "Sales", path: "/sales" },
    { label: "New Invoice", path: "/sales/new-invoice" },
    { label: "Credit Invoice" }
  ];

  return (
    <Layout>
      <Breadcrumb items={breadcrumbItems} />

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
              <CreditCard size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Credit Invoice</h1>
              <p className="text-gray-500">Create credit invoice for registered customers</p>
            </div>
          </div>
        </div>

        {/* Placeholder - You can implement the full credit invoice form here */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
          <CreditCard size={64} className="text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Credit Invoice Form</h2>
          <p className="text-gray-500 mb-6">This page is under construction</p>
          <button
            onClick={() => navigate("/sales/new-invoice")}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:opacity-90"
          >
            Back to Invoice Selection
          </button>
        </div>
      </div>
    </Layout>
  );
}