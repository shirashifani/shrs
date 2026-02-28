import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate, useLocation } from "react-router-dom";
import { useCompany } from '../context/CompanyContext';
import {
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  ArrowLeft,
  Search,
  Package,
  DollarSign,
  Percent,
  Hash,
  FileText,
  Tag,
  TrendingUp,
  Warehouse,
  Store,
  Box,
  Scale,
  Layers,
  AlertCircle,
  RefreshCw,
  BarChart3,
  Calculator,
  PackageOpen,
  ShoppingBag
} from "lucide-react";

const emptyBulk = [
  { startQty: "", endQty: "", discountPercent: "" },
  { startQty: "", endQty: "", discountPercent: "" },
  { startQty: "", endQty: "", discountPercent: "" },
  { startQty: "", endQty: "", discountPercent: "" },
];

// Helper function to calculate selling price
const calculateSellingPrice = (cost, margin) => {
  const costNum = parseFloat(cost) || 0;
  const marginNum = parseFloat(margin) || 0;
  return (costNum * (1 + marginNum / 100)).toFixed(2);
};

export default function Items() {
  const navigate = useNavigate();
  const location = useLocation();
  const { vatRate, getSellingPrice } = useCompany();
  
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [form, setForm] = useState({
    code: "",
    description: "",
    category: "",
    unit: "pcs",
    costPrice: "",
    margin: "",
    mainQty: "",
    storeQty: "",
    reorderLevel: "",
    barcode: "",
    supplier: "",
    brand: "",
    weight: "",
    dimensions: "",
    notes: ""
  });

  const [bulk, setBulk] = useState(emptyBulk);
  const [errors, setErrors] = useState({});

  // Check if we should open the add form from Master File
  useEffect(() => {
    if (location.state?.openAddForm) {
      openNew();
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location]);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/items");
      const itemsWithPrices = res.data.map(item => ({
        ...item,
        sellingPrice: item.sellingPrice || calculateSellingPrice(item.costPrice, item.margin),
        mainQty: item.mainQty || 0,
        storeQty: item.storeQty || 0,
        totalQty: (parseFloat(item.mainQty || 0) + parseFloat(item.storeQty || 0))
      }));
      setItems(itemsWithPrices);
      setFilteredItems(itemsWithPrices);
    } catch (error) {
      console.error("Error loading items:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    if (search.trim() === "" && selectedCategory === "all") {
      setFilteredItems(items);
    } else {
      const filtered = items.filter(item => {
        const matchesSearch = search.trim() === "" || 
          item.code?.toLowerCase().includes(search.toLowerCase()) ||
          item.description?.toLowerCase().includes(search.toLowerCase()) ||
          item.barcode?.includes(search);
        
        const matchesCategory = selectedCategory === "all" || 
          item.category === selectedCategory;
        
        return matchesSearch && matchesCategory;
      });
      setFilteredItems(filtered);
    }
  }, [search, selectedCategory, items]);

  const openNew = () => {
    setForm({ 
      code: "", 
      description: "", 
      category: "",
      unit: "pcs",
      costPrice: "", 
      margin: "", 
      mainQty: "",
      storeQty: "",
      reorderLevel: "",
      barcode: "",
      supplier: "",
      brand: "",
      weight: "",
      dimensions: "",
      notes: ""
    });
    setBulk(emptyBulk);
    setEditId(null);
    setErrors({});
    setShow(true);
  };

  const openEdit = (item) => {
    console.log("Opening edit for item:", item);
    
    setForm({
      code: item.code || "",
      description: item.description || "",
      category: item.category || "",
      unit: item.unit || "pcs",
      costPrice: item.costPrice || "",
      margin: item.margin || "",
      mainQty: item.mainQty || "",
      storeQty: item.storeQty || "",
      reorderLevel: item.reorderLevel || "",
      barcode: item.barcode || "",
      supplier: item.supplier || "",
      brand: item.brand || "",
      weight: item.weight || "",
      dimensions: item.dimensions || "",
      notes: item.notes || ""
    });
    setBulk(item.bulkDiscounts || emptyBulk);
    setEditId(item._id);
    setErrors({});
    setShow(true);
    console.log("Form set with editId:", item._id);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.code.trim()) newErrors.code = "Code is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (!form.costPrice || parseFloat(form.costPrice) <= 0) newErrors.costPrice = "Valid cost price is required";
    if (!form.margin || parseFloat(form.margin) < 0) newErrors.margin = "Valid margin is required";
    if (form.mainQty && parseFloat(form.mainQty) < 0) newErrors.mainQty = "Main quantity cannot be negative";
    if (form.storeQty && parseFloat(form.storeQty) < 0) newErrors.storeQty = "Store quantity cannot be negative";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveItem = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      const sellingPrice = calculateSellingPrice(form.costPrice, form.margin);
      const totalQty = (parseFloat(form.mainQty) || 0) + (parseFloat(form.storeQty) || 0);
      
      const payload = {
        ...form,
        sellingPrice: sellingPrice,
        totalQty: totalQty,
        bulkDiscounts: bulk.filter(b => b.startQty || b.endQty || b.discountPercent),
      };

      console.log("Saving item with editId:", editId);
      console.log("Payload:", payload);

      if (editId) {
        console.log("Updating item with ID:", editId);
        await axios.put(`http://localhost:5000/api/items/${editId}`, payload);
        console.log("Item updated successfully");
      } else {
        console.log("Creating new item");
        await axios.post("http://localhost:5000/api/items", payload);
        console.log("Item created successfully");
      }

      setShow(false);
      loadItems();
    } catch (error) {
      console.error("Error saving item:", error);
      if (error.response) {
        console.error("Error response:", error.response.data);
        alert(`Error: ${error.response.data.message || error.response.statusText}`);
      } else {
        alert("Error saving item. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await axios.delete(`http://localhost:5000/api/items/${id}`);
        loadItems();
      } catch (error) {
        console.error("Error deleting item:", error);
        alert("Error deleting item. Please try again.");
      }
    }
  };

  const sellingPrice = calculateSellingPrice(form.costPrice, form.margin);
  const categories = ["all", ...new Set(items.map(item => item.category).filter(Boolean))];

  const getStockStatus = (mainQty, storeQty, reorderLevel) => {
    const total = (parseFloat(mainQty) || 0) + (parseFloat(storeQty) || 0);
    const reorder = parseFloat(reorderLevel) || 0;
    
    if (total <= 0) return { color: "bg-red-100 text-red-800", text: "Out of Stock" };
    if (total <= reorder) return { color: "bg-yellow-100 text-yellow-800", text: "Low Stock" };
    return { color: "bg-green-100 text-green-800", text: "In Stock" };
  };

  return (
    <Layout>
      {/* <Breadcrumb items={[
        { label: "Master File", path: "/master-file" },
        { label: "Item Master" }
      ]} /> */}

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl">
              <Package size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Item Master</h1>
              <p className="text-gray-500">Manage your product inventory</p>
              {vatRate > 0 && (
                <span className="text-xs text-indigo-600 mt-1 block">VAT Registered (18%)</span>
              )}
            </div>
          </div>
          <button
            onClick={openNew}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 py-3 rounded-lg font-medium"
          >
            <Plus size={20} />
            Add New Item
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Items</p>
              <p className="text-2xl font-bold text-gray-800">{items.length}</p>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <Package size={20} className="text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Main Store Qty</p>
              <p className="text-2xl font-bold text-blue-600">
                {items.reduce((sum, item) => sum + (parseFloat(item.mainQty) || 0), 0)}
              </p>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <Warehouse size={20} className="text-blue-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Store Qty</p>
              <p className="text-2xl font-bold text-purple-600">
                {items.reduce((sum, item) => sum + (parseFloat(item.storeQty) || 0), 0)}
              </p>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg">
              <Store size={20} className="text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search items by code, description or barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="w-64">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {categories.filter(cat => cat !== "all").map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <button
            onClick={loadItems}
            className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
            title="Refresh"
          >
            <RefreshCw size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">ITEM CODE</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">DESCRIPTION</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">MAIN QTY</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">SELLING PRICE</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">STATUS</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12">
                      <Package size={48} className="text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">No items found</p>
                      <p className="text-gray-400">Add your first item to get started</p>
                    </td>
                  </tr>
                ) : (
                  filteredItems.map((item) => {
                    const itemSellingPrice = getSellingPrice(item);
                    const stockStatus = getStockStatus(item.mainQty, item.storeQty, item.reorderLevel);
                    
                    return (
                      <tr key={item._id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg flex items-center justify-center">
                              <Hash size={16} className="text-blue-600" />
                            </div>
                            <span className="font-medium text-gray-800">{item.code}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-50 rounded-lg flex items-center justify-center">
                              <FileText size={16} className="text-green-600" />
                            </div>
                            <span className="text-gray-700">{item.description}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <Warehouse size={16} className="text-blue-400" />
                            <span className="font-medium">{parseFloat(item.mainQty || 0).toFixed(0)}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <Tag size={16} className="text-gray-400" />
                            <span className="font-medium text-green-600">
                              ${typeof itemSellingPrice === 'number' ? itemSellingPrice.toFixed(2) : parseFloat(itemSellingPrice).toFixed(2)}
                              {vatRate > 0 && (
                                <span className="text-xs text-gray-500 ml-1">(incl. VAT)</span>
                              )}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                            {stockStatus.text}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => openEdit(item)}
                              className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg"
                              title="Edit"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              onClick={() => deleteItem(item._id)}
                              className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${editId ? 'bg-yellow-100' : 'bg-blue-100'}`}>
                    {editId ? <Edit size={20} className="text-yellow-600" /> : <Plus size={20} className="text-blue-600" />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {editId ? "Edit Item" : "Add New Item"}
                    </h2>
                    <p className="text-gray-500">Fill in the item details below</p>
                  </div>
                </div>
                <button
                  onClick={() => setShow(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                  disabled={saving}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    ITEM CODE *
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className={`w-full pl-10 pr-3 py-2.5 border ${errors.code ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      value={form.code}
                      onChange={(e) => {
                        setForm({ ...form, code: e.target.value });
                        if (errors.code) setErrors({ ...errors, code: "" });
                      }}
                      placeholder="Enter item code"
                    />
                  </div>
                  {errors.code && <p className="text-sm text-red-600">{errors.code}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    BARCODE
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.barcode}
                    onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                    placeholder="Enter barcode"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    DESCRIPTION *
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className={`w-full pl-10 pr-3 py-2.5 border ${errors.description ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      value={form.description}
                      onChange={(e) => {
                        setForm({ ...form, description: e.target.value });
                        if (errors.description) setErrors({ ...errors, description: "" });
                      }}
                      placeholder="Enter item description"
                    />
                  </div>
                  {errors.description && <p className="text-sm text-red-600">{errors.description}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    CATEGORY
                  </label>
                  <input
                    type="text"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Enter category"
                  />
                </div>
              </div>

              {/* Pricing Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    COST PRICE *
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      step="0.01"
                      className={`w-full pl-10 pr-3 py-2.5 border ${errors.costPrice ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      value={form.costPrice}
                      onChange={(e) => {
                        setForm({ ...form, costPrice: e.target.value });
                        if (errors.costPrice) setErrors({ ...errors, costPrice: "" });
                      }}
                      placeholder="0.00"
                    />
                  </div>
                  {errors.costPrice && <p className="text-sm text-red-600">{errors.costPrice}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    MARGIN % *
                  </label>
                  <div className="relative">
                    <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      step="0.1"
                      className={`w-full pl-10 pr-3 py-2.5 border ${errors.margin ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      value={form.margin}
                      onChange={(e) => {
                        setForm({ ...form, margin: e.target.value });
                        if (errors.margin) setErrors({ ...errors, margin: "" });
                      }}
                      placeholder="0.0"
                    />
                  </div>
                  {errors.margin && <p className="text-sm text-red-600">{errors.margin}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    SELLING PRICE
                  </label>
                  <div className="relative">
                    <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg bg-gray-50"
                      value={sellingPrice}
                      readOnly
                    />
                  </div>
                </div>
              </div>

              {/* Inventory Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    MAIN STORE QUANTITY
                  </label>
                  <div className="relative">
                    <Warehouse className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.mainQty}
                      onChange={(e) => {
                        setForm({ ...form, mainQty: e.target.value });
                        if (errors.mainQty) setErrors({ ...errors, mainQty: "" });
                      }}
                      placeholder="0"
                    />
                  </div>
                  {errors.mainQty && <p className="text-sm text-red-600">{errors.mainQty}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    STORE QUANTITY
                  </label>
                  <div className="relative">
                    <Store className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.storeQty}
                      onChange={(e) => {
                        setForm({ ...form, storeQty: e.target.value });
                        if (errors.storeQty) setErrors({ ...errors, storeQty: "" });
                      }}
                      placeholder="0"
                    />
                  </div>
                  {errors.storeQty && <p className="text-sm text-red-600">{errors.storeQty}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    REORDER LEVEL
                  </label>
                  <div className="relative">
                    <AlertCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="number"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={form.reorderLevel}
                      onChange={(e) => setForm({ ...form, reorderLevel: e.target.value })}
                      placeholder="Set reorder level"
                    />
                  </div>
                </div>
              </div>

              {/* Bulk Discount Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                    <Percent size={18} />
                    Bulk Discount Rules
                  </h3>
                  <span className="text-sm text-gray-500">Set quantity-based discounts</span>
                </div>

                <div className="space-y-3">
                  {bulk.map((b, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className="flex-1">
                        <input
                          type="number"
                          placeholder="Start Qty"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={b.startQty}
                          onChange={(e) => {
                            const newBulk = [...bulk];
                            newBulk[i] = { ...newBulk[i], startQty: e.target.value };
                            setBulk(newBulk);
                          }}
                          disabled={saving}
                        />
                      </div>
                      <div className="text-gray-400">-</div>
                      <div className="flex-1">
                        <input
                          type="number"
                          placeholder="End Qty"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={b.endQty}
                          onChange={(e) => {
                            const newBulk = [...bulk];
                            newBulk[i] = { ...newBulk[i], endQty: e.target.value };
                            setBulk(newBulk);
                          }}
                          disabled={saving}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="relative">
                          <input
                            type="number"
                            placeholder="Discount %"
                            className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={b.discountPercent}
                            onChange={(e) => {
                              const newBulk = [...bulk];
                              newBulk[i] = { ...newBulk[i], discountPercent: e.target.value };
                              setBulk(newBulk);
                            }}
                            disabled={saving}
                          />
                          <Percent className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={saveItem}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-3 px-4 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editId ? "Update Item" : "Save Item"}
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShow(false)}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  <X size={18} />
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}