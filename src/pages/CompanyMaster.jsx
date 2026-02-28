import { useState, useEffect } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate } from "react-router-dom";
import {
  Building,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  ArrowLeft,
  Search,
  Hash,
  FileText,
  Phone,
  Mail,
  MessageCircle,
  CreditCard,
  Globe,
  MapPin,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertCircle,
  Lock
} from "lucide-react";

export default function CompanyMaster() {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    companyCode: "",
    companyName: "",
    address: "",
    telephone: "",
    whatsappNumber: "",
    email: "",
    tinNumber: "",
    vatNumber: "",
    vatRegistered: false,
    website: "",
    logo: "",
    status: "active"
  });

  const [errors, setErrors] = useState({});

  const breadcrumbItems = [
    { label: "Master File", path: "/master-file" },
    { label: "Company Master" }
  ];

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/companies");
      setCompanies(res.data);
    } catch (error) {
      console.error("Error loading companies:", error);
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => {
    // Check if company already exists
    if (companies.length > 0) {
      setError("Only one company can be registered in the system");
      setTimeout(() => setError(""), 5000);
      return;
    }
    
    setForm({
      companyCode: "",
      companyName: "",
      address: "",
      telephone: "",
      whatsappNumber: "",
      email: "",
      tinNumber: "",
      vatNumber: "",
      vatRegistered: false,
      website: "",
      logo: "",
      status: "active"
    });
    setEditId(null);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (company) => {
    setForm({
      companyCode: company.companyCode || "",
      companyName: company.companyName || "",
      address: company.address || "",
      telephone: company.telephone || "",
      whatsappNumber: company.whatsappNumber || "",
      email: company.email || "",
      tinNumber: company.tinNumber || "",
      vatNumber: company.vatNumber || "",
      vatRegistered: company.vatRegistered || false,
      website: company.website || "",
      logo: company.logo || "",
      status: company.status || "active"
    });
    setEditId(company._id);
    setErrors({});
    setShowForm(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.companyCode?.trim()) newErrors.companyCode = "Company code is required";
    if (!form.companyName?.trim()) newErrors.companyName = "Company name is required";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveCompany = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      console.log("Saving company data:", form);
      
      if (editId) {
        await axios.put(`http://localhost:5000/api/companies/${editId}`, form);
        console.log("Company updated successfully");
      } else {
        await axios.post("http://localhost:5000/api/companies", form);
        console.log("Company created successfully");
      }
      
      setShowForm(false);
      await loadCompanies();
      
      // Refresh the page to update VAT in all components
      window.location.reload();
    } catch (error) {
      console.error("Error saving company:", error);
      if (error.response) {
        alert(`Error: ${error.response.data.message || error.response.statusText}`);
      } else {
        alert("Error saving company. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteCompany = async (id) => {
    if (window.confirm("Are you sure you want to delete this company?")) {
      try {
        await axios.delete(`http://localhost:5000/api/companies/${id}`);
        loadCompanies();
      } catch (error) {
        console.error("Error deleting company:", error);
        alert("Error deleting company. Please try again.");
      }
    }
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
      {/* <Breadcrumb items={breadcrumbItems} /> */}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl">
                <Building size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Company Master</h1>
                <p className="text-gray-500">Manage company information (Single company only)</p>
              </div>
            </div>
            
            {companies.length === 0 && (
              <button
                onClick={openNew}
                className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white px-4 py-3 rounded-lg font-medium"
              >
                <Plus size={20} />
                Add Company
              </button>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <AlertCircle size={20} className="text-red-600" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Company Limit Info */}
        {companies.length > 0 && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <Lock size={20} className="text-blue-600" />
              <div>
                <p className="text-sm font-medium text-blue-800">Company already registered</p>
                <p className="text-xs text-blue-600">Only one company can be registered in the system.</p>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          </div>
        ) : (
          <>
            {/* Companies List */}
            {companies.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <Building size={64} className="text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No Company Registered</h3>
                <p className="text-gray-500 mb-6">Click the "Add Company" button to register your company.</p>
                <button
                  onClick={openNew}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-6 py-3 rounded-lg font-medium hover:opacity-90"
                >
                  <Plus size={20} />
                  Add Company
                </button>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {companies.map((company) => (
                  <div key={company._id} className="p-6">
                    {/* Company Header */}
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-indigo-50 rounded-xl flex items-center justify-center">
                          {company.logo ? (
                            <img src={company.logo} alt={company.companyName} className="w-12 h-12 object-contain" />
                          ) : (
                            <Building size={32} className="text-indigo-600" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-2xl font-bold text-gray-800">{company.companyName}</h2>
                            {getStatusBadge(company.status)}
                          </div>
                          <p className="text-sm text-gray-500">Code: {company.companyCode}</p>
                          {company.vatRegistered && (
                            <span className="inline-flex items-center mt-1 px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs">
                              VAT Registered (18%)
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEdit(company)}
                          className="px-4 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg font-medium flex items-center gap-2"
                        >
                          <Edit size={16} />
                          Edit Company
                        </button>
                        <button
                          onClick={() => deleteCompany(company._id)}
                          className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg font-medium flex items-center gap-2"
                        >
                          <Trash2 size={16} />
                          Delete
                        </button>
                      </div>
                    </div>

                    {/* Company Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="space-y-1">
                        <p className="text-xs text-gray-400">Address</p>
                        <div className="flex items-start gap-2">
                          <MapPin size={16} className="text-gray-400 mt-0.5" />
                          <p className="text-gray-700">{company.address || 'Not provided'}</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-gray-400">Telephone</p>
                        <div className="flex items-center gap-2">
                          <Phone size={16} className="text-gray-400" />
                          <p className="text-gray-700">{company.telephone || 'Not provided'}</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-gray-400">WhatsApp</p>
                        <div className="flex items-center gap-2">
                          <MessageCircle size={16} className="text-gray-400" />
                          <p className="text-gray-700">{company.whatsappNumber || 'Not provided'}</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-gray-400">Email</p>
                        <div className="flex items-center gap-2">
                          <Mail size={16} className="text-gray-400" />
                          <p className="text-gray-700">{company.email || 'Not provided'}</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-gray-400">TIN Number</p>
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-gray-400" />
                          <p className="text-gray-700">{company.tinNumber || 'Not provided'}</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs text-gray-400">VAT Number</p>
                        <div className="flex items-center gap-2">
                          <CreditCard size={16} className="text-gray-400" />
                          <p className="text-gray-700">{company.vatNumber || 'Not provided'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Company Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-100">
                    <Building size={20} className="text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {editId ? "Edit Company" : "Add New Company"}
                    </h2>
                    <p className="text-gray-500">Enter company details</p>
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
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Company Code <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className={`w-full pl-10 pr-3 py-2.5 border ${errors.companyCode ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      value={form.companyCode}
                      onChange={(e) => {
                        setForm({...form, companyCode: e.target.value});
                        if (errors.companyCode) setErrors({...errors, companyCode: ""});
                      }}
                      placeholder="Enter company code"
                    />
                  </div>
                  {errors.companyCode && <p className="text-sm text-red-600">{errors.companyCode}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Company Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className={`w-full pl-10 pr-3 py-2.5 border ${errors.companyName ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      value={form.companyName}
                      onChange={(e) => {
                        setForm({...form, companyName: e.target.value});
                        if (errors.companyName) setErrors({...errors, companyName: ""});
                      }}
                      placeholder="Enter company name"
                    />
                  </div>
                  {errors.companyName && <p className="text-sm text-red-600">{errors.companyName}</p>}
                </div>
              </div>

              {/* Address */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Address</label>
                <textarea
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.address}
                  onChange={(e) => setForm({...form, address: e.target.value})}
                  placeholder="Enter company address"
                  rows="2"
                />
              </div>

              {/* Contact Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Telephone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="tel"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={form.telephone}
                      onChange={(e) => setForm({...form, telephone: e.target.value})}
                      placeholder="Enter telephone number"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">WhatsApp Number</label>
                  <div className="relative">
                    <MessageCircle className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="tel"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={form.whatsappNumber}
                      onChange={(e) => setForm({...form, whatsappNumber: e.target.value})}
                      placeholder="Enter WhatsApp number"
                    />
                  </div>
                </div>
              </div>

              {/* Email and Website */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="email"
                      className={`w-full pl-10 pr-3 py-2.5 border ${errors.email ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                      value={form.email}
                      onChange={(e) => {
                        setForm({...form, email: e.target.value});
                        if (errors.email) setErrors({...errors, email: ""});
                      }}
                      placeholder="Enter email address"
                    />
                  </div>
                  {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">Website</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="url"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={form.website}
                      onChange={(e) => setForm({...form, website: e.target.value})}
                      placeholder="Enter website URL"
                    />
                  </div>
                </div>
              </div>

              {/* Tax Information */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">TIN Number</label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={form.tinNumber}
                      onChange={(e) => setForm({...form, tinNumber: e.target.value})}
                      placeholder="Enter TIN number"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">VAT Number</label>
                  <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="text"
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={form.vatNumber}
                      onChange={(e) => setForm({...form, vatNumber: e.target.value})}
                      placeholder="Enter VAT number"
                    />
                  </div>
                </div>
              </div>

              {/* VAT Registered Checkbox */}
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="vatRegistered"
                    checked={form.vatRegistered}
                    onChange={(e) => setForm({...form, vatRegistered: e.target.checked})}
                    className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                  />
                  <label htmlFor="vatRegistered" className="text-sm font-medium text-gray-700">
                    VAT Registered (18% VAT will be applied to all items)
                  </label>
                </div>
              </div>

              {/* Status */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <select
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  value={form.status}
                  onChange={(e) => setForm({...form, status: e.target.value})}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              {/* Logo Upload */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Company Logo</label>
                <input
                  type="file"
                  accept="image/*"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setForm({...form, logo: reader.result});
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
              <div className="flex items-center gap-3">
                <button
                  onClick={saveCompany}
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white py-3 px-4 rounded-lg font-medium"
                >
                  {saving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editId ? "Update Company" : "Save Company"}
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