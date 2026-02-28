import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import {
  Database,
  Package,
  Users,
  Percent,
  Landmark,
  MapPin,
  ArrowLeft,
  Plus,
  Edit,
  Trash2,
  Search,
  FileText,
  Download,
  Printer,
  Building,
  ChevronRight,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import axios from "axios";

export default function MasterFile() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    items: 0,
    customers: 0,
    bulkDiscounts: 0,
    banks: 0,
    locations: 0
  });
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      // Fetch all data with error handling for each endpoint
      const [itemsRes, customersRes, discountsRes, banksRes, locationsRes] = await Promise.allSettled([
        axios.get("http://localhost:5000/api/items").catch(err => ({ data: [] })),
        axios.get("http://localhost:5000/api/customers").catch(err => ({ data: [] })),
        axios.get("http://localhost:5000/api/companies").catch(err => ({ data: [] })),
        axios.get("http://localhost:5000/api/bulk-discounts").catch(err => ({ 
          data: [], 
          error: "Bulk Discounts endpoint not found" 
        })),
        axios.get("http://localhost:5000/api/banks").catch(err => ({ data: [] })),
        axios.get("http://localhost:5000/api/locations").catch(err => ({ 
          data: [],
          error: "Locations endpoint not found"
        }))
      ]);

      // Track which endpoints have errors
      const newErrors = {};
      if (discountsRes.status === 'rejected') newErrors.bulkDiscounts = true;
      if (locationsRes.status === 'rejected') newErrors.locations = true;
      setErrors(newErrors);

      setStats({
        items: itemsRes.value?.data?.length || 0,
        customers: customersRes.value?.data?.length || 0,
        bulkDiscounts: discountsRes.value?.data?.length || 0,
        banks: banksRes.value?.data?.length || 0,
        locations: locationsRes.value?.data?.length || 0
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const masterModules = [
    {
      id: "items",
      title: "Item Master",
      description: "Manage products, inventory, pricing and barcodes",
      icon: <Package size={32} />,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      path: "/items",
      newPath: "/items/new", // Add new path
      stats: stats.items,
      statsLabel: "Total Items",
      features: ["Add/Edit Items", "Bulk Discounts", "Barcode Management", "Stock Tracking"],
      exists: true
    },
    {
      id: "customers",
      title: "Customer Master",
      description: "Manage customer information, credit limits and history",
      icon: <Users size={32} />,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      path: "/customers",
      newPath: "/customers/new", // Add new path
      stats: stats.customers,
      statsLabel: "Total Customers",
      features: ["Customer Details", "Credit Management", "Outstanding", "Contact Info"],
      exists: true
    },
    {
      id: "company",
      title: "Company Master",
      description: "Manage company information (Single company only)",
      icon: <Building size={32} />,
      color: "from-indigo-500 to-indigo-600",
      bgColor: "bg-indigo-50",
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      path: "/company",
      newPath: "/company/new",
      stats: stats.companies || 0,
      statsLabel: "Company",
      features: ["Company Details", "Contact Info", "Tax Information", "Single Company Only"],
      exists: true
    },
    {
      id: "bulk-discount",
      title: "Bulk Discount Master",
      description: "Configure quantity-based discount rules",
      icon: <Percent size={32} />,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      path: "/bulk-discount",
      newPath: "/bulk-discount/new", // Add new path
      stats: stats.bulkDiscounts,
      statsLabel: "Active Rules",
      features: ["Tiered Discounts", "Quantity Ranges", "Product Groups", "Seasonal Offers"],
      exists: !errors.bulkDiscounts
    },
    {
      id: "banks",
      title: "Bank Master",
      description: "Manage bank accounts and payment details",
      icon: <Landmark size={32} />,
      color: "from-yellow-500 to-yellow-600",
      bgColor: "bg-yellow-50",
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
      path: "/banks",
      newPath: "/banks/new", // Add new path
      stats: stats.banks,
      statsLabel: "Bank Accounts",
      features: ["Bank Details", "Account Numbers", "SWIFT/IFSC", "Branch Info"],
      exists: true
    },
    {
      id: "locations",
      title: "Location Master",
      description: "Manage stores, warehouses and business locations",
      icon: <MapPin size={32} />,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      path: "/locations",
      newPath: "/locations/new", // Add new path
      stats: stats.locations,
      statsLabel: "Locations",
      features: ["Store Details", "Warehouse", "Addresses", "Contact Info"],
      exists: !errors.locations
    }
  ];

  const handleManage = (path) => {
    console.log("Navigating to manage:", path);
    navigate(path);
  };

  const handleAddNew = (newPath) => {
    console.log("Navigating to add new:", newPath);
    // Check if the page accepts a "new" parameter or has its own add functionality
    if (newPath.endsWith('/new')) {
      // If your pages have a dedicated new route
      navigate(newPath);
    } else {
      // If your pages use a modal or form that opens with a state
      // You'll need to implement this in each page
      navigate(newPath);
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        {/* <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button> */}
        
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl">
            <Database size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Master File</h1>
            <p className="text-gray-500">Manage all master data from one central location</p>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {(errors.bulkDiscounts || errors.locations) && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <AlertCircle size={20} className="text-yellow-600" />
            <div>
              <h3 className="font-medium text-yellow-800">Some endpoints are not available</h3>
              <p className="text-sm text-yellow-700">
                {errors.bulkDiscounts && "Bulk Discounts endpoint not found. "}
                {errors.locations && "Locations endpoint not found. "}
                Please ensure these backend APIs are implemented.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
            {masterModules.map((module) => (
              <div 
                key={module.id}
                className={`bg-white rounded-xl shadow-sm border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow ${
                  !module.exists ? 'opacity-60' : ''
                }`}
                onClick={() => module.exists && handleManage(module.path)}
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
                {!module.exists && (
                  <p className="text-xs text-yellow-600 mt-1">Coming Soon</p>
                )}
              </div>
            ))}
          </div>

          {/* Master Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {masterModules.map((module) => (
              <div
                key={module.id}
                className={`bg-white rounded-2xl shadow-md border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${
                  !module.exists ? 'opacity-60' : ''
                }`}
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

                  {/* Action Buttons - Now properly linked */}
                  {module.exists ? (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => handleManage(module.path)}
                        className="flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-lg hover:opacity-90 transition-opacity"
                      >
                        <FileText size={16} />
                        Manage
                      </button>
                      <button
                        onClick={() => handleAddNew(module.newPath)}
                        className="flex items-center justify-center gap-2 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        <Plus size={16} />
                        Add New
                      </button>
                    </div>
                  ) : (
                    <button
                      disabled
                      className="w-full py-2.5 bg-gray-100 text-gray-500 rounded-lg cursor-not-allowed"
                    >
                      Coming Soon
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <button
                onClick={() => navigate("/items")}
                className="p-4 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
              >
                <Package size={24} className="mx-auto mb-2 text-blue-600" />
                <span className="text-sm font-medium text-gray-700">Item Master</span>
              </button>
              
              <button
                onClick={() => navigate("/customers")}
                className="p-4 border border-gray-200 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
              >
                <Users size={24} className="mx-auto mb-2 text-purple-600" />
                <span className="text-sm font-medium text-gray-700">Customer Master</span>
              </button>
              
              <button
                onClick={() => navigate("/bulk-discount")}
                className={`p-4 border border-gray-200 rounded-lg transition-colors text-center ${
                  errors.bulkDiscounts 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'hover:border-green-500 hover:bg-green-50'
                }`}
                disabled={errors.bulkDiscounts}
              >
                <Percent size={24} className="mx-auto mb-2 text-green-600" />
                <span className="text-sm font-medium text-gray-700">Bulk Discount</span>
              </button>
              
              <button
                onClick={() => navigate("/banks")}
                className="p-4 border border-gray-200 rounded-lg hover:border-yellow-500 hover:bg-yellow-50 transition-colors text-center"
              >
                <Landmark size={24} className="mx-auto mb-2 text-yellow-600" />
                <span className="text-sm font-medium text-gray-700">Bank Master</span>
              </button>
              
              <button
                onClick={() => navigate("/locations")}
                className={`p-4 border border-gray-200 rounded-lg transition-colors text-center ${
                  errors.locations 
                    ? 'opacity-50 cursor-not-allowed' 
                    : 'hover:border-red-500 hover:bg-red-50'
                }`}
                disabled={errors.locations}
              >
                <MapPin size={24} className="mx-auto mb-2 text-red-600" />
                <span className="text-sm font-medium text-gray-700">Location Master</span>
              </button>
            </div>
          </div> */}
        </>
      )}
    </Layout>
  );
}