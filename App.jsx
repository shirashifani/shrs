// src/App.jsx
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import MasterFile from './pages/MasterFile';
import CompanyMaster from './pages/CompanyMaster';
import SalesMan from './pages/SalesMan';
import Transaction from './pages/Transaction';
import Items from './pages/Items';
import Customers from './pages/Customers';
import BulkDiscount from './pages/BulkDiscount';
import Banks from './pages/Banks';
import Locations from './pages/Locations';
import Sales from './pages/Sales';
import NewInvoice from './pages/Sales';
import CashInvoice from './pages/CashInvoice';
import POSInvoice from './pages/POSInvoice';
import CreditSale from './pages/CreditSale';
import ReturnGoods from './pages/ReturnGoods';
import Suppliers from './pages/Suppliers';
import PurchaseEntry from './pages/PurchaseEntry';
import Purchases from './pages/Purchases';
import SalesDashboard from './pages/SalesDashboard';
import TransactionDashboard from './pages/TransactionDashboard';
import ReceiptEntry from './pages/CustomerReceiptEntry';
import MasterFileDashboard from './pages/MasterFileDashboard';
import ReturnGoodsReport from './pages/Reports/sales/ReturnGoodsReport';
import Reports from './pages/Reports/Reports';
import SalesReport from './pages/Reports/SalesReport';
import TotalSalesReport from './pages/Reports/sales/TotalSalesReport';
import LocationTransferReport from './pages/Reports/LocationTransferReport';
import ItemBreakdownReport from './pages/Reports/Items/ItemBreakdownReport';
import Settings from './pages/Settings';
import Help from './pages/Help';
import Receipt from './pages/Receipt';
import Payment from './pages/Payment';
import Journal from './pages/Journal';
import CreateUser from './pages/CreateUser';
import CustomerReceipt from './pages/CustomerReceipt';
import Login from './pages/Login';
import Unauthorized from './pages/Unauthorized';
import Users from './pages/Users';
import UserPrivileges from './pages/UserPrivileges';
import UserLogReport from './pages/UserLogReport';
import ReceiptTransaction from "./pages/Reports/general/ReceiptTransaction";
import DayBookReport from "./pages/Reports/general/DayBookReport";
import { CompanyProvider } from './context/CompanyContext';

// Inventory Module Imports
import InventoryDashboard from './pages/inventory/InventoryDashboard';
import LocationTransfer from './pages/inventory/LocationTransfer';
import DeliveryOutward from './pages/inventory/DeliveryOutward';
import StockReport from './pages/inventory/StockReport';

// Main App Content with Routes
function AppContent() {
  const { isAuthenticated, loading, user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('sidebarOpen');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Save sidebar state to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('sidebarOpen', JSON.stringify(sidebarOpen));
  }, [sidebarOpen]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // If not authenticated, show login page only
  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar 
        open={sidebarOpen} 
        toggleSidebar={toggleSidebar} 
      />
      <div 
        className={`flex-1 transition-all duration-300 overflow-auto ${
          sidebarOpen ? 'ml-64' : 'ml-20'
        }`}
      >
        <div className="p-6">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            
            {/* Dashboard - requires viewDashboard permission */}
            <Route path="/" element={
              <ProtectedRoute permission="viewDashboard">
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute permission="viewDashboard">
                <Dashboard />
              </ProtectedRoute>
            } />
            
            {/* Master File Routes */}
            <Route path="/master-file" element={
              <ProtectedRoute permission="viewCompany">
                <MasterFileDashboard />
              </ProtectedRoute>
            } />
            <Route path="/Company" element={
              <ProtectedRoute permission="viewCompany">
                <CompanyMaster />
              </ProtectedRoute>
            } />
            <Route path="/salesmen" element={
              <ProtectedRoute permission="viewUsers">
                <SalesMan />
              </ProtectedRoute>
            } />
            <Route path="/locations" element={
              <ProtectedRoute permission="viewCompany">
                <Locations />
              </ProtectedRoute>
            } />
            <Route path="/banks" element={
              <ProtectedRoute permission="viewTransactions">
                <Banks />
              </ProtectedRoute>
            } />
            
            {/* Transaction Routes */}
            <Route path="/transaction" element={
              <ProtectedRoute permission="viewTransactions">
                <TransactionDashboard />
              </ProtectedRoute>
            } />
            <Route path="/transaction/receipt" element={
              <ProtectedRoute permission="createReceipts">
                <ReceiptEntry />
              </ProtectedRoute>
            } />
            <Route path="/transaction/payment" element={
              <ProtectedRoute permission="createPayments">
                <Payment />
              </ProtectedRoute>
            } />
            <Route path="/transaction/journal" element={
              <ProtectedRoute permission="viewTransactions">
                <Journal />
              </ProtectedRoute>
            } />
            <Route path="/transaction/customer-receipt" element={
              <ProtectedRoute permission="createReceipts">
                <CustomerReceiptEntry />
              </ProtectedRoute>
            } />
            
            {/* Item Routes */}
            <Route path="/items" element={
              <ProtectedRoute permission="viewItems">
                <Items />
              </ProtectedRoute>
            } />
            
            {/* Customer Routes */}
            <Route path="/customers" element={
              <ProtectedRoute permission="viewCustomers">
                <Customers />
              </ProtectedRoute>
            } />
            
            {/* Bulk Discount Routes */}
            <Route path="/bulk-discount" element={
              <ProtectedRoute permission="viewBulkDiscounts">
                <BulkDiscount />
              </ProtectedRoute>
            } />

            <Route path='/sales-dahboard' element={
              <ProtectedRoute permission="viewDashboard">
                <SalesDashboard />
              </ProtectedRoute>
            } />
            
            {/* Sales Routes */}
            <Route path="/sales" element={
              <ProtectedRoute permission="viewSales">
                <SalesDashboard />
              </ProtectedRoute>
            } />
            {/* <Route path="/sales/cash-invoice" element={
              <ProtectedRoute permission="createSales">
                <NewInvoice />
              </ProtectedRoute>
            } /> */}
            <Route path="/sales/cash-invoice" element={
              <ProtectedRoute permission="createSales">
                <CashInvoice />
              </ProtectedRoute>
            } />
            <Route path="/sales/pos" element={
              <ProtectedRoute permission="createSales">
                <POSInvoice />
              </ProtectedRoute>
            } />
            <Route path="/sales/credit-invoice" element={
              <ProtectedRoute permission="createSales">
                <CreditSale />
              </ProtectedRoute>
            } />
            <Route path="/sales/return-goods" element={
              <ProtectedRoute permission="createSales">
                <ReturnGoods />
              </ProtectedRoute>
            } />

            {/* Purchase & Supplier Routes */}
            <Route path="/suppliers" element={
              <ProtectedRoute permission="viewCompany">
                <Suppliers />
              </ProtectedRoute>
            } /> 
            <Route path="/purchases" element={
              <ProtectedRoute permission="viewSales">
                <Purchases />
              </ProtectedRoute>
            } />
            <Route path="/purchases/new" element={
              <ProtectedRoute permission="createSales">
                <PurchaseEntry />
              </ProtectedRoute>
            } />
            <Route path="/purchases/:id" element={
              <ProtectedRoute permission="viewSales">
                <PurchaseDetail />
              </ProtectedRoute>
            } />

            {/* Inventory Module Routes */}
            <Route path="/inventory" element={
              <ProtectedRoute permission="viewItems">
                <InventoryDashboard />
              </ProtectedRoute>
            } />
            <Route path="/inventory/location-transfer" element={
              <ProtectedRoute permission="manageStock">
                <LocationTransfer />
              </ProtectedRoute>
            } />
            <Route path="/inventory/delivery-outward" element={
              <ProtectedRoute permission="manageStock">
                <DeliveryOutward />
              </ProtectedRoute>
            } />
            <Route path="/inventory/stock-report" element={
              <ProtectedRoute permission="viewItems">
                <StockReport />
              </ProtectedRoute>
            } />

            {/* Reports Routes */}
            <Route path="/reports" element={
              <ProtectedRoute permission="viewReports">
                <Reports />
              </ProtectedRoute>
            } />
            <Route path="/reports/sales" element={
              <ProtectedRoute permission="viewReports">
                <SalesReport />
              </ProtectedRoute>
            } />
            <Route path="/reports/sales/totalsalesreport" element={
              <ProtectedRoute permission="viewReports">
                <TotalSalesReport />
              </ProtectedRoute>
            } />
            <Route path="/reports/sales/returngoodsreport" element={
              <ProtectedRoute permission="viewReports">
                <ReturnGoodsReport />
              </ProtectedRoute>
            } />
            <Route path="/reports/general/day-book" element={
              <ProtectedRoute permission="viewReports">
                <DayBookReport />
              </ProtectedRoute>
            } />
            <Route path="/reports/general/receipts" element={
              <ProtectedRoute permission="viewReports">
                <ReceiptTransaction />
              </ProtectedRoute>
            } />
            <Route path="/reports/inventory/location-transfer" element={
              <ProtectedRoute permission="viewReports">
                <LocationTransferReport />
              </ProtectedRoute>
            } />

            <Route path="/reports/items/breakdown" element={
              <ProtectedRoute permission="viewReports">
                <ItemBreakdownReport />
              </ProtectedRoute>
            } />


            
            {/* User Management Routes (Admin Only) */}
            <Route path="/users" element={
              <ProtectedRoute permission="viewUsers">
                <Users />
              </ProtectedRoute>
            } />
            <Route path="/users/create" element={
              <ProtectedRoute permission="createUsers">
                <CreateUser />
              </ProtectedRoute>
            } />
            <Route path="/users/privileges" element={
              <ProtectedRoute adminOnly>
                <UserPrivileges />
              </ProtectedRoute>
            } />

            <Route path="/reports/users-log" element={
              <ProtectedRoute permission="viewReports">
                <UserLogReport />
              </ProtectedRoute>
            } />


            
            {/* Settings & Help Routes */}
            <Route path="/settings" element={
              <ProtectedRoute permission="viewSettings">
                <Settings />
              </ProtectedRoute>
            } />
            <Route path="/help" element={<Help />} />
            
            {/* Catch all - redirect to dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

// Import PurchaseDetail component
import PurchaseDetail from './pages/PurchaseDetail';
import CustomerReceiptEntry from './pages/CustomerReceiptEntry';

// Main App Component
function App() {
  return (
    <AuthProvider>
      <CompanyProvider>
        <Router>
          <AppContent />
        </Router>
      </CompanyProvider>
    </AuthProvider>
  );
}

export default App;