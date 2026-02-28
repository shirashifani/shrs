import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Home, ArrowLeft } from 'lucide-react';

export default function Breadcrumb({ items = [] }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Ensure items is always an array
  const breadcrumbItems = Array.isArray(items) && items.length > 0 
    ? items 
    : generateBreadcrumbs(location.pathname);

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1 text-gray-500 hover:text-gray-700 p-1.5 hover:bg-gray-100 rounded-lg transition-colors mr-2"
          title="Go back"
        >
          <ArrowLeft size={18} />
        </button>
        
        <nav className="flex items-center space-x-2 text-gray-600" aria-label="Breadcrumb">
          <Link 
            to="/dashboard" 
            className="flex items-center hover:text-blue-600 transition-colors"
          >
            <Home size={16} />
            <span className="sr-only">Home</span>
          </Link>
          
          {breadcrumbItems.map((item, index) => (
            <React.Fragment key={index}>
              <ChevronRight size={14} className="text-gray-400" />
              
              {item?.path && index < breadcrumbItems.length - 1 ? (
                <Link 
                  to={item.path}
                  className="hover:text-blue-600 transition-colors"
                >
                  {item?.label || 'Untitled'}
                </Link>
              ) : (
                <span className="text-gray-900 font-medium">
                  {item?.label || 'Untitled'}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>
    </div>
  );
}

// Helper function to generate breadcrumbs from path
function generateBreadcrumbs(path) {
  if (!path) return [{ label: 'Dashboard', path: '/dashboard' }];
  
  const paths = path.split('/').filter(p => p);
  const breadcrumbs = [];
  
  // Add home as first item
  breadcrumbs.push({ label: 'Dashboard', path: '/dashboard' });
  
  // Build cumulative path
  let currentPath = '';
  for (let i = 0; i < paths.length; i++) {
    currentPath += `/${paths[i]}`;
    
    // Format label (capitalize, replace hyphens with spaces)
    let label = paths[i]
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    // Handle special cases
    if (label === 'Master File') label = 'Master File';
    if (label === 'Bulk Discount') label = 'Bulk Discount';
    if (label === 'New Invoice') label = 'New Invoice';
    if (label === 'Cash Invoice') label = 'Cash Invoice';
    if (label === 'Credit Invoice') label = 'Credit Invoice';
    
    breadcrumbs.push({
      label,
      path: currentPath
    });
  }
  
  return breadcrumbs;
}