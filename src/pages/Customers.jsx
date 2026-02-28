import { useEffect, useState } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  ArrowLeft,
  Search,
  Phone,
  Mail,
  CreditCard,
  Target,
  Building,
  User,
  Hash,
  MapPin,
  FileText,
  MessageCircle,
  Calendar,
  TrendingDown
} from "lucide-react";

export default function CustomerMaster() {
  const breadcrumbItems = [
    {label: "Master File", path: "/master-file"},
    {label: "Customer Master"}
  ];
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customerCode: "",
    customerName: "",
    address: "",
    telephone: "",
    email: "",
    brcNumber: "",
    vatNumber: "",
    whatsappNumber: "",
    ownerName: "",
    contactNumber: "",
    creditLimit: "",
    discount: "",
    dueDays: "",
    monthlyTarget: ""
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadCustomers();
  }, []);

  useEffect(() => {
    if (search.trim() === "") {
      setFilteredCustomers(customers);
    } else {
      const filtered = customers.filter(
        customer =>
          customer.customerCode?.toLowerCase().includes(search.toLowerCase()) ||
          customer.customerName?.toLowerCase().includes(search.toLowerCase()) ||
          customer.telephone?.includes(search) ||
          customer.email?.toLowerCase().includes(search.toLowerCase())
      );
      setFilteredCustomers(filtered);
    }
  }, [search, customers]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/customers");
      setCustomers(res.data);
      setFilteredCustomers(res.data);
    } catch (error) {
      console.error("Error loading customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const openPopup = (customer = {}) => {
    setForm({
      customerCode: customer.customerCode || "",
      customerName: customer.customerName || "",
      address: customer.address || "",
      telephone: customer.telephone || "",
      email: customer.email || "",
      brcNumber: customer.brcNumber || "",
      vatNumber: customer.vatNumber || "",
      whatsappNumber: customer.whatsappNumber || "",
      ownerName: customer.ownerName || "",
      contactNumber: customer.contactNumber || "",
      creditLimit: customer.creditLimit || "",
      discount: customer.discount || "",
      dueDays: customer.dueDays || "",
      monthlyTarget: customer.monthlyTarget || ""
    });
    setEditId(customer._id || null);
    setErrors({});
    setShow(true);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.customerCode?.trim()) newErrors.customerCode = "Customer Code is required";
    if (!form.customerName?.trim()) newErrors.customerName = "Customer Name is required";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }
    if (form.telephone && !/^\d+$/.test(form.telephone)) {
      newErrors.telephone = "Phone number should contain only digits";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveCustomer = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      if (editId) {
        await axios.put(`http://localhost:5000/api/customers/${editId}`, form);
      } else {
        await axios.post("http://localhost:5000/api/customers", form);
      }
      setShow(false);
      loadCustomers();
    } catch (error) {
      console.error("Error saving customer:", error);
      alert("Error saving customer. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const deleteCustomer = async () => {
    if (window.confirm("Are you sure you want to delete this customer?")) {
      try {
        await axios.delete(`http://localhost:5000/api/customers/${editId}`);
        setShow(false);
        loadCustomers();
      } catch (error) {
        console.error("Error deleting customer:", error);
        alert("Error deleting customer. Please try again.");
      }
    }
  };

  const getStatusColor = (dueDays) => {
    const days = parseInt(dueDays) || 0;
    if (days === 0) return "bg-gray-100 text-gray-800";
    if (days <= 7) return "bg-green-100 text-green-800";
    if (days <= 30) return "bg-blue-100 text-blue-800";
    return "bg-yellow-100 text-yellow-800";
  };

  return (
    <Layout>
      {/* <Breadcrumb items={breadcrumbItems} /> */}
      {/* Header with Back Button */}
      <div className="mb-6">
        {/* <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button> */}
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
              <Users size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Customer Master</h1>
              <p className="text-gray-500">Manage your customer database</p>
            </div>
          </div>
          <button
            onClick={() => openPopup()}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-3 rounded-lg font-medium transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <Plus size={20} />
            Add New Customer
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search customers by name, code, phone or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">CUSTOMER CODE</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">CUSTOMER NAME</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">CONTACT</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">CREDIT LIMIT</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">DUE DAYS</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-700">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-12">
                      <Users size={48} className="text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">No customers found</p>
                      <p className="text-gray-400">Add your first customer to get started</p>
                    </td>
                  </tr>
                ) : (
                  filteredCustomers.map((customer) => (
                    <tr 
                      key={customer._id} 
                      className="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => openPopup(customer)}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg flex items-center justify-center">
                            <Hash size={16} className="text-purple-600" />
                          </div>
                          <div>
                            <span className="font-medium text-gray-800 block">{customer.customerCode}</span>
                            {customer.brcNumber && (
                              <span className="text-xs text-gray-500">BRC: {customer.brcNumber}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-pink-100 to-pink-50 rounded-lg flex items-center justify-center">
                            <User size={16} className="text-pink-600" />
                          </div>
                          <div>
                            <span className="font-medium text-gray-800 block">{customer.customerName}</span>
                            {customer.ownerName && (
                              <span className="text-xs text-gray-500">Owner: {customer.ownerName}</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-1">
                          {customer.telephone && (
                            <div className="flex items-center gap-2">
                              <Phone size={14} className="text-gray-400" />
                              <span className="text-sm">{customer.telephone}</span>
                            </div>
                          )}
                          {customer.email && (
                            <div className="flex items-center gap-2">
                              <Mail size={14} className="text-gray-400" />
                              <span className="text-sm text-gray-600 truncate max-w-[150px]">{customer.email}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <CreditCard size={16} className="text-gray-400" />
                          <span className="font-medium">
                            ${parseFloat(customer.creditLimit || 0).toLocaleString()}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(customer.dueDays)}`}>
                          {customer.dueDays || 0} days
                        </span>
                      </td>
                      <td className="py-4 px-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openPopup(customer)}
                            className="flex items-center gap-1 px-3 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          >
                            <Edit size={16} />
                            <span>Edit</span>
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

        {/* Summary */}
        {filteredCustomers.length > 0 && (
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 border-t border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="text-gray-600">
                Showing <span className="font-semibold">{filteredCustomers.length}</span> of{" "}
                <span className="font-semibold">{customers.length}</span> customers
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className="text-sm text-gray-500">Total Credit Limit</div>
                  <div className="font-bold text-lg">
                    ${customers.reduce((sum, cust) => sum + (parseFloat(cust.creditLimit) || 0), 0).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Active Customers</div>
                  <div className="font-bold text-lg text-green-600">
                    {customers.filter(c => parseInt(c.dueDays || 0) <= 30).length}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500">Avg. Discount</div>
                  <div className="font-bold text-lg text-purple-600">
                    {customers.length > 0 
                      ? (customers.reduce((sum, cust) => sum + (parseFloat(cust.discount) || 0), 0) / customers.length).toFixed(1)
                      : "0.0"
                    }%
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 p-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${editId ? 'bg-yellow-100' : 'bg-purple-100'}`}>
                    {editId ? <Edit size={20} className="text-yellow-600" /> : <Plus size={20} className="text-purple-600" />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      {editId ? "Edit Customer" : "Add New Customer"}
                    </h2>
                    <p className="text-gray-500">Fill in the customer details below</p>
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

            {/* Modal Body */}
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                {/* Basic Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
                    <User size={20} />
                    Basic Information
                  </div>
                  
                  {["customerCode", "customerName", "ownerName", "address"].map((field) => (
                    <div key={field} className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">
                        {field.replace(/([A-Z])/g, ' $1').toUpperCase()}
                      </label>
                      <div className="relative">
                        {field === "address" && (
                          <MapPin className="absolute left-3 top-3 text-gray-400" size={16} />
                        )}
                        {field === "ownerName" && (
                          <User className="absolute left-3 top-3 text-gray-400" size={16} />
                        )}
                        <input
                          type="text"
                          className={`w-full ${field === "address" || field === "ownerName" ? 'pl-10' : ''} px-3 py-2.5 border ${
                            errors[field] ? 'border-red-300' : 'border-gray-300'
                          } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                          value={form[field] || ""}
                          onChange={(e) => {
                            setForm({ ...form, [field]: e.target.value });
                            if (errors[field]) setErrors({ ...errors, [field]: "" });
                          }}
                          placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`}
                        />
                      </div>
                      {errors[field] && <p className="text-sm text-red-600">{errors[field]}</p>}
                    </div>
                  ))}
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
                    <Phone size={20} />
                    Contact Information
                  </div>
                  
                  {["telephone", "email", "whatsappNumber", "contactNumber"].map((field) => (
                    <div key={field} className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">
                        {field.replace(/([A-Z])/g, ' $1').toUpperCase()}
                      </label>
                      <div className="relative">
                        {field.includes("phone") || field.includes("Number") ? (
                          <Phone className="absolute left-3 top-3 text-gray-400" size={16} />
                        ) : field === "email" ? (
                          <Mail className="absolute left-3 top-3 text-gray-400" size={16} />
                        ) : null}
                        <input
                          type={field === "email" ? "email" : "tel"}
                          className={`w-full pl-10 pr-3 py-2.5 border ${
                            errors[field] ? 'border-red-300' : 'border-gray-300'
                          } rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                          value={form[field] || ""}
                          onChange={(e) => {
                            setForm({ ...form, [field]: e.target.value });
                            if (errors[field]) setErrors({ ...errors, [field]: "" });
                          }}
                          placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`}
                        />
                      </div>
                      {errors[field] && <p className="text-sm text-red-600">{errors[field]}</p>}
                    </div>
                  ))}
                </div>

                {/* Business Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
                    <Building size={20} />
                    Business Information
                  </div>
                  
                  {["brcNumber", "vatNumber"].map((field) => (
                    <div key={field} className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">
                        {field.replace(/([A-Z])/g, ' $1').toUpperCase()}
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-3 text-gray-400" size={16} />
                        <input
                          type="text"
                          className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                          value={form[field] || ""}
                          onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                          placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Financial Information */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-lg font-semibold text-gray-800 mb-2">
                    <CreditCard size={20} />
                    Financial Information
                  </div>
                  
                  {["creditLimit", "discount", "dueDays", "monthlyTarget"].map((field) => (
                    <div key={field} className="space-y-1">
                      <label className="block text-sm font-medium text-gray-700">
                        {field.replace(/([A-Z])/g, ' $1').toUpperCase()}
                      </label>
                      <div className="relative">
                        {field === "creditLimit" && (
                          <CreditCard className="absolute left-3 top-3 text-gray-400" size={16} />
                        )}
                        {field === "discount" && (
                          <TrendingDown className="absolute left-3 top-3 text-gray-400" size={16} />
                        )}
                        {field === "dueDays" && (
                          <Calendar className="absolute left-3 top-3 text-gray-400" size={16} />
                        )}
                        {field === "monthlyTarget" && (
                          <Target className="absolute left-3 top-3 text-gray-400" size={16} />
                        )}
                        <input
                          type="number"
                          className={`w-full ${["creditLimit", "discount", "dueDays", "monthlyTarget"].includes(field) ? 'pl-10' : ''} px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500`}
                          value={form[field] || ""}
                          onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                          placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 rounded-b-2xl">
              <div className="flex items-center justify-between">
                <div>
                  {editId && (
                    <button
                      onClick={deleteCustomer}
                      disabled={saving}
                      className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50"
                    >
                      <Trash2 size={18} />
                      Delete Customer
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShow(false)}
                    disabled={saving}
                    className="px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveCustomer}
                    disabled={saving}
                    className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        {editId ? "Update Customer" : "Save Customer"}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}