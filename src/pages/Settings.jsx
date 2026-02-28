import { useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Settings as SettingsIcon,
  User,
  Building,
  Bell,
  Shield,
  Globe,
  Mail,
  Printer,
  Database,
  Save,
  Upload,
  Download,
  RefreshCw
} from "lucide-react";

export default function Settings() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("general");

  return (
    <Layout>
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft size={20} />
          <span>Back</span>
        </button>
        
        <div className="flex items-center gap-3">
          <div className="p-3 bg-gradient-to-br from-gray-700 to-gray-800 rounded-xl">
            <SettingsIcon size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Settings</h1>
            <p className="text-gray-500">Configure your system preferences</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200 p-2">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("general")}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === "general"
                  ? "bg-gray-900 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Building size={18} className="inline mr-2" />
              General
            </button>
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === "profile"
                  ? "bg-gray-900 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <User size={18} className="inline mr-2" />
              Profile
            </button>
            <button
              onClick={() => setActiveTab("notifications")}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === "notifications"
                  ? "bg-gray-900 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Bell size={18} className="inline mr-2" />
              Notifications
            </button>
            <button
              onClick={() => setActiveTab("security")}
              className={`px-4 py-2 rounded-lg font-medium ${
                activeTab === "security"
                  ? "bg-gray-900 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Shield size={18} className="inline mr-2" />
              Security
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === "general" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-gray-800">General Settings</h2>
              <p className="text-gray-500">This page is under construction</p>
            </div>
          )}
          {activeTab === "profile" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-gray-800">Profile Settings</h2>
              <p className="text-gray-500">This page is under construction</p>
            </div>
          )}
          {activeTab === "notifications" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-gray-800">Notification Settings</h2>
              <p className="text-gray-500">This page is under construction</p>
            </div>
          )}
          {activeTab === "security" && (
            <div className="space-y-6">
              <h2 className="text-lg font-bold text-gray-800">Security Settings</h2>
              <p className="text-gray-500">This page is under construction</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}