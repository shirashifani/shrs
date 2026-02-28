import { useState, useEffect } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Landmark,
  Plus,
  Edit,
  Trash2,
  Save,
  BarChart3,
  X,
  Search,
  Building,
  CreditCard,
  FileText,
  Hash,
  Globe,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Briefcase,
  Copy,
  CheckCircle,
  XCircle
} from "lucide-react";

export default function Banks() {
  const navigate = useNavigate();
  const [banks, setBanks] = useState([]);
  const [filteredBanks, setFilteredBanks] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [expandedBank, setExpandedBank] = useState(null);

  const [form, setForm] = useState({
    bankCode: "",
    bankName: "",
    branches: [
      {
        branchCode: "",
        branchName: "",
        accountNumber: "",
        accountName: "",
        ifscCode: "",
        swiftCode: "",
        address: "",
        city: "",
        contactPerson: "",
        contactPhone: "",
        contactEmail: "",
        isDefault: false,
        status: "active"
      }
    ]
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadBanks();
  }, []);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredBanks(banks);
    } else {
      const filtered = banks.filter(bank =>
        bank.bankCode?.toLowerCase().includes(search.toLowerCase()) ||
        bank.bankName?.toLowerCase().includes(search.toLowerCase()) ||
        bank.branches?.some(branch => 
          branch.branchCode?.toLowerCase().includes(search.toLowerCase()) ||
          branch.branchName?.toLowerCase().includes(search.toLowerCase()) ||
          branch.accountNumber?.includes(search)
        )
      );
      setFilteredBanks(filtered);
    }
  }, [search, banks]);

  const loadBanks = async () => {
  setLoading(true);
  try {
    console.log("Fetching banks from API..."); // Debug log
    const res = await axios.get("http://localhost:5000/api/banks");
    console.log("Banks loaded:", res.data); // Debug log
    setBanks(res.data);
    setFilteredBanks(res.data);
  } catch (error) {
    console.error("Error loading banks:", error);
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error("Response data:", error.response.data);
      console.error("Response status:", error.response.status);
      alert(`Error ${error.response.status}: ${error.response.data.message || 'Failed to load banks'}`);
    } else if (error.request) {
      // The request was made but no response was received
      console.error("No response received:", error.request);
      alert("No response from server. Please check if backend is running.");
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error("Error setting up request:", error.message);
      alert("Error setting up request. Please try again.");
    }
  } finally {
    setLoading(false);
  }
};

  const openNew = () => {
    setForm({
      bankCode: "",
      bankName: "",
      branches: [
        {
          branchCode: "",
          branchName: "",
          accountNumber: "",
          accountName: "",
          ifscCode: "",
          swiftCode: "",
          address: "",
          city: "",
          contactPerson: "",
          contactPhone: "",
          contactEmail: "",
          isDefault: true,
          status: "active"
        }
      ]
    });
    setEditId(null);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (bank) => {
    setForm({
      bankCode: bank.bankCode || "",
      bankName: bank.bankName || "",
      branches: bank.branches?.length ? bank.branches : [
        {
          branchCode: "",
          branchName: "",
          accountNumber: "",
          accountName: "",
          ifscCode: "",
          swiftCode: "",
          address: "",
          city: "",
          contactPerson: "",
          contactPhone: "",
          contactEmail: "",
          isDefault: true,
          status: "active"
        }
      ]
    });
    setEditId(bank._id);
    setErrors({});
    setShowForm(true);
  };

  const toggleExpand = (bankId) => {
    setExpandedBank(expandedBank === bankId ? null : bankId);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.bankCode?.trim()) newErrors.bankCode = "Bank code is required";
    if (!form.bankName?.trim()) newErrors.bankName = "Bank name is required";
    
    // Validate branches
    let hasValidBranch = false;
    form.branches.forEach((branch, index) => {
      if (!branch.branchCode && !branch.branchName && !branch.accountNumber) {
        // Empty branch is allowed (will be filtered out)
        return;
      }
      
      hasValidBranch = true;
      
      if (!branch.branchCode?.trim()) {
        if (!newErrors[`branch${index}code`]) newErrors[`branch${index}code`] = "Branch code required";
      }
      if (!branch.branchName?.trim()) {
        if (!newErrors[`branch${index}name`]) newErrors[`branch${index}name`] = "Branch name required";
      }
      if (!branch.accountNumber?.trim()) {
        if (!newErrors[`branch${index}account`]) newErrors[`branch${index}account`] = "Account number required";
      }
    });

    if (!hasValidBranch) {
      newErrors.branches = "At least one branch is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveBank = async () => {
  if (!validateForm()) return;

  setSaving(true);
  try {
    // Filter out empty branches
    const payload = {
      ...form,
      branches: form.branches.filter(b => 
        b.branchCode?.trim() && b.branchName?.trim() && b.accountNumber?.trim()
      )
    };
    
    console.log("Saving payload:", JSON.stringify(payload, null, 2)); // Debug log

    if (editId) {
      await axios.put(`http://localhost:5000/api/banks/${editId}`, payload);
    } else {
      await axios.post("http://localhost:5000/api/banks", payload);
    }
    setShowForm(false);
    loadBanks();
    alert("Bank saved successfully!");
  } catch (error) {
    console.error("Error saving bank:", error);
    if (error.response) {
      console.error("Error response data:", error.response.data);
      alert(`Error: ${error.response.data.message || error.response.statusText}`);
    } else {
      alert("Error saving bank. Please try again.");
    }
  } finally {
    setSaving(false);
  }
};

  const deleteBank = async (id) => {
    if (window.confirm("Are you sure you want to delete this bank and all its branches?")) {
      try {
        await axios.delete(`http://localhost:5000/api/banks/${id}`);
        loadBanks();
      } catch (error) {
        console.error("Error deleting bank:", error);
        alert("Error deleting bank. Please try again.");
      }
    }
  };

  const addBranch = () => {
    setForm({
      ...form,
      branches: [
        ...form.branches,
        {
          branchCode: "",
          branchName: "",
          accountNumber: "",
          accountName: "",
          ifscCode: "",
          swiftCode: "",
          address: "",
          city: "",
          contactPerson: "",
          contactPhone: "",
          contactEmail: "",
          isDefault: form.branches.length === 0,
          status: "active"
        }
      ]
    });
  };

  const removeBranch = (index) => {
    if (form.branches.length <= 1) {
      alert("At least one branch is required");
      return;
    }
    const newBranches = form.branches.filter((_, i) => i !== index);
    setForm({ ...form, branches: newBranches });
  };

  const updateBranch = (index, field, value) => {
    const newBranches = [...form.branches];
    newBranches[index] = { ...newBranches[index], [field]: value };
    setForm({ ...form, branches: newBranches });
  };

  const setDefaultBranch = (index) => {
    const newBranches = form.branches.map((branch, i) => ({
      ...branch,
      isDefault: i === index
    }));
    setForm({ ...form, branches: newBranches });
  };

  const copyBranchDetails = (index) => {
    const sourceBranch = form.branches[index];
    const newBranches = form.branches.map((branch, i) => {
      if (i === index) return branch;
      return {
        ...branch,
        accountName: sourceBranch.accountName || branch.accountName,
        ifscCode: sourceBranch.ifscCode || branch.ifscCode,
        swiftCode: sourceBranch.swiftCode || branch.swiftCode,
        address: sourceBranch.address || branch.address,
        city: sourceBranch.city || branch.city
      };
    });
    setForm({ ...form, branches: newBranches });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium flex items-center gap-1"><CheckCircle size={12} /> Active</span>;
      case 'inactive':
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium flex items-center gap-1"><XCircle size={12} /> Inactive</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">{status}</span>;
    }
  };

  return (
    <Layout>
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
            <div className="p-3 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl">
              <Landmark size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Bank Master</h1>
              <p className="text-gray-500">Manage banks and their branches</p>
            </div>
          </div>
          <button
            onClick={openNew}
            className="flex items-center gap-2 bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white px-4 py-3 rounded-lg font-medium"
          >
            <Plus size={20} />
            Add New Bank
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Banks</p>
              <p className="text-2xl font-bold text-gray-800">{banks.length}</p>
            </div>
            <div className="p-2 bg-yellow-50 rounded-lg">
              <Landmark size={20} className="text-yellow-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Branches</p>
              <p className="text-2xl font-bold text-blue-600">
                {banks.reduce((sum, bank) => sum + (bank.branches?.length || 0), 0)}
              </p>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <Briefcase size={20} className="text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Banks</p>
              <p className="text-2xl font-bold text-green-600">
                {banks.filter(b => b.status === 'active').length}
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
              <p className="text-sm text-gray-500">Avg Branches/Bank</p>
              <p className="text-2xl font-bold text-purple-600">
                {banks.length > 0 
                  ? (banks.reduce((sum, bank) => sum + (bank.branches?.length || 0), 0) / banks.length).toFixed(1)
                  : "0"}
              </p>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg">
              <BarChart3 size={20} className="text-purple-600" />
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
              placeholder="Search by bank name, branch code, account number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
            />
          </div>
          <button
            onClick={loadBanks}
            className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50"
            title="Refresh"
          >
            <RefreshCw size={20} className="text-gray-600" />
          </button>
        </div>
      </div>

      {/* Banks List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600"></div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredBanks.length === 0 ? (
              <div className="text-center py-12">
                <Landmark size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">No banks found</p>
                <p className="text-gray-400">Add your first bank to get started</p>
              </div>
            ) : (
              filteredBanks.map((bank) => (
                <div key={bank._id} className="p-4">
                  {/* Bank Header */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-12 h-12 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-xl flex items-center justify-center">
                        <Landmark size={24} className="text-yellow-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="font-bold text-gray-800">{bank.bankName}</h3>
                          <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
                            Code: {bank.bankCode}
                          </span>
                          {getStatusBadge(bank.status)}
                        </div>
                        <p className="text-sm text-gray-500">
                          {bank.branches?.length || 0} branch(es)
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => toggleExpand(bank._id)}
                        className="p-2 hover:bg-gray-100 rounded-lg"
                      >
                        {expandedBank === bank._id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      <button
                        onClick={() => openEdit(bank)}
                        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg"
                        title="Edit Bank"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => deleteBank(bank._id)}
                        className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg"
                        title="Delete Bank"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Branches */}
                  {expandedBank === bank._id && (
                    <div className="mt-4 ml-16 space-y-3">
                      {bank.branches?.map((branch, index) => (
                        <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                              <Briefcase size={16} className="text-blue-600" />
                              <h4 className="font-medium text-gray-800">{branch.branchName}</h4>
                              {branch.isDefault && (
                                <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                  Default
                                </span>
                              )}
                              {getStatusBadge(branch.status)}
                            </div>
                            <span className="text-xs font-mono bg-gray-200 px-2 py-1 rounded">
                              Code: {branch.branchCode}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-gray-500">Account Number:</span>
                              <p className="font-medium text-gray-800">{branch.accountNumber}</p>
                            </div>
                            <div>
                              <span className="text-gray-500">Account Name:</span>
                              <p className="font-medium text-gray-800">{branch.accountName}</p>
                            </div>
                            {branch.ifscCode && (
                              <div>
                                <span className="text-gray-500">IFSC Code:</span>
                                <p className="font-medium text-gray-800">{branch.ifscCode}</p>
                              </div>
                            )}
                            {branch.swiftCode && (
                              <div>
                                <span className="text-gray-500">SWIFT Code:</span>
                                <p className="font-medium text-gray-800">{branch.swiftCode}</p>
                              </div>
                            )}
                            {branch.address && (
                              <div className="col-span-2">
                                <span className="text-gray-500">Address:</span>
                                <p className="text-gray-700">{branch.address}</p>
                              </div>
                            )}
                          </div>
                          
                          {(branch.contactPerson || branch.contactPhone || branch.contactEmail) && (
                            <div className="mt-3 pt-3 border-t border-gray-200 grid grid-cols-3 gap-4 text-sm">
                              {branch.contactPerson && (
                                <div>
                                  <span className="text-gray-500">Contact:</span>
                                  <p className="text-gray-700">{branch.contactPerson}</p>
                                </div>
                              )}
                              {branch.contactPhone && (
                                <div>
                                  <span className="text-gray-500">Phone:</span>
                                  <p className="text-gray-700">{branch.contactPhone}</p>
                                </div>
                              )}
                              {branch.contactEmail && (
                                <div>
                                  <span className="text-gray-500">Email:</span>
                                  <p className="text-gray-700">{branch.contactEmail}</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Bank Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-yellow-100">
                    <Landmark size={20} className="text-yellow-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {editId ? "Edit Bank" : "Add New Bank"}
                    </h2>
                    <p className="text-gray-500">Add bank and branch details</p>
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
              {/* Bank Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Bank Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className={`w-full px-3 py-2.5 border ${errors.bankCode ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500`}
                    value={form.bankCode}
                    onChange={(e) => setForm({...form, bankCode: e.target.value})}
                    placeholder="Enter bank code"
                  />
                  {errors.bankCode && <p className="text-sm text-red-600">{errors.bankCode}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Bank Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className={`w-full px-3 py-2.5 border ${errors.bankName ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500`}
                    value={form.bankName}
                    onChange={(e) => setForm({...form, bankName: e.target.value})}
                    placeholder="Enter bank name"
                  />
                  {errors.bankName && <p className="text-sm text-red-600">{errors.bankName}</p>}
                </div>
              </div>

              {/* Branches */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800">Branches</h3>
                  <button
                    type="button"
                    onClick={addBranch}
                    className="flex items-center gap-1 px-3 py-1.5 bg-yellow-600 text-white rounded-lg text-sm hover:bg-yellow-700"
                  >
                    <Plus size={14} />
                    Add Branch
                  </button>
                </div>

                {errors.branches && (
                  <p className="text-sm text-red-600">{errors.branches}</p>
                )}

                {form.branches.map((branch, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-gray-700">Branch {index + 1}</h4>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => copyBranchDetails(index)}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 rounded"
                          title="Copy branch details to others"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBranch(index)}
                          className="p-1.5 hover:bg-red-50 text-red-600 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Branch Code <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          className={`w-full px-3 py-2 border ${errors[`branch${index}code`] ? 'border-red-500' : 'border-gray-300'} rounded-lg`}
                          value={branch.branchCode}
                          onChange={(e) => updateBranch(index, 'branchCode', e.target.value)}
                          placeholder="Enter branch code"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Branch Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          className={`w-full px-3 py-2 border ${errors[`branch${index}name`] ? 'border-red-500' : 'border-gray-300'} rounded-lg`}
                          value={branch.branchName}
                          onChange={(e) => updateBranch(index, 'branchName', e.target.value)}
                          placeholder="Enter branch name"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Account Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          className={`w-full px-3 py-2 border ${errors[`branch${index}account`] ? 'border-red-500' : 'border-gray-300'} rounded-lg`}
                          value={branch.accountNumber}
                          onChange={(e) => updateBranch(index, 'accountNumber', e.target.value)}
                          placeholder="Enter account number"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Account Name</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.accountName}
                          onChange={(e) => updateBranch(index, 'accountName', e.target.value)}
                          placeholder="Enter account name"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">IFSC Code</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.ifscCode}
                          onChange={(e) => updateBranch(index, 'ifscCode', e.target.value)}
                          placeholder="Enter IFSC code"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">SWIFT Code</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.swiftCode}
                          onChange={(e) => updateBranch(index, 'swiftCode', e.target.value)}
                          placeholder="Enter SWIFT code"
                        />
                      </div>

                      <div className="col-span-2 space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Address</label>
                        <textarea
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.address}
                          onChange={(e) => updateBranch(index, 'address', e.target.value)}
                          placeholder="Enter branch address"
                          rows="2"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">City</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.city}
                          onChange={(e) => updateBranch(index, 'city', e.target.value)}
                          placeholder="Enter city"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Contact Person</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.contactPerson}
                          onChange={(e) => updateBranch(index, 'contactPerson', e.target.value)}
                          placeholder="Enter contact person"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Contact Phone</label>
                        <input
                          type="text"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.contactPhone}
                          onChange={(e) => updateBranch(index, 'contactPhone', e.target.value)}
                          placeholder="Enter phone number"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Contact Email</label>
                        <input
                          type="email"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.contactEmail}
                          onChange={(e) => updateBranch(index, 'contactEmail', e.target.value)}
                          placeholder="Enter email"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Status</label>
                        <select
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          value={branch.status}
                          onChange={(e) => updateBranch(index, 'status', e.target.value)}
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>

                      <div className="space-y-2 flex items-center">
                        <label className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={branch.isDefault}
                            onChange={() => setDefaultBranch(index)}
                            className="rounded"
                          />
                          <span className="text-sm text-gray-700">Default Branch</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={saveBank}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-600 to-yellow-700 hover:from-yellow-700 hover:to-yellow-800 text-white py-3 px-4 rounded-lg font-medium"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editId ? "Update Bank" : "Save Bank"}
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