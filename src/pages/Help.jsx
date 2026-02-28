import { useState } from "react";
import Layout from "../components/Layout";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  HelpCircle,
  BookOpen,
  FileText,
  Video,
  MessageCircle,
  Mail,
  Phone,
  Search,
  ExternalLink,
  ChevronRight,
  Download,
  AlertCircle,
  CheckCircle,
  Settings,
  Users,
  Package,
  ShoppingCart,
  CreditCard,
  BarChart3,
  Database,
  Receipt
} from "lucide-react";

export default function Help() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("guides");

  const helpCategories = [
    {
      title: "Getting Started",
      icon: <BookOpen size={24} />,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      iconColor: "text-blue-600",
      articles: [
        "How to create your first invoice",
        "Setting up your company profile",
        "Adding products to inventory",
        "Creating customer accounts"
      ]
    },
    {
      title: "Sales & Invoices",
      icon: <ShoppingCart size={24} />,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      articles: [
        "Creating cash invoices",
        "Creating credit invoices",
        "Managing returns & refunds",
        "Printing and emailing invoices"
      ]
    },
    {
      title: "Inventory Management",
      icon: <Package size={24} />,
      color: "from-purple-500 to-purple-600",
      bgColor: "bg-purple-50",
      iconColor: "text-purple-600",
      articles: [
        "Adding new items",
        "Managing stock levels",
        "Setting reorder levels",
        "Bulk discount rules"
      ]
    },
    {
      title: "Customer Management",
      icon: <Users size={24} />,
      color: "from-pink-500 to-pink-600",
      bgColor: "bg-pink-50",
      iconColor: "text-pink-600",
      articles: [
        "Adding new customers",
        "Managing credit limits",
        "Viewing customer history",
        "Customer statements"
      ]
    },
    {
      title: "Payments & Transactions",
      icon: <CreditCard size={24} />,
      color: "from-yellow-500 to-yellow-600",
      bgColor: "bg-yellow-50",
      iconColor: "text-yellow-600",
      articles: [
        "Recording receipts",
        "Processing payments",
        "Journal entries",
        "Bank reconciliation"
      ]
    },
    {
      title: "Reports & Analytics",
      icon: <BarChart3 size={24} />,
      color: "from-orange-500 to-orange-600",
      bgColor: "bg-orange-50",
      iconColor: "text-orange-600",
      articles: [
        "Sales reports",
        "Inventory reports",
        "Customer reports",
        "Financial statements"
      ]
    }
  ];

  const faqs = [
    {
      question: "How do I create a new invoice?",
      answer: "Go to Sales > New Invoice, select Cash or Credit invoice, add items, and complete the payment details."
    },
    {
      question: "How do I add a new product to inventory?",
      answer: "Navigate to Master File > Item Master, click 'Add New Item', fill in the product details and save."
    },
    {
      question: "How do I manage customer credit limits?",
      answer: "Go to Master File > Customer Master, select a customer, edit and set their credit limit in the customer details."
    },
    {
      question: "How do I generate reports?",
      answer: "Click on Reports from the sidebar, select the report type, set date range, and generate."
    },
    {
      question: "How do I print an invoice?",
      answer: "From the Sales page, find the invoice and click the print icon, or open the invoice and click Print."
    },
    {
      question: "How do I update stock quantities?",
      answer: "Go to Item Master, edit the item, update the Main Qty and Store Qty fields, then save."
    }
  ];

  const filteredArticles = helpCategories
    .flatMap(cat => cat.articles)
    .filter(article => 
      search === "" || article.toLowerCase().includes(search.toLowerCase())
    );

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
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl">
            <HelpCircle size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Help & Support</h1>
            <p className="text-gray-500">Find guides, tutorials and get support</p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search for help articles, guides, tutorials..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
        
        {search && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Search Results</h3>
            <div className="space-y-2">
              {filteredArticles.length > 0 ? (
                filteredArticles.map((article, index) => (
                  <button
                    key={index}
                    className="w-full flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg"
                  >
                    <span className="text-gray-700">{article}</span>
                    <ChevronRight size={16} className="text-gray-400" />
                  </button>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No articles found</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-8">
        <button
          onClick={() => setActiveTab("guides")}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === "guides"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Guides & Tutorials
        </button>
        <button
          onClick={() => setActiveTab("faq")}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === "faq"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Frequently Asked Questions
        </button>
        <button
          onClick={() => setActiveTab("contact")}
          className={`px-6 py-3 font-medium text-sm border-b-2 transition-colors ${
            activeTab === "contact"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-gray-500 hover:text-gray-700"
          }`}
        >
          Contact Support
        </button>
      </div>

      {/* Guides Tab */}
      {activeTab === "guides" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {helpCategories.map((category, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className={`bg-gradient-to-r ${category.color} p-5`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <div className="text-white">
                      {category.icon}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-white">{category.title}</h3>
                </div>
              </div>
              
              <div className="p-5">
                <ul className="space-y-3">
                  {category.articles.map((article, idx) => (
                    <li key={idx}>
                      <button className="flex items-center justify-between w-full text-left hover:text-indigo-600 group">
                        <span className="text-sm text-gray-700 group-hover:text-indigo-600">{article}</span>
                        <ChevronRight size={14} className="text-gray-400 group-hover:text-indigo-600" />
                      </button>
                    </li>
                  ))}
                </ul>
                
                <button className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
                  View all articles
                  <ExternalLink size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAQ Tab */}
      {activeTab === "faq" && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 gap-4">
            {faqs.map((faq, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-start gap-3">
                  <div className="p-1 bg-indigo-100 rounded-full mt-1">
                    <AlertCircle size={14} className="text-indigo-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-800 mb-2">{faq.question}</h4>
                    <p className="text-sm text-gray-600">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Tab */}
      {activeTab === "contact" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="p-3 bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <MessageCircle size={32} className="text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">Live Chat</h3>
            <p className="text-sm text-gray-500 mb-4">Chat with our support team in real-time</p>
            <button className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:opacity-90">
              Start Chat
            </button>
            <p className="text-xs text-gray-400 mt-3">Available 24/7</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="p-3 bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Mail size={32} className="text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">Email Support</h3>
            <p className="text-sm text-gray-500 mb-4">Send us an email and we'll respond within 24 hours</p>
            <a 
              href="mailto:support@shammaas.com"
              className="block w-full px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg font-medium hover:opacity-90"
            >
              support@shammaas.com
            </a>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            <div className="p-3 bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <Phone size={32} className="text-green-600" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">Phone Support</h3>
            <p className="text-sm text-gray-500 mb-4">Speak directly with a support representative</p>
            <a 
              href="tel:+1234567890"
              className="block w-full px-4 py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-medium hover:opacity-90"
            >
              +1 (234) 567-890
            </a>
            <p className="text-xs text-gray-400 mt-3">Mon-Fri, 9:00 AM - 6:00 PM</p>
          </div>
        </div>
      )}

      {/* Quick Help */}
      <div className="mt-8 bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-xl p-6">
        <div className="flex items-start gap-4">
          <div className="p-2 bg-white rounded-lg">
            <CheckCircle size={24} className="text-indigo-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-indigo-900 mb-1">Need immediate assistance?</h3>
            <p className="text-indigo-700 text-sm mb-3">
              Our support team is ready to help you with any issues or questions.
            </p>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 bg-white text-indigo-700 rounded-lg font-medium hover:bg-indigo-50">
                Request Callback
              </button>
              <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700">
                Submit Ticket
              </button>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-indigo-800">24/7</div>
            <div className="text-sm text-indigo-600">Support Available</div>
          </div>
        </div>
      </div>
    </Layout>
  );
}