import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Package,
  Users,
  ShoppingCart,
  BarChart3,
  Settings,
  LogOut,
  FileText,
  CreditCard,
  Bell,
  HelpCircle,
  Menu,
  ChevronLeft,
  ChevronRight,
  Percent,
  Landmark,
  MapPin,
  Receipt,
  DollarSign,
  BookOpen,
  UserCheck,
  Database,
  ArrowRight
} from "lucide-react";
import { useState, useEffect } from "react";

export default function Sidebar({ open, toggleSidebar }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(!open);

  // Sync with parent state
  useEffect(() => {
    setCollapsed(!open);
  }, [open]);

  const handleToggle = () => {
    setCollapsed(!collapsed);
    if (toggleSidebar) {
      toggleSidebar();
    }
  };

  // Main navigation items
  const menuItems = [
    { icon: <Home size={22} />, label: "Dashboard", path: "/dashboard" },
    { 
      icon: <Database size={22} />, 
      label: "Master File", 
      path: "/master-file",
    },

    // Add this to your menuItems array
    { icon: <ShoppingCart size={22} />, label: "POS", path: "/sales/pos" },
    { 
      icon: <Receipt size={22} />, 
      label: "Transaction", 
      path: "/transaction",
    },
    { icon: <ShoppingCart size={22} />, label: "Sales", path: "/sales" },
    { icon: <BarChart3 size={22} />, label: "Reports", path: "/reports" },
  ];

  const bottomItems = [
    { icon: <Settings size={22} />, label: "Settings", path: "/settings" },
    { icon: <HelpCircle size={22} />, label: "Help & Support", path: "/help" },
    { icon: <LogOut size={22} />, label: "Logout", path: "/logout" },
  ];

  const isActive = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  return (
    <div
      className={`${
        collapsed ? "w-20" : "w-64"
      } bg-white shadow-xl border-r border-gray-100 min-h-screen flex flex-col transition-all duration-300 fixed left-0 top-0 z-50`}
    >
      {/* Logo/Header with Toggle Button */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
                <ShoppingCart size={24} className="text-white" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                SHAMMAAS
              </h1>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center mx-auto shadow-md">
              <ShoppingCart size={24} className="text-white" />
            </div>
          )}
          
          {/* Toggle Button - Always visible */}
          <button
            onClick={handleToggle}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight size={20} className="text-gray-600" />
            ) : (
              <ChevronLeft size={20} className="text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* User Profile - Hidden when collapsed */}
      {!collapsed && (
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-lg">
                AD
              </div>
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">Admin User</h3>
              <p className="text-sm text-gray-500">Administrator</p>
            </div>
            <button className="p-2 hover:bg-white rounded-lg">
              <Bell size={18} className="text-gray-600" />
            </button>
          </div>
        </div>
      )}

      {/* Compact User Indicator - Shown when collapsed */}
      {collapsed && (
        <div className="p-4 border-b border-gray-100 flex justify-center">
          <div className="relative">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
              AD
            </div>
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white"></div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-1">
          {menuItems.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              className={`flex items-center ${collapsed ? "justify-center" : "justify-between"} px-4 py-3 rounded-xl transition-all duration-200 group ${
                isActive(item.path)
                  ? "bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
              title={collapsed ? item.label : ""}
            >
              <div className="flex items-center space-x-3">
                <div className={`${isActive(item.path) ? "text-blue-500" : "text-gray-400 group-hover:text-blue-400"}`}>
                  {item.icon}
                </div>
                {!collapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </div>
              {!collapsed && (
                <ArrowRight 
                  size={16} 
                  className={`${isActive(item.path) ? "text-blue-500" : "text-gray-400"} opacity-0 group-hover:opacity-100 transition-opacity`}
                />
              )}
              {!collapsed && isActive(item.path) && (
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
              )}
            </Link>
          ))}
        </div>
      </nav>

      {/* Bottom Navigation */}
      <div className="p-4 border-t border-gray-100">
        <div className="space-y-1">
          {bottomItems.map((item, index) => (
            <Link
              key={index}
              to={item.path}
              className={`flex items-center ${collapsed ? "justify-center" : "space-x-3"} px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive(item.path)
                  ? "bg-gray-50 text-gray-800"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`}
              title={collapsed ? item.label : ""}
            >
              <div className={`${isActive(item.path) ? "text-gray-700" : "text-gray-500"}`}>
                {item.icon}
              </div>
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </div>

        {/* Version Info - Hidden when collapsed */}
        {!collapsed && (
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between px-2">
              <span className="text-xs text-gray-400">v2.1.4</span>
              <span className="text-xs text-gray-400">© 2024</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}