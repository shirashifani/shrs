import { useState, useEffect } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import {
  Percent,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  ArrowLeft,
  Search,
  Package,
  Hash,
  FileText,
  Tag,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Filter,
  ChevronDown,
  ChevronUp,
  DollarSign
} from "lucide-react";

export default function BulkDiscount() {
  const navigate = useNavigate();
  const [discounts, setDiscounts] = useState([]);
  const [filteredDiscounts, setFilteredDiscounts] = useState([]);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showItemSelector, setShowItemSelector] = useState(false);
  const [itemSearch, setItemSearch] = useState("");

  const [form, setForm] = useState({
    itemCode: "",
    itemName: "",
    description: "",
    startDate: "",
    endDate: "",
    status: "active",
    tiers: [
      { fromQty: "", toQty: "", discountPercent: "", discountAmount: "" }
    ]
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadDiscounts();
    loadItems();
  }, []);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredDiscounts(discounts);
    } else {
      const filtered = discounts.filter(discount =>
        discount.code?.toLowerCase().includes(search.toLowerCase()) ||
        discount.name?.toLowerCase().includes(search.toLowerCase()) ||
        discount.description?.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredDiscounts(filtered);
    }
  }, [search, discounts]);

  const loadDiscounts = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/bulk-discounts");
      setDiscounts(res.data);
      setFilteredDiscounts(res.data);
    } catch (error) {
      console.error("Error loading discounts:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadItems = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/items");
      setItems(res.data);
    } catch (error) {
      console.error("Error loading items:", error);
    }
  };

  const openNew = () => {
    setForm({
      itemCode: "",
      itemName: "",
      description: "",
      startDate: "",
      endDate: "",
      status: "active",
      tiers: [{ fromQty: "", toQty: "", discountPercent: "", discountAmount: "" }]
    });
    setSelectedItem(null);
    setEditId(null);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (discount) => {
    setForm({
      itemCode: discount.code || "",
      itemName: discount.name || "",
      description: discount.description || "",
      startDate: discount.startDate ? discount.startDate.split('T')[0] : "",
      endDate: discount.endDate ? discount.endDate.split('T')[0] : "",
      status: discount.status || "active",
      tiers: discount.tiers?.length ? discount.tiers.map(t => ({
        fromQty: t.minQty || t.fromQty || "",
        toQty: t.maxQty || t.toQty || "",
        discountPercent: t.discountPercent || "",
        discountAmount: t.discountAmount || ""
      })) : [{ fromQty: "", toQty: "", discountPercent: "", discountAmount: "" }]
    });
    // Find the item from items list
    const item = items.find(i => i.code === discount.code);
    setSelectedItem(item || { code: discount.code, name: discount.name });
    setEditId(discount._id);
    setErrors({});
    setShowForm(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.itemCode?.trim()) newErrors.itemCode = "Item code is required";
    
    // Validate tiers
    let hasValidTier = false;
    form.tiers.forEach((tier, index) => {
      if (!tier.fromQty && !tier.toQty && !tier.discountPercent && !tier.discountAmount) {
        // Empty tier is fine
        return;
      }
      
      hasValidTier = true;
      
      if (!tier.fromQty) {
        if (!newErrors[`tier${index}from`]) newErrors[`tier${index}from`] = "From quantity is required";
      }
      if (!tier.toQty) {
        if (!newErrors[`tier${index}to`]) newErrors[`tier${index}to`] = "To quantity is required";
      }
      if (!tier.discountPercent && !tier.discountAmount) {
        if (!newErrors[`tier${index}discount`]) newErrors[`tier${index}discount`] = "Either discount % or amount is required";
      }
    });

    if (!hasValidTier) {
      newErrors.tiers = "At least one discount tier is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveDiscount = async () => {
  if (!validateForm()) return;

  setSaving(true);
  try {
    console.log("API URL:", "http://localhost:5000/api/bulk-discounts"); // Debug log
    
    const payload = {
      code: form.itemCode,
      name: form.itemName,
      description: form.description,
      productIds: selectedItem ? [selectedItem._id] : [],
      type: 'product',
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      status: form.status,
      tiers: form.tiers.filter(t => 
        t.fromQty && t.toQty && (t.discountPercent || t.discountAmount)
      ).map(t => ({
        minQty: parseInt(t.fromQty),
        maxQty: parseInt(t.toQty),
        discountPercent: parseFloat(t.discountPercent) || 0,
        discountAmount: parseFloat(t.discountAmount) || 0
      }))
    };

    console.log("Saving payload:", payload);

    if (editId) {
      await axios.put(`http://localhost:5000/api/bulk-discounts/${editId}`, payload);
    } else {
      await axios.post("http://localhost:5000/api/bulk-discounts", payload);
    }

    setShowForm(false);
    loadDiscounts();
    alert("Discount saved successfully!");
  } catch (error) {
    console.error("Error saving discount:", error);
    if (error.response) {
      alert(`Error: ${error.response.data.message || error.response.statusText}`);
    } else if (error.request) {
      alert("No response from server. Please check if backend is running.");
    } else {
      alert("Error saving discount. Please try again.");
    }
  } finally {
    setSaving(false);
  }
};

  const deleteDiscount = async (id) => {
    if (window.confirm("Are you sure you want to delete this bulk discount?")) {
      try {
        await axios.delete(`http://localhost:5000/api/bulk-discounts/${id}`);
        loadDiscounts();
      } catch (error) {
        console.error("Error deleting discount:", error);
        alert("Error deleting discount. Please try again.");
      }
    }
  };

  const addTier = () => {
    setForm({
      ...form,
      tiers: [...form.tiers, { fromQty: "", toQty: "", discountPercent: "", discountAmount: "" }]
    });
  };

  const removeTier = (index) => {
    const newTiers = form.tiers.filter((_, i) => i !== index);
    setForm({ ...form, tiers: newTiers });
  };

  const updateTier = (index, field, value) => {
    const newTiers = [...form.tiers];
    newTiers[index] = { ...newTiers[index], [field]: value };
    setForm({ ...form, tiers: newTiers });
  };

  const selectItem = (item) => {
    setSelectedItem(item);
    setForm({
      ...form,
      itemCode: item.code,
      itemName: item.description,
      description: item.description
    });
    setShowItemSelector(false);
    setItemSearch("");
    if (errors.itemCode) setErrors({...errors, itemCode: ""});
  };

  const filteredItems = items.filter(item =>
    item.code?.toLowerCase().includes(itemSearch.toLowerCase()) ||
    item.description?.toLowerCase().includes(itemSearch.toLowerCase()) ||
    item.barcode?.includes(itemSearch)
  );

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium flex items-center gap-1"><CheckCircle size={12} /> Active</span>;
      case 'inactive':
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium flex items-center gap-1"><XCircle size={12} /> Inactive</span>;
      case 'expired':
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium flex items-center gap-1"><AlertCircle size={12} /> Expired</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">{status}</span>;
    }
  };

  return (
    <Layout>
      {/* Header */}
      <div className="mb-6">
        {/* <button
          onClick={() => navigate("/master-file")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Back to Master File</span>
        </button> */}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <Percent size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Bulk Discount Master</h1>
              <p className="text-gray-500">Manage item-wise quantity-based discount rules</p>
            </div>
          </div>
          <button
            onClick={openNew}
            className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white px-4 py-3 rounded-lg font-medium"
          >
            <Plus size={20} />
            Add Bulk Discount
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Discounts</p>
              <p className="text-2xl font-bold text-gray-800">{discounts.length}</p>
            </div>
            <div className="p-2 bg-green-50 rounded-lg">
              <Percent size={20} className="text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active</p>
              <p className="text-2xl font-bold text-green-600">
                {discounts.filter(d => d.status === 'active').length}
              </p>
            </div>
            <div className="p-2 bg-green-50 rounded-lg">
              <CheckCircle size={20} className="text-green-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Inactive</p>
              <p className="text-2xl font-bold text-gray-600">
                {discounts.filter(d => d.status === 'inactive').length}
              </p>
            </div>
            <div className="p-2 bg-gray-50 rounded-lg">
              <XCircle size={20} className="text-gray-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Expired</p>
              <p className="text-2xl font-bold text-red-600">
                {discounts.filter(d => d.status === 'expired').length}
              </p>
            </div>
            <div className="p-2 bg-red-50 rounded-lg">
              <AlertCircle size={20} className="text-red-600" />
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
              placeholder="Search by item code, name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          <button
            onClick={loadDiscounts}
            className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
            title="Refresh"
          >
            <RefreshCw size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Discounts Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">ITEM CODE</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">ITEM NAME</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">DESCRIPTION</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">DISCOUNT TIERS</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">VALIDITY</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">STATUS</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredDiscounts.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-12">
                      <Percent size={48} className="text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">No bulk discounts found</p>
                      <p className="text-gray-400">Add your first bulk discount to get started</p>
                    </td>
                  </tr>
                ) : (
                  filteredDiscounts.map((discount) => (
                    <tr key={discount._id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-green-50 rounded-lg flex items-center justify-center">
                            <Hash size={16} className="text-green-600" />
                          </div>
                          <span className="font-medium text-gray-800">{discount.code}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-medium text-gray-800">{discount.name}</span>
                      </td>
                      <td className="py-4 px-6">
                        <p className="text-sm text-gray-600">{discount.description}</p>
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-sm text-gray-700">
                          {discount.tiers?.length || 0} tier(s)
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col text-sm">
                          {discount.startDate && (
                            <span className="text-gray-700">
                              From: {new Date(discount.startDate).toLocaleDateString()}
                            </span>
                          )}
                          {discount.endDate && (
                            <span className="text-gray-500 text-xs">
                              To: {new Date(discount.endDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {getStatusBadge(discount.status)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(discount)}
                            className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg"
                            title="Edit"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            onClick={() => deleteDiscount(discount._id)}
                            className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Bulk Discount Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-100">
                    <Percent size={20} className="text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {editId ? "Edit Bulk Discount" : "Add New Bulk Discount"}
                    </h2>
                    <p className="text-gray-500">Configure quantity-based discount rules for an item</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowForm(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Item Selection */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Item Code <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        className={`w-full px-3 py-2.5 border ${errors.itemCode ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500`}
                        value={form.itemCode}
                        onChange={(e) => {
                          setForm({...form, itemCode: e.target.value});
                          if (selectedItem && selectedItem.code !== e.target.value) {
                            setSelectedItem(null);
                            setForm({...form, itemCode: e.target.value, itemName: "", description: ""});
                          }
                          if (errors.itemCode) setErrors({...errors, itemCode: ""});
                        }}
                        placeholder="Enter or search item code"
                        onFocus={() => setShowItemSelector(true)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowItemSelector(!showItemSelector)}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1.5 bg-gray-100 rounded-lg hover:bg-gray-200"
                      >
                        <Search size={16} className="text-gray-600" />
                      </button>
                    </div>
                    {errors.itemCode && <p className="text-sm text-red-600">{errors.itemCode}</p>}
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Item Name</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg bg-gray-50"
                      value={form.itemName}
                      readOnly
                      placeholder="Auto-filled from item master"
                    />
                  </div>
                </div>

                {/* Item Selector Dropdown */}
                {showItemSelector && (
                  <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-lg">
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="text"
                        value={itemSearch}
                        onChange={(e) => setItemSearch(e.target.value)}
                        placeholder="Search items by code or description..."
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                        autoFocus
                      />
                    </div>

                    <div className="max-h-60 overflow-y-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 sticky top-0">
                          <tr>
                            <th className="py-2 px-4 text-left text-sm font-medium text-gray-700">Code</th>
                            <th className="py-2 px-4 text-left text-sm font-medium text-gray-700">Description</th>
                            <th className="py-2 px-4 text-left text-sm font-medium text-gray-700">Price</th>
                            <th className="py-2 px-4 text-left text-sm font-medium text-gray-700"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredItems.map((item) => (
                            <tr 
                              key={item._id} 
                              className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                              onClick={() => selectItem(item)}
                            >
                              <td className="py-2 px-4 text-sm font-medium text-gray-800">{item.code}</td>
                              <td className="py-2 px-4 text-sm text-gray-700">{item.description}</td>
                              <td className="py-2 px-4 text-sm text-gray-700">
                                ${parseFloat(item.sellingPrice || item.price || 0).toFixed(2)}
                              </td>
                              <td className="py-2 px-4">
                                <button className="text-green-600 hover:text-green-700">
                                  Select
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Description */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg bg-gray-50"
                    value={form.description}
                    onChange={(e) => setForm({...form, description: e.target.value})}
                    placeholder="Auto-filled from item master"
                    rows="2"
                    readOnly
                  />
                </div>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Start Date</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    value={form.startDate}
                    onChange={(e) => setForm({...form, startDate: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">End Date</label>
                  <input
                    type="date"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    value={form.endDate}
                    onChange={(e) => setForm({...form, endDate: e.target.value})}
                  />
                </div>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  value={form.status}
                  onChange={(e) => setForm({...form, status: e.target.value})}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {/* Discount Tiers */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800">Discount Tiers</h3>
                  <button
                    type="button"
                    onClick={addTier}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"
                  >
                    <Plus size={14} />
                    Add Tier
                  </button>
                </div>

                {errors.tiers && (
                  <p className="text-sm text-red-600">{errors.tiers}</p>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="py-2 px-4 text-left text-sm font-medium text-gray-700">From Qty</th>
                        <th className="py-2 px-4 text-left text-sm font-medium text-gray-700">To Qty</th>
                        <th className="py-2 px-4 text-left text-sm font-medium text-gray-700">Discount %</th>
                        <th className="py-2 px-4 text-left text-sm font-medium text-gray-700">Discount Amount</th>
                        <th className="py-2 px-4 text-left text-sm font-medium text-gray-700"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {form.tiers.map((tier, index) => (
                        <tr key={index} className="border-b border-gray-100">
                          <td className="py-2 px-4">
                            <input
                              type="number"
                              min="0"
                              className={`w-full px-2 py-1.5 border ${errors[`tier${index}from`] ? 'border-red-500' : 'border-gray-300'} rounded-lg text-sm`}
                              value={tier.fromQty}
                              onChange={(e) => updateTier(index, 'fromQty', e.target.value)}
                              placeholder="From"
                            />
                          </td>
                          <td className="py-2 px-4">
                            <input
                              type="number"
                              min="0"
                              className={`w-full px-2 py-1.5 border ${errors[`tier${index}to`] ? 'border-red-500' : 'border-gray-300'} rounded-lg text-sm`}
                              value={tier.toQty}
                              onChange={(e) => updateTier(index, 'toQty', e.target.value)}
                              placeholder="To"
                            />
                          </td>
                          <td className="py-2 px-4">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              step="0.01"
                              className={`w-full px-2 py-1.5 border ${errors[`tier${index}discount`] ? 'border-red-500' : 'border-gray-300'} rounded-lg text-sm`}
                              value={tier.discountPercent}
                              onChange={(e) => updateTier(index, 'discountPercent', e.target.value)}
                              placeholder="%"
                            />
                          </td>
                          <td className="py-2 px-4">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              className={`w-full px-2 py-1.5 border ${errors[`tier${index}discount`] ? 'border-red-500' : 'border-gray-300'} rounded-lg text-sm`}
                              value={tier.discountAmount}
                              onChange={(e) => updateTier(index, 'discountAmount', e.target.value)}
                              placeholder="$"
                            />
                          </td>
                          <td className="py-2 px-4">
                            {form.tiers.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeTier(index)}
                                className="p-1 hover:bg-red-50 text-red-600 rounded"
                              >
                                <Trash2 size={16} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={saveDiscount}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800 text-white py-3 px-4 rounded-lg font-medium"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editId ? "Update Discount" : "Save Discount"}
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowForm(false)}
                  className="flex-1 flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium"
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