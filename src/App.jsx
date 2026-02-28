import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import MasterFile from './pages/MasterFile';
import CompanyMaster from './pages/CompanyMaster';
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
import CreditInvoice from './pages/CreditInvoice';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Help from './pages/Help';
import Receipt from './pages/Receipt';
import Payment from './pages/Payment';
import Journal from './pages/Journal';
import CustomerReceipt from './pages/CustomerReceipt';
import { CompanyProvider } from './context/CompanyContext';

function App() {
  // Load sidebar state from localStorage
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

  return (
    <CompanyProvider>
      <Router>
        <div className="flex h-screen overflow-hidden bg-gray-50">
          <Sidebar 
            open={sidebarOpen} 
            toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
          />
          <div 
            className={`flex-1 transition-all duration-300 overflow-auto ${
              sidebarOpen ? 'ml-64' : 'ml-20'
            }`}
          >
            <div className="p-6">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/master-file" element={<MasterFile />} />
                <Route path="/transaction" element={<Transaction />} />
                <Route path="/items" element={<Items />} />
                <Route path="/customers" element={<Customers />} />
                <Route path='/Company' element={<CompanyMaster />} />
                <Route path="/bulk-discount" element={<BulkDiscount />} />
                <Route path="/banks" element={<Banks />} />
                <Route path="/locations" element={<Locations />} />
                <Route path="/sales" element={<Sales />} />
                <Route path='/sales/new-invoice' element={<NewInvoice />} />
                <Route path='/sales/cash-invoice' element={<CashInvoice />} />
                <Route path='/sales/pos' element={<POSInvoice />} />
                <Route path='/sales/credit-invoice' element={<CreditInvoice />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/help" element={<Help />} />
                <Route path="/transaction/receipt" element={<Receipt />} />
                <Route path="/transaction/payment" element={<Payment />} />
                <Route path="/transaction/journal" element={<Journal />} />
                <Route path="/transaction/customer-receipt" element={<CustomerReceipt />} />
              </Routes>
            </div>
          </div>
        </div>
      </Router>
      </CompanyProvider>
    );
  }

export default App;