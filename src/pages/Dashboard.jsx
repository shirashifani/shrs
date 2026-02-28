import Layout from "../components/Layout";
import Breadcrumb from "../components/Breadcrumb";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import {
  TrendingUp,
  Package,
  Users,
  DollarSign,
  ShoppingCart,
  BarChart3,
  Calendar,
  Clock,
  Activity,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  MoreVertical,
  Plus,
  AlertCircle,
  TrendingUp as TrendingUpIcon,
  CreditCard,
  Receipt,
  Landmark,
  Percent
} from "lucide-react";

export default function Dashboard() {
  const breadcrumbItem = [{label: "Dashboad"}];
  const navigate = useNavigate();
  const [time, setTime] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalSales: 0,
    totalItems: 0,
    totalCustomers: 0,
    todaySales: 0,
    todayReceipts: 0,
    todayPayments: 0,
    pendingApprovals: 0,
    lowStockItems: [],
    recentSales: [],
    recentActivities: [],
    performance: {
      salesTarget: 0,
      customerGrowth: 0,
      avgOrderValue: 0,
      monthlyTarget: 0
    }
  });

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Fetch all data in parallel
      const [itemsRes, customersRes, salesRes, transactionsRes] = await Promise.all([
        axios.get("http://localhost:5000/api/items").catch(err => ({ data: [] })),
        axios.get("http://localhost:5000/api/customers").catch(err => ({ data: [] })),
        axios.get("http://localhost:5000/api/sales").catch(err => ({ data: [] })),
        axios.get("http://localhost:5000/api/transactions").catch(err => ({ data: [] }))
      ]);

      const items = itemsRes.data || [];
      const customers = customersRes.data || [];
      const sales = salesRes.data || [];
      const transactions = transactionsRes.data || [];

      // Calculate today's date
      const today = new Date().toISOString().split('T')[0];
      
      // Calculate total sales (all time)
      const totalSales = sales.reduce((sum, sale) => sum + (parseFloat(sale.netAmount) || 0), 0);
      
      // Calculate today's sales
      const todaySales = sales
        .filter(sale => sale.date && sale.date.startsWith(today))
        .reduce((sum, sale) => sum + (parseFloat(sale.netAmount) || 0), 0);

      // Calculate today's receipts (incoming payments)
      const todayReceipts = transactions
        .filter(t => t.type === 'receipt' && t.date && t.date.startsWith(today))
        .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

      // Calculate today's payments (outgoing)
      const todayPayments = transactions
        .filter(t => t.type === 'payment' && t.date && t.date.startsWith(today))
        .reduce((sum, t) => sum + (parseFloat(t.amount) || 0), 0);

      // Calculate pending approvals (credit sales waiting approval)
      const pendingApprovals = sales.filter(s => 
        s.invoiceType === 'credit' && s.status === 'pending'
      ).length;

      // Calculate low stock items
      const lowStockItems = items.filter(item => {
        const totalQty = (parseFloat(item.mainQty) || 0) + (parseFloat(item.storeQty) || 0);
        const reorderLevel = parseFloat(item.reorderLevel) || 0;
        return totalQty > 0 && totalQty <= reorderLevel;
      }).slice(0, 5);

      // Get recent sales (last 5)
      const recentSales = [...sales]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5);

      // Create recent activities
      const recentActivities = [
        ...sales.slice(0, 3).map(sale => ({
          type: sale.invoiceType === 'cash' ? 'sale' : 'credit',
          description: `${sale.invoiceType === 'cash' ? 'Cash sale' : 'Credit invoice'} #${sale.invoiceNumber || sale._id?.slice(-6)}`,
          amount: `$${parseFloat(sale.netAmount || 0).toFixed(2)}`,
          time: getTimeAgo(new Date(sale.date)),
          status: sale.status,
          id: sale._id
        })),
        ...items.filter(item => item.createdAt).slice(0, 2).map(item => ({
          type: 'item',
          description: `New item added: ${item.description}`,
          item: item.code,
          time: getTimeAgo(new Date(item.createdAt)),
          id: item._id
        })),
        ...customers.filter(c => c.createdAt).slice(0, 2).map(customer => ({
          type: 'customer',
          description: `New customer registered: ${customer.customerName}`,
          customer: customer.customerCode,
          time: getTimeAgo(new Date(customer.createdAt)),
          id: customer._id
        }))
      ].sort((a, b) => {
        // Sort by time (most recent first)
        const timeA = a.time.includes('min') ? parseInt(a.time) : 
                     a.time.includes('hour') ? parseInt(a.time) * 60 : 999;
        const timeB = b.time.includes('min') ? parseInt(b.time) : 
                     b.time.includes('hour') ? parseInt(b.time) * 60 : 999;
        return timeA - timeB;
      }).slice(0, 5);

      // Calculate performance metrics
      const avgOrderValue = sales.length > 0 ? totalSales / sales.length : 0;
      const monthlyTarget = 50000; // You can set this from settings
      const salesTarget = monthlyTarget > 0 ? Math.min(100, (totalSales / monthlyTarget) * 100) : 0;
      
      // Calculate customer growth (this month vs last month)
      const thisMonth = new Date().getMonth();
      const thisMonthCustomers = customers.filter(c => {
        const createdDate = new Date(c.createdAt);
        return createdDate.getMonth() === thisMonth;
      }).length;
      
      const lastMonthCustomers = customers.filter(c => {
        const createdDate = new Date(c.createdAt);
        return createdDate.getMonth() === thisMonth - 1;
      }).length;
      
      const customerGrowth = lastMonthCustomers > 0 
        ? ((thisMonthCustomers - lastMonthCustomers) / lastMonthCustomers) * 100 
        : thisMonthCustomers > 0 ? 100 : 0;

      setDashboardData({
        totalSales,
        totalItems: items.length,
        totalCustomers: customers.length,
        todaySales,
        todayReceipts,
        todayPayments,
        pendingApprovals,
        lowStockItems,
        recentSales,
        recentActivities,
        performance: {
          salesTarget,
          customerGrowth,
          avgOrderValue,
          monthlyTarget
        }
      });

    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date) => {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getActivityIcon = (type) => {
    switch(type) {
      case 'sale': return <ShoppingCart size={16} className="text-green-600" />;
      case 'credit': return <CreditCard size={16} className="text-blue-600" />;
      case 'item': return <Package size={16} className="text-purple-600" />;
      case 'customer': return <Users size={16} className="text-orange-600" />;
      case 'receipt': return <Receipt size={16} className="text-green-600" />;
      case 'payment': return <DollarSign size={16} className="text-red-600" />;
      default: return <Activity size={16} className="text-gray-600" />;
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      {/* <Breadcrumb item={breadcrumbItem} /> */}
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-800">SHAMMAAS</h1>
            <p className="text-gray-500">Welcome back! Here's what's happening with your business today.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-4 py-2">
              <Calendar size={20} className="text-gray-500" />
              <span className="text-gray-700 font-medium">{formatDate(time)}</span>
            </div>
            <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg px-4 py-2">
              <Clock size={20} />
              <span className="font-aptos narrow text-2xl font-bold tracking-widest">{formatTime(time)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Sales Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
              <DollarSign size={24} className="text-green-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">Total Sales (All Time)</h3>
          <div className="text-2xl font-bold text-gray-800 mb-1">
            ${dashboardData.totalSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">From {dashboardData.recentSales.length} invoices</span>
          </div>
        </div>

        {/* Total Items Card */}
        <div 
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/items")}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl">
              <Package size={24} className="text-blue-600" />
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Eye size={18} className="text-gray-400" />
            </button>
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">Total Items</h3>
          <div className="text-2xl font-bold text-gray-800 mb-1">{dashboardData.totalItems}</div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {dashboardData.lowStockItems.length} low stock
            </span>
          </div>
        </div>

        {/* Total Customers Card */}
        <div 
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => navigate("/customers")}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl">
              <Users size={24} className="text-purple-600" />
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <Eye size={18} className="text-gray-400" />
            </button>
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">Total Customers</h3>
          <div className="text-2xl font-bold text-gray-800 mb-1">{dashboardData.totalCustomers}</div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {dashboardData.performance.customerGrowth > 0 ? '+' : ''}{dashboardData.performance.customerGrowth.toFixed(1)}% growth
            </span>
          </div>
        </div>

        {/* Pending Approvals Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl">
              <Clock size={24} className="text-yellow-600" />
            </div>
          </div>
          <h3 className="text-sm font-medium text-gray-500 mb-1">Pending Approvals</h3>
          <div className="text-2xl font-bold text-gray-800 mb-1">{dashboardData.pendingApprovals}</div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Credit invoices</span>
          </div>
        </div>
      </div>

      {/* Today's Summary Section - NO DUMMY DATA */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Today's Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Today's Sales */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-white rounded-lg">
                <ShoppingCart size={20} className="text-green-600" />
              </div>
              <span className="text-xs font-medium text-green-600 bg-white px-2 py-1 rounded-full">
                Today
              </span>
            </div>
            <h3 className="text-sm font-medium text-green-800 mb-1">Sales</h3>
            <p className="text-2xl font-bold text-green-700">
              ${dashboardData.todaySales.toFixed(2)}
            </p>
            <p className="text-xs text-green-600 mt-2">
              {dashboardData.recentSales.filter(s => {
                const today = new Date().toISOString().split('T')[0];
                return s.date && s.date.startsWith(today);
              }).length} transactions
            </p>
          </div>

          {/* Today's Receipts */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-white rounded-lg">
                <Receipt size={20} className="text-blue-600" />
              </div>
              <span className="text-xs font-medium text-blue-600 bg-white px-2 py-1 rounded-full">
                Incoming
              </span>
            </div>
            <h3 className="text-sm font-medium text-blue-800 mb-1">Receipts</h3>
            <p className="text-2xl font-bold text-blue-700">
              ${dashboardData.todayReceipts.toFixed(2)}
            </p>
            <p className="text-xs text-blue-600 mt-2">Cash & card payments</p>
          </div>

          {/* Today's Payments */}
          <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-white rounded-lg">
                <DollarSign size={20} className="text-red-600" />
              </div>
              <span className="text-xs font-medium text-red-600 bg-white px-2 py-1 rounded-full">
                Outgoing
              </span>
            </div>
            <h3 className="text-sm font-medium text-red-800 mb-1">Payments</h3>
            <p className="text-2xl font-bold text-red-700">
              ${dashboardData.todayPayments.toFixed(2)}
            </p>
            <p className="text-xs text-red-600 mt-2">Supplier payments & expenses</p>
          </div>

          {/* Net Cash Flow */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-white rounded-lg">
                <TrendingUp size={20} className="text-purple-600" />
              </div>
              <span className="text-xs font-medium text-purple-600 bg-white px-2 py-1 rounded-full">
                Net
              </span>
            </div>
            <h3 className="text-sm font-medium text-purple-800 mb-1">Net Cash Flow</h3>
            <p className={`text-2xl font-bold ${(dashboardData.todayReceipts - dashboardData.todayPayments) >= 0 ? 'text-green-700' : 'text-red-700'}`}>
              ${(dashboardData.todayReceipts - dashboardData.todayPayments).toFixed(2)}
            </p>
            <p className="text-xs text-purple-600 mt-2">Receipts - Payments</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">Quick Actions</h2>
              <RefreshCw 
                size={18} 
                className="text-gray-400 cursor-pointer hover:text-gray-600" 
                onClick={loadDashboardData}
              />
            </div>
            
            <div className="space-y-3">
              <button
                onClick={() => navigate("/sales/new-invoice")}
                className="w-full flex items-center justify-between bg-gradient-to-r from-green-600 to-emerald-200 text-white p-2 rounded-xl hover:opacity-90"
              >
                <div className="flex items-center gap-3">
                  <Plus size={18} />
                  <span className="font-medium">New Sale</span>
                </div>
                <ArrowUpRight size={18} />
              </button>
              
              {/* <button
                onClick={() => navigate("/receipts")}
                className="w-full flex items-center justify-between bg-gradient-to-r from-blue-600 to-blue-100 text-white p-4 rounded-xl hover:opacity-90"
              >
                <div className="flex items-center gap-3">
                  <Package size={18} />
                  <span className="font-medium">Receipts</span>
                </div>
                <ArrowUpRight size={18} />
              </button> */}
              
              {/* <button
                onClick={() => navigate("/customers")}
                className="w-full flex items-center justify-between bg-gradient-to-r from-purple-600 to-purple-100 text-white p-4 rounded-xl hover:opacity-90"
              >
                <div className="flex items-center gap-3">
                  <Users size={18} />
                  <span className="font-medium">Add Customer</span>
                </div>
                <ArrowUpRight size={18} />
              </button> */}
            </div>

            {/* Performance */}
            {/* <div className="mt-8 pt-6 border-t border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Performance</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Sales Target</span>
                    <span className="font-medium">{dashboardData.performance.salesTarget.toFixed(1)}%</span>
                  </div>
                  <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full" 
                      style={{ width: `${dashboardData.performance.salesTarget}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    ${dashboardData.totalSales.toFixed(2)} / ${dashboardData.performance.monthlyTarget}
                  </p>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Avg. Order Value</span>
                    <span className="font-medium">${dashboardData.performance.avgOrderValue.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div> */}

            {/* Low Stock Alert */}
            {dashboardData.lowStockItems.length > 0 && (
              <div className="mt-6 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-2 text-yellow-600 mb-3">
                  <AlertCircle size={18} />
                  <h4 className="font-medium">Low Stock Alert</h4>
                </div>
                <div className="space-y-2">
                  {dashboardData.lowStockItems.map((item, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="text-gray-700">{item.description}</span>
                      <span className="text-red-600 font-medium">
                        {(parseFloat(item.mainQty) || 0) + (parseFloat(item.storeQty) || 0)} left
                      </span>
                    </div>
                  ))}
                  <button 
                    onClick={() => navigate("/items")}
                    className="text-sm text-blue-600 hover:text-blue-700 mt-2"
                  >
                    View all items
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 h-full">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-800">Recent Activities</h2>
              <button 
                onClick={() => navigate("/sales")}
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                View All
              </button>
            </div>

            {dashboardData.recentActivities.length === 0 ? (
              <div className="text-center py-8">
                <Activity size={48} className="text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No recent activities</p>
              </div>
            ) : (
              <div className="space-y-4">
                {dashboardData.recentActivities.map((activity, index) => (
                  <div 
                    key={index}
                    className="flex items-center gap-4 p-4 hover:bg-gray-50 rounded-xl transition-colors duration-200 group cursor-pointer"
                    onClick={() => {
                      if (activity.type === 'item') navigate("/items");
                      if (activity.type === 'customer') navigate("/customers");
                      if (activity.type === 'sale' || activity.type === 'credit') navigate("/sales");
                    }}
                  >
                    <div className="p-3 bg-gray-100 rounded-lg group-hover:bg-white">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-800">{activity.description}</p>
                      <div className="flex items-center gap-4 mt-1">
                        {activity.amount && (
                          <span className="text-sm font-medium text-green-600">{activity.amount}</span>
                        )}
                        {activity.status && (
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            activity.status === 'completed' ? 'bg-green-100 text-green-800' :
                            activity.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {activity.status}
                          </span>
                        )}
                        <span className="text-sm text-gray-500">{activity.time}</span>
                      </div>
                    </div>
                    <ArrowUpRight size={16} className="text-gray-400 group-hover:text-gray-600" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Sales Table */}
      {dashboardData.recentSales.length > 0 && (
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Recent Sales</h2>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Invoice #</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Customer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Amount</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Type</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardData.recentSales.map((sale, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 font-medium text-gray-800">
                        {sale.invoiceNumber || `INV-${sale._id?.slice(-6)}`}
                      </td>
                      <td className="py-3 px-4 text-gray-700">{sale.customerName || 'Walk-in Customer'}</td>
                      <td className="py-3 px-4 text-gray-700">
                        {sale.date ? new Date(sale.date).toLocaleDateString() : 'N/A'}
                      </td>
                      <td className="py-3 px-4 font-medium text-green-600">
                        ${parseFloat(sale.netAmount || 0).toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          sale.invoiceType === 'cash' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {sale.invoiceType || 'Cash'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}