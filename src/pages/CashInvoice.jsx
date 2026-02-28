import { useState, useEffect } from "react";
import axios from "axios";
import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate } from "react-router-dom";
import {
  DollarSign,
  Search,
  Package,
  Plus,
  Trash2,
  ShoppingCart,
  Calculator,
  User,
  Phone,
  MapPin,
  FileText,
  CheckCircle,
  X,
  Hash,
  Tag,
  Warehouse,
  Percent,
  Printer,
  Save
} from "lucide-react";

export default function CashSale() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [itemMaster, setItemMaster] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [item, setItem] = useState({
    _id: "",
    code: "",
    name: "",
    price: "",
    qty: 1,
  });

  const [customer, setCustomer] = useState({
    name: "Cash Customer",
    phone: "",
    address: ""
  });

  const [payment, setPayment] = useState({
    discountType: "percentage",
    discountValue: 0,
    taxRate: 0,
    cashReceived: 0
  });

  const breadcrumbItems = [
    { label: "Sales", path: "/sales" },
    { label: "New Invoice", path: "/sales/new-invoice" },
    { label: "Cash Sale" }
  ];

  // Load items from master file
  useEffect(() => {
    loadItems();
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

  // Filter items based on search
  const filteredItems = itemMaster.filter(i =>
    i.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    i.barcode?.includes(searchQuery)
  );

  const addItem = () => {
    if (!item._id || !item.price) return;
    
    const existingItem = items.find(i => i._id === item._id);
    if (existingItem) {
      // Update quantity if item already exists
      const updatedItems = items.map(i => 
        i._id === item._id 
          ? { ...i, qty: i.qty + item.qty, total: (i.qty + item.qty) * i.price }
          : i
      );
      setItems(updatedItems);
    } else {
      // Add new item
      setItems([...items, { 
        ...item, 
        total: item.price * item.qty 
      }]);
    }
    
    // Reset item input
    setItem({ _id: "", code: "", name: "", price: "", qty: 1 });
    setSearchQuery("");
  };

  const selectItem = (selectedItem) => {
    setItem({
      _id: selectedItem._id,
      code: selectedItem.code,
      name: selectedItem.description,
      price: selectedItem.sellingPrice || selectedItem.price || 0,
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

const saveSale = async () => {
  if (items.length === 0) {
    alert("Please add items to the sale");
    return;
  }

  if (parseFloat(payment.cashReceived) < netAmount) {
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
      invoiceType: "cash",
      customerName: customer.name || "Cash Customer",
      customerPhone: customer.phone || "",
      customerAddress: customer.address || "",
      items: formattedItems,
      subtotal: parseFloat(subtotal).toFixed(2),
      discount: parseFloat(payment.discountValue) || 0,
      discountAmount: parseFloat(discountAmount).toFixed(2),
      taxRate: parseFloat(payment.taxRate) || 0,
      taxAmount: parseFloat(taxAmount).toFixed(2),
      netAmount: parseFloat(netAmount).toFixed(2),
      paymentMethod: "cash",
      cashReceived: parseFloat(payment.cashReceived) || 0,
      balance: parseFloat(balance).toFixed(2),
      status: "completed",
      date: new Date().toISOString()
    };

    console.log("Sending sale data:", JSON.stringify(saleData, null, 2));

    const response = await axios.post("http://localhost:5000/api/sales", saleData);
    
    console.log("Sale saved successfully:", response.data);
    
    // Update stock quantities
    for (const item of items) {
      try {
        await axios.put(`http://localhost:5000/api/items/${item._id}`, {
          mainQty: Math.max(0, (parseFloat(item.stock) || 0) - item.qty)
        });
      } catch (stockError) {
        console.error("Error updating stock for item:", item.code, stockError);
      }
    }

    alert("Cash sale saved successfully!");
    resetForm();
    navigate("/sales");
  } catch (error) {
    console.error("Error saving cash sale:", error);
    if (error.response) {
      console.error("Error status:", error.response.status);
      console.error("Error data:", error.response.data);
      alert(`Server error: ${error.response.data.message || error.response.statusText}`);
    } else if (error.request) {
      console.error("No response received from server");
      alert("No response from server. Please check if backend is running.");
    } else {
      console.error("Error message:", error.message);
      alert("Error saving cash sale. Please try again.");
    }
  }
};

  const resetForm = () => {
    setItems([]);
    setCustomer({
      name: "Cash Customer",
      phone: "",
      address: ""
    });
    setPayment({
      discountType: "percentage",
      discountValue: 0,
      taxRate: 0,
      cashReceived: 0
    });
  };

  return (
    <Layout>
      {/* <Breadcrumb items={breadcrumbItems} /> */}

      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <DollarSign size={24} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Cash Sale</h1>
              <p className="text-gray-500">Create instant cash sale invoice</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Customer & Items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <User size={20} className="text-gray-600" />
                Customer Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={customer.name}
                    onChange={(e) => setCustomer({...customer, name: e.target.value})}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg"
                    placeholder="Cash Customer"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                    <input
                      type="tel"
                      value={customer.phone}
                      onChange={(e) => setCustomer({...customer, phone: e.target.value})}
                      className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg"
                      placeholder="Phone (optional)"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Date
                  </label>
                  <input
                    type="date"
                    value={new Date().toISOString().split('T')[0]}
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg"
                    readOnly
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Address
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-gray-400" size={16} />
                  <textarea
                    value={customer.address}
                    onChange={(e) => setCustomer({...customer, address: e.target.value})}
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg"
                    placeholder="Address (optional)"
                    rows="2"
                  />
                </div>
              </div>
            </div>

            {/* Item Entry */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Package size={20} className="text-gray-600" />
                Add Items
              </h2>
              
              <div className="grid grid-cols-12 gap-3 mb-4">
                <div className="col-span-5 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    placeholder="Search items from master..."
                    className="w-full pl-10 pr-3 py-2.5 border border-gray-300 rounded-lg"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  
                  {/* Search Results Dropdown */}
                  {searchQuery && filteredItems.length > 0 && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredItems.slice(0, 5).map((i) => (
                        <div
                          key={i._id}
                          className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0"
                          onClick={() => selectItem(i)}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-gray-800">{i.description}</p>
                              <p className="text-xs text-gray-500">Code: {i.code}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-green-600">
                                ${(i.sellingPrice || i.price || 0).toFixed(2)}
                              </p>
                              <p className="text-xs text-gray-500">Stock: {i.mainQty || 0}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="col-span-2">
                  <input
                    placeholder="Price"
                    type="number"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg"
                    value={item.price}
                    onChange={(e) => setItem({ ...item, price: Number(e.target.value) })}
                    readOnly={!!item._id}
                  />
                </div>
                
                <div className="col-span-2">
                  <input
                    placeholder="Qty"
                    type="number"
                    min="1"
                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg"
                    value={item.qty}
                    onChange={(e) => setItem({ ...item, qty: Number(e.target.value) })}
                  />
                </div>
                
                <div className="col-span-2">
                  <div className="flex items-center h-full">
                    <span className="font-bold text-gray-800">
                      ${(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                </div>
                
                <div className="col-span-1">
                  <button
                    onClick={addItem}
                    disabled={!item._id}
                    className="w-full h-full bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>

              {/* Items Table */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Item</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Code</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Qty</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Price</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">Total</th>
                      <th className="py-3 px-4 text-left text-sm font-medium text-gray-700"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-8">
                          <ShoppingCart size={32} className="text-gray-300 mx-auto mb-2" />
                          <p className="text-gray-500">No items added</p>
                        </td>
                      </tr>
                    ) : (
                      items.map((i, index) => (
                        <tr key={index} className="border-t border-gray-100">
                          <td className="py-3 px-4">
                            <p className="font-medium text-gray-800">{i.name}</p>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-sm text-gray-500">{i.code}</span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateQuantity(index, i.qty - 1)}
                                className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50"
                              >
                                -
                              </button>
                              <span className="w-10 text-center">{i.qty}</span>
                              <button
                                onClick={() => updateQuantity(index, i.qty + 1)}
                                className="w-6 h-6 flex items-center justify-center border border-gray-300 rounded hover:bg-gray-50"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-gray-700">${i.price.toFixed(2)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-gray-800">${i.total.toFixed(2)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <button
                              onClick={() => removeItem(index)}
                              className="p-1 hover:bg-red-50 text-red-600 rounded"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="space-y-6">
            {/* Invoice Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6">
              <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Calculator size={20} className="text-gray-600" />
                Sale Summary
              </h2>
              
              {/* Totals */}
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-bold text-lg">${subtotal.toFixed(2)}</span>
                </div>
                
                {/* Discount */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Percent size={16} className="text-gray-400" />
                    <span className="text-gray-600">Discount</span>
                    <select
                      value={payment.discountType}
                      onChange={(e) => setPayment({...payment, discountType: e.target.value})}
                      className="text-sm border border-gray-300 rounded px-2 py-1"
                    >
                      <option value="percentage">%</option>
                      <option value="amount">$</option>
                    </select>
                    <input
                      type="number"
                      value={payment.discountValue}
                      onChange={(e) => setPayment({...payment, discountValue: e.target.value})}
                      className="w-20 text-sm px-2 py-1 border border-gray-300 rounded"
                      placeholder="0"
                    />
                  </div>
                  <span className="font-medium text-red-600">-${discountAmount.toFixed(2)}</span>
                </div>
                
                {/* Tax */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Percent size={16} className="text-gray-400" />
                    <span className="text-gray-600">Tax Rate</span>
                    <input
                      type="number"
                      value={payment.taxRate}
                      onChange={(e) => setPayment({...payment, taxRate: e.target.value})}
                      className="w-20 text-sm px-2 py-1 border border-gray-300 rounded"
                      placeholder="0%"
                    />
                  </div>
                  <span className="font-medium">+${taxAmount.toFixed(2)}</span>
                </div>
                
                {/* Net Amount */}
                <div className="border-t border-gray-300 pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-gray-800 text-lg">Net Amount</span>
                    <span className="text-2xl font-bold text-green-600">${netAmount.toFixed(2)}</span>
                  </div>
                </div>
                
                {/* Cash Received */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <DollarSign size={16} className="text-gray-400" />
                      <span className="text-gray-600">Cash Received</span>
                    </div>
                    <input
                      type="number"
                      step="0.01"
                      value={payment.cashReceived}
                      onChange={(e) => setPayment({...payment, cashReceived: e.target.value})}
                      className="w-32 text-sm px-2 py-1 border border-gray-300 rounded text-right"
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Balance</span>
                    <span className={`text-lg font-bold ${
                      balance >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      ${balance.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={saveSale}
                  disabled={items.length === 0}
                  className="w-full py-3 bg-gradient-to-r from-green-600 to-emerald-700 text-white rounded-lg font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Save size={20} />
                  SAVE CASH SALE
                </button>
                
                <button
                  onClick={resetForm}
                  className="w-full py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Customer Preview */}
            <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <h3 className="font-semibold text-gray-800 mb-3">Customer Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Name:</span>
                  <span className="font-medium">{customer.name}</span>
                </div>
                {customer.phone && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">Phone:</span>
                    <span className="font-medium">{customer.phone}</span>
                  </div>
                )}
                <div className="text-xs text-gray-400 mt-2">
                  {items.length} item(s) in cart
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}