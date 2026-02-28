import { useLocation } from 'react-router-dom';
import Breadcrumb from './Breadcrumb';

export default function Layout({ children }) {
  const location = useLocation();
  
  // Define breadcrumb items for specific pages
  const getBreadcrumbItems = () => {
    const path = location.pathname;
    
    // Dashboard
    if (path === '/dashboard' || path === '/') {
      return [{ label: 'Dashboard' }];
    }
    
    // Master File routes
    if (path === '/master-file') {
      return [{ label: 'Master File' }];
    }
    if (path === '/items') {
      return [
        { label: 'Master File', path: '/master-file' },
        { label: 'Item Master' }
      ];
    }
    if (path === '/customers') {
      return [
        { label: 'Master File', path: '/master-file' },
        { label: 'Customer Master' }
      ];
    }
    if (path === '/bulk-discount') {
      return [
        { label: 'Master File', path: '/master-file' },
        { label: 'Bulk Discount Master' }
      ];
    }
    if (path === '/banks') {
      return [
        { label: 'Master File', path: '/master-file' },
        { label: 'Bank Master' }
      ];
    }
    if (path === '/locations') {
      return [
        { label: 'Master File', path: '/master-file' },
        { label: 'Location Master' }
      ];
    }
    
    // Sales/Invoice routes
    if (path === '/sales') {
      return [{ label: 'Sales' }];
    }
    if (path === '/sales/new-invoice') {
      return [
        { label: 'Sales', path: '/sales' },
        { label: 'New Invoice' }
      ];
    }
    if (path === '/sales/cash-invoice') {
      return [
        { label: 'Sales', path: '/sales' },
        { label: 'New Invoice', path: '/sales/new-invoice' },
        { label: 'Cash Invoice' }
      ];
    }
    if (path === '/sales/credit-invoice') {
      return [
        { label: 'Sales', path: '/sales' },
        { label: 'New Invoice', path: '/sales/new-invoice' },
        { label: 'Credit Invoice' }
      ];
    }
    
    // Transaction routes
    if (path === '/transaction') {
      return [{ label: 'Transaction' }];
    }
    if (path === '/transaction/receipt') {
      return [
        { label: 'Transaction', path: '/transaction' },
        { label: 'Receipt' }
      ];
    }
    if (path === '/transaction/payment') {
      return [
        { label: 'Transaction', path: '/transaction' },
        { label: 'Payment' }
      ];
    }
    if (path === '/transaction/journal') {
      return [
        { label: 'Transaction', path: '/transaction' },
        { label: 'Journal' }
      ];
    }
    if (path === '/transaction/customer-receipt') {
      return [
        { label: 'Transaction', path: '/transaction' },
        { label: 'Customer Receipt' }
      ];
    }
    
    // Reports
    if (path === '/reports') {
      return [{ label: 'Reports' }];
    }
    
    // Settings
    if (path === '/settings') {
      return [{ label: 'Settings' }];
    }
    
    // Help
    if (path === '/help') {
      return [{ label: 'Help & Support' }];
    }
    
    // Default: return empty array to trigger auto-generation
    return [];
  };

  const breadcrumbItems = getBreadcrumbItems();

  return (
    <div className="p-6">
      <Breadcrumb items={breadcrumbItems} />
      {children}
    </div>
  );
}