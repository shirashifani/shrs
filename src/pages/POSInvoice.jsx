import { useState, useEffect, useRef } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate } from "react-router-dom";
import { useCompany } from '../context/CompanyContext';
import {
  ShoppingCart,
  Search,
  Package,
  Plus,
  Trash2,
  Calculator,
  User,
  Phone,
  MapPin,
  FileText,
  X,
  Hash,
  Tag,
  Percent,
  Save,
  CreditCard,
  DollarSign,
  Printer,
  Download,
  RefreshCw,
  Minus,
  PlusCircle,
  Barcode,
  Keyboard,
  AlertCircle,
  CheckCircle,
  Clock,
  TrendingUp,
  Users,
  Settings,
  HelpCircle
} from "lucide-react";

export default function POSInvoice() {
  const navigate = useNavigate();
  const { company, vatRate, getSellingPrice } = useCompany();
  
  // Refs for keyboard shortcuts
  const barcodeInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const cashReceivedRef = useRef(null);
  
  const [items, setItems] = useState([]);
  const [itemMaster, setItemMaster] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [activeTab, setActiveTab] = useState("items"); // items, payment, customer
  
  const [item, setItem] = useState({
    _id: "",
    code: "",
    name: "",
    price: "",
    qty: 1,
  });

  const [customer, setCustomer] = useState({
    name: "Walk-in Customer",
    phone: "",
    address: ""
  });

  const [payment, setPayment] = useState({
    discountType: "percentage",
    discountValue: 0,
    taxRate: vatRate, // Set from company VAT
    cashReceived: 0,
    paymentMethod: "cash",
    cardNumber: "",
    cardHolderName: "",
    reference: ""
  });

  const [recentSales, setRecentSales] = useState([]);
  const [quickProducts, setQuickProducts] = useState([]);

  const breadcrumbItems = [
    { label: "Sales", path: "/sales" },
    { label: "POS Invoice" }
  ];

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // F1 - Show keyboard shortcuts
      if (e.key === 'F1') {
        e.preventDefault();
        setShowKeyboardShortcuts(!showKeyboardShortcuts);
      }
      // F2 - Focus barcode input
      if (e.key === 'F2') {
        e.preventDefault();
        barcodeInputRef.current?.focus();
      }
      // F3 - Focus search input
      if (e.key === 'F3') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // F4 - Process payment
      if (e.key === 'F4') {
        e.preventDefault();
        if (items.length > 0) {
          setShowPaymentModal(true);
        }
      }
      // F5 - Clear cart
      if (e.key === 'F5') {
        e.preventDefault();
        if (items.length > 0 && window.confirm("Clear all items?")) {
          setItems([]);
        }
      }
      // F6 - Focus cash received
      if (e.key === 'F6') {
        e.preventDefault();
        cashReceivedRef.current?.focus();
      }
      // Ctrl+S - Save sale
      if (e.ctrlKey && e.key === 's') {
        e.preventDefault();
        handlePayment();
      }
      // Esc - Close modal
      if (e.key === 'Escape') {
        setShowPaymentModal(false);
        setShowKeyboardShortcuts(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, showKeyboardShortcuts]);

  // Load items from master file
  useEffect(() => {
    loadItems();
    loadRecentSales();
    loadQuickProducts();
  }, []);

  const loadItems = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/items");
      setItemMaster(res.data);
    } catch (error) {
      console.error("Error loading items:", error);
    } finally {
      setLoading(false);
    }
  };

 const loadRecentSales = async () => {
  try {
    // Try the recent endpoint first
    const res = await axios.get("http://localhost:5000/api/sales/recent?limit=5");
    setRecentSales(res.data);
  } catch (error) {
    console.log("Recent endpoint not found, falling back to regular sales");
    // Fall back to regular sales endpoint
    try {
      const fallbackRes = await axios.get("http://localhost:5000/api/sales");
      // Sort by date and take first 5
      const sorted = fallbackRes.data.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      ).slice(0, 5);
      setRecentSales(sorted);
    } catch (fallbackError) {
      console.error("Error loading sales:", fallbackError);
    }
  }
};

  const loadQuickProducts = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/items?quick=true&limit=12");
      setQuickProducts(res.data);
    } catch (error) {
      console.error("Error loading quick products:", error);
    }
  };

  // Handle barcode scan
  const handleBarcodeSubmit = () => {
    if (!barcodeInput.trim()) return;

    const foundItem = itemMaster.find(i =>
      i.barcode === barcodeInput ||
      i.code === barcodeInput ||
      i.description?.toLowerCase().includes(barcodeInput.toLowerCase())
    );

    if (foundItem) {
      addItemToCart(foundItem);
      setBarcodeInput("");
    } else {
      alert("Item not found");
    }
  };

  // Filter items based on search
  const filteredItems = itemMaster.filter(i =>
    i.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.barcode?.includes(searchQuery)
  );

  const addItemToCart = (selectedItem) => {
  const price = getSellingPrice(selectedItem);
  
  const existingItem = items.find(i => i._id === selectedItem._id);
  if (existingItem) {
    const updatedItems = items.map(i =>
      i._id === selectedItem._id
        ? { ...i, qty: i.qty + 1, total: (i.qty + 1) * i.price }
        : i
    );
    setItems(updatedItems);
  } else {
    setItems([...items, {
      _id: selectedItem._id,
      code: selectedItem.code,
      name: selectedItem.description,
      price: price,
      qty: 1,
      total: price,
      stock: selectedItem.mainQty || 0  // Store current stock
    }]);
  }
};

  const addItem = () => {
    if (!item._id || !item.price) return;

    const existingItem = items.find(i => i._id === item._id);
    if (existingItem) {
      const updatedItems = items.map(i =>
        i._id === item._id
          ? { ...i, qty: i.qty + item.qty, total: (i.qty + item.qty) * i.price }
          : i
      );
      setItems(updatedItems);
    } else {
      setItems([...items, {
        ...item,
        total: item.price * item.qty
      }]);
    }

    setItem({ _id: "", code: "", name: "", price: "", qty: 1 });
    setSearchQuery("");
  };

  const selectItem = (selectedItem) => {
    const price = getSellingPrice(selectedItem);
    setItem({
      _id: selectedItem._id,
      code: selectedItem.code,
      name: selectedItem.description,
      price: price,
      qty: 1
    });
    setSearchQuery("");
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, newQty) => {
    if (newQty < 1) {
      removeItem(index);
      return;
    }
    const updatedItems = [...items];
    updatedItems[index].qty = newQty;
    updatedItems[index].total = newQty * updatedItems[index].price;
    setItems(updatedItems);
  };

  // Calculate totals
  const subtotal = items.reduce((sum, i) => sum + i.total, 0);

  let discountAmount = 0;
  if (payment.discountType === "percentage") {
    discountAmount = subtotal * (parseFloat(payment.discountValue) || 0) / 100;
  } else {
    discountAmount = parseFloat(payment.discountValue) || 0;
  }

  const taxAmount = subtotal * (parseFloat(payment.taxRate) || 0) / 100;
  const netAmount = subtotal - discountAmount + taxAmount;
  const balance = netAmount - (parseFloat(payment.cashReceived) || 0);

  const handlePayment = async () => {
  if (items.length === 0) {
    alert("Please add items to the sale");
    return;
  }

  if (payment.paymentMethod === "cash" && parseFloat(payment.cashReceived) < netAmount) {
    alert("Cash received is less than the total amount");
    return;
  }

  try {
    // Format the items correctly
    const formattedItems = items.map(i => ({
      itemId: i._id,
      code: i.code,
      description: i.name,
      quantity: i.qty,
      price: parseFloat(i.price),
      total: parseFloat(i.total)
    }));

    const saleData = {
      invoiceType: "pos",
      customerName: customer.name || "Walk-in Customer",
      customerPhone: customer.phone || "",
      customerAddress: customer.address || "",
      items: formattedItems,
      subtotal: parseFloat(subtotal).toFixed(2),
      discount: parseFloat(payment.discountValue) || 0,
      discountAmount: parseFloat(discountAmount).toFixed(2),
      taxRate: parseFloat(payment.taxRate) || 0,
      taxAmount: parseFloat(taxAmount).toFixed(2),
      netAmount: parseFloat(netAmount).toFixed(2),
      paymentMethod: payment.paymentMethod,
      cashReceived: parseFloat(payment.cashReceived) || 0,
      balance: parseFloat(balance).toFixed(2),
      status: "completed",
      date: new Date().toISOString(),
      vatApplied: vatRate > 0,
      vatRate: vatRate
    };

    console.log("Sending sale data:", JSON.stringify(saleData, null, 2));

    const response = await axios.post("http://localhost:5000/api/sales", saleData);
    
    console.log("Sale saved successfully:", response.data);
    
    // Update stock quantities
    // Update stock quantities - replace the existing loop with this
  for (const cartItem of items) {
    try {
      // Get current stock from the item in cart (we stored it when adding)
          const currentStock = parseFloat(cartItem.stock) || 0;
          const newStock = Math.max(0, currentStock - cartItem.qty);
          
          console.log(`Updating stock for ${cartItem.code}: ${currentStock} -> ${newStock}`);
          
          // Use the stock-specific endpoint
          await axios.patch(`http://localhost:5000/api/items/${cartItem._id}/stock`, {
            mainQty: newStock
          });
        } catch (stockError) {
          console.error("Error updating stock for item:", cartItem.code, stockError);
          if (stockError.response) {
            console.error("Error response:", stockError.response.data);
          }
        }
      }

    alert("Sale completed successfully!");
    resetForm();
    setShowPaymentModal(false);
    loadRecentSales();
  } catch (error) {
    console.error("Error saving sale:", error);
    if (error.response) {
      console.error("Error response data:", error.response.data);
      alert(`Error: ${error.response.data.message || 'Server error'}`);
    } else if (error.request) {
      console.error("No response received");
      alert("No response from server. Please check if backend is running.");
    } else {
      console.error("Error message:", error.message);
      alert("Error saving sale. Please try again.");
    }
  }
};

  const resetForm = () => {
    setItems([]);
    setCustomer({
      name: "Walk-in Customer",
      phone: "",
      address: ""
    });
    setPayment({
      discountType: "percentage",
      discountValue: 0,
      taxRate: vatRate,
      cashReceived: 0,
      paymentMethod: "cash",
      cardNumber: "",
      cardHolderName: "",
      reference: ""
    });
  };

  // Keyboard shortcuts modal
  const KeyboardShortcutsModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Keyboard size={20} />
            Keyboard Shortcuts
          </h2>
          <button onClick={() => setShowKeyboardShortcuts(false)} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">F1</span>
              <span className="font-medium">Show/Hide Shortcuts</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">F2</span>
              <span className="font-medium">Focus Barcode Scanner</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">F3</span>
              <span className="font-medium">Focus Search</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">F4</span>
              <span className="font-medium">Open Payment</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">F5</span>
              <span className="font-medium">Clear Cart</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">F6</span>
              <span className="font-medium">Focus Cash Received</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">Ctrl+S</span>
              <span className="font-medium">Save/Process</span>
            </div>
            <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-gray-600">Esc</span>
              <span className="font-medium">Close Modal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Payment Modal
  const PaymentModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Complete Payment</h2>
          <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Payment Method Selection */}
          <div className="grid grid-cols-3 gap-3">
            {['cash', 'card', 'credit'].map((method) => (
              <button
                key={method}
                onClick={() => setPayment({...payment, paymentMethod: method})}
                className={`p-4 border rounded-xl flex flex-col items-center gap-2 transition-all ${
                  payment.paymentMethod === method
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                {method === 'cash' && <DollarSign size={24} />}
                {method === 'card' && <CreditCard size={24} />}
                {method === 'credit' && <CreditCard size={24} />}
                <span className="capitalize">{method}</span>
              </button>
            ))}
          </div>

          {/* Payment Details */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-3">
            <div className="flex justify-between text-lg">
              <span>Total Amount:</span>
              <span className="font-bold text-green-600">${netAmount.toFixed(2)}</span>
            </div>

            {payment.paymentMethod === 'cash' && (
              <>
                <div className="flex items-center gap-3">
                  <input
                    ref={cashReceivedRef}
                    type="number"
                    placeholder="Cash Received"
                    value={payment.cashReceived}
                    onChange={(e) => setPayment({...payment, cashReceived: e.target.value})}
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-lg"
                    autoFocus
                  />
                </div>
                <div className="flex justify-between text-lg">
                  <span>Balance:</span>
                  <span className={`font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    ${balance.toFixed(2)}
                  </span>
                </div>
              </>
            )}

            {payment.paymentMethod === 'card' && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Card Number"
                  value={payment.cardNumber}
                  onChange={(e) => setPayment({...payment, cardNumber: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
                <input
                  type="text"
                  placeholder="Card Holder Name"
                  value={payment.cardHolderName}
                  onChange={(e) => setPayment({...payment, cardHolderName: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                />
              </div>
            )}

            {payment.paymentMethod === 'credit' && (
              <input
                type="text"
                placeholder="Reference / Invoice Number"
                value={payment.reference}
                onChange={(e) => setPayment({...payment, reference: e.target.value})}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handlePayment}
              className="flex-1 py-4 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-xl font-bold text-lg hover:opacity-90 flex items-center justify-center gap-2"
            >
              <CheckCircle size={20} />
              Complete Payment
            </button>
            <button
              onClick={() => setShowPaymentModal(false)}
              className="px-6 py-4 border border-gray-300 rounded-xl font-medium hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      {/* <Breadcrumb items={breadcrumbItems} /> */}

      {/* Company Info Bar */}
      {company && (
        <div className="bg-gradient-to-r from-indigo-50 to-indigo-100 border border-indigo-200 rounded-xl p-3 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {company.logo && (
              <img src={company.logo} alt={company.companyName} className="w-10 h-10 object-contain" />
            )}
            <div>
              <span className="font-semibold text-indigo-900">{company.companyName}</span>
              {vatRate > 0 && (
                <span className="ml-3 px-2 py-1 bg-indigo-200 text-indigo-800 rounded-full text-xs">
                  VAT Registered (18%)
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-indigo-700">
            <Keyboard size={16} />
            <span>Press F1 for shortcuts</span>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Modal */}
      {showKeyboardShortcuts && <KeyboardShortcutsModal />}

      {/* Payment Modal */}
      {showPaymentModal && <PaymentModal />}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column - Product Selection (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          {/* Quick Actions Bar */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2">
              <Barcode size={18} className="text-gray-600" />
              <input
                ref={barcodeInputRef}
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleBarcodeSubmit()}
                placeholder="Scan barcode (F2)"
                className="bg-transparent border-none focus:outline-none w-48"
              />
            </div>
            
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 flex-1">
              <Search size={18} className="text-gray-600" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products (F3)"
                className="bg-transparent border-none focus:outline-none w-full"
              />
            </div>

            <button
              onClick={() => setActiveTab('items')}
              className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'items' ? 'bg-green-600 text-white' : 'bg-gray-100'}`}
            >
              Items
            </button>
            <button
              onClick={() => setActiveTab('quick')}
              className={`px-4 py-2 rounded-lg font-medium ${activeTab === 'quick' ? 'bg-green-600 text-white' : 'bg-gray-100'}`}
            >
              Quick Products
            </button>
          </div>

          {/* Product Grid */}
          {activeTab === 'items' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-800 mb-3">Product Catalog</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 max-h-[500px] overflow-y-auto p-2">
                {filteredItems.slice(0, 20).map((product) => {
                  const price = getSellingPrice(product);
                  return (
                    <button
                      key={product._id}
                      onClick={() => addItemToCart(product)}
                      className="bg-white border border-gray-200 rounded-xl p-4 hover:border-green-500 hover:shadow-lg transition-all group relative"
                    >
                      {vatRate > 0 && (
                        <span className="absolute top-2 right-2 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs">
                          VAT
                        </span>
                      )}
                      <div className="w-16 h-16 bg-gradient-to-br from-green-100 to-green-50 rounded-xl flex items-center justify-center mx-auto mb-3">
                        <Package size={32} className="text-green-600" />
                      </div>
                      <p className="font-medium text-gray-800 text-sm mb-1 line-clamp-2">{product.description}</p>
                      <p className="text-xs text-gray-500 mb-2">{product.code}</p>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-green-600">${price.toFixed(2)}</span>
                        {product.mainQty > 0 ? (
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded-full">
                            {product.mainQty}
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full">
                            Out
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quick Products Tab */}
          {activeTab === 'quick' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <h3 className="font-semibold text-gray-800 mb-3">Quick Add Products</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {quickProducts.map((product) => (
                  <button
                    key={product._id}
                    onClick={() => addItemToCart(product)}
                    className="bg-gradient-to-br from-gray-50 to-gray-100 border border-gray-200 rounded-xl p-4 hover:border-green-500 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <PlusCircle size={20} className="text-green-600" />
                      <div className="text-left">
                        <p className="font-medium text-gray-800 text-sm">{product.description}</p>
                        <p className="text-xs text-gray-500">${getSellingPrice(product).toFixed(2)}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Cart Items */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <ShoppingCart size={18} />
                Cart ({items.length} items)
              </h3>
              {items.length > 0 && (
                <button
                  onClick={() => {
                    if (window.confirm("Clear all items?")) setItems([]);
                  }}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Clear All (F5)
                </button>
              )}
            </div>

            {/* Cart Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="py-2 px-3 text-left text-xs font-medium text-gray-700">Item</th>
                    <th className="py-2 px-3 text-left text-xs font-medium text-gray-700">Price</th>
                    <th className="py-2 px-3 text-left text-xs font-medium text-gray-700">Qty</th>
                    <th className="py-2 px-3 text-left text-xs font-medium text-gray-700">Total</th>
                    <th className="py-2 px-3 text-left text-xs font-medium text-gray-700"></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index} className="border-t border-gray-100">
                      <td className="py-2 px-3">
                        <p className="font-medium text-gray-800 text-sm">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.code}</p>
                      </td>
                      <td className="py-2 px-3 text-sm">${item.price.toFixed(2)}</td>
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateQuantity(index, item.qty - 1)}
                            className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="w-8 text-center text-sm">{item.qty}</span>
                          <button
                            onClick={() => updateQuantity(index, item.qty + 1)}
                            className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </td>
                      <td className="py-2 px-3 font-medium text-sm">${item.total.toFixed(2)}</td>
                      <td className="py-2 px-3">
                        <button
                          onClick={() => removeItem(index)}
                          className="p-1 hover:bg-red-50 text-red-600 rounded"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column - Summary (1 col) */}
        <div className="space-y-4">
          {/* Customer Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <User size={16} />
              Customer
            </h3>
            <div className="space-y-2">
              <input
                type="text"
                placeholder="Customer Name"
                value={customer.name}
                onChange={(e) => setCustomer({...customer, name: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg"
              />
              <div className="flex gap-2">
                <input
                  type="tel"
                  placeholder="Phone"
                  value={customer.phone}
                  onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Totals */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-800 mb-3">Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">${subtotal.toFixed(2)}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Percent size={14} className="text-gray-400" />
                  <select
                    value={payment.discountType}
                    onChange={(e) => setPayment({...payment, discountType: e.target.value})}
                    className="text-xs border border-gray-300 rounded px-1 py-1"
                  >
                    <option value="percentage">%</option>
                    <option value="amount">$</option>
                  </select>
                  <input
                    type="number"
                    value={payment.discountValue}
                    onChange={(e) => setPayment({...payment, discountValue: e.target.value})}
                    className="w-16 text-xs px-2 py-1 border border-gray-300 rounded"
                    placeholder="0"
                  />
                </div>
                <span className="text-sm text-red-600">-${discountAmount.toFixed(2)}</span>
              </div>

              {vatRate > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">VAT (18%):</span>
                  <span className="font-medium">+${taxAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="border-t border-gray-200 pt-2 mt-2">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total:</span>
                  <span className="text-green-600">${netAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowPaymentModal(true)}
              disabled={items.length === 0}
              className="w-full mt-4 py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-lg font-bold hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <CreditCard size={18} />
              Process Payment (F4)
            </button>
          </div>

          {/* Recent Sales */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
              <Clock size={16} />
              Recent Sales
            </h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {recentSales.map((sale) => (
                <div key={sale._id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                  <div>
                    <p className="font-medium text-gray-800">{sale.customerName}</p>
                    <p className="text-xs text-gray-500">{new Date(sale.date).toLocaleTimeString()}</p>
                  </div>
                  <span className="font-bold text-green-600">${parseFloat(sale.netAmount).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}