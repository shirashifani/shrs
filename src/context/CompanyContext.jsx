import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const CompanyContext = createContext();

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};

export const CompanyProvider = ({ children }) => {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vatRate, setVatRate] = useState(0);

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/companies');
      if (res.data && res.data.length > 0) {
        const companyData = res.data[0];
        setCompany(companyData);
        
        // Check if company is VAT registered - FIX THIS CONDITION
        if (companyData.vatRegistered === true) {
          setVatRate(18); // 18% VAT
          console.log("Company is VAT registered, VAT rate set to 18%");
        } else {
          setVatRate(0);
          console.log("Company is not VAT registered");
        }
      } else {
        setVatRate(0);
      }
    } catch (error) {
      console.error('Error fetching company:', error);
      setVatRate(0);
    } finally {
      setLoading(false);
    }
  };

  // Calculate price with VAT if applicable
  const getPriceWithVAT = (price) => {
    const numPrice = parseFloat(price) || 0;
    if (vatRate > 0) {
      return numPrice * (1 + vatRate / 100);
    }
    return numPrice;
  };

  // Get selling price based on company VAT status
  const getSellingPrice = (item) => {
    const basePrice = parseFloat(item.sellingPrice || item.price || 0);
    if (vatRate > 0) {
      return basePrice * (1 + vatRate / 100);
    }
    return basePrice;
  };

  return (
    <CompanyContext.Provider value={{
      company,
      loading,
      vatRate,
      getPriceWithVAT,
      getSellingPrice,
      refreshCompany: fetchCompany
    }}>
      {children}
    </CompanyContext.Provider>
  );
};