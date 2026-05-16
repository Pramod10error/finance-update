import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';

export const useBudgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBudgets = useCallback(() => {
    try {
      setLoading(true);
      const data = localStorage.getItem('budgets');
      if (data) {
        setBudgets(JSON.parse(data));
      } else {
        setBudgets([]);
      }
    } catch (error) {
      console.error('Error fetching budgets:', error);
      toast.error('Failed to load budgets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const saveToLocalStorage = (data) => {
    localStorage.setItem('budgets', JSON.stringify(data));
  };

  const setBudget = async (month, amount) => {
    try {
      const existingIndex = budgets.findIndex(b => b.month === month);
      let newBudgets = [...budgets];

      if (existingIndex >= 0) {
        newBudgets[existingIndex] = { ...newBudgets[existingIndex], monthly_budget: amount };
      } else {
        newBudgets.push({
          id: crypto.randomUUID(),
          month,
          monthly_budget: amount,
          created_at: new Date().toISOString()
        });
      }
      
      newBudgets.sort((a, b) => b.month.localeCompare(a.month));
      setBudgets(newBudgets);
      saveToLocalStorage(newBudgets);
      
      toast.success('Budget saved successfully');
      return { success: true };
    } catch (error) {
      console.error('Error setting budget:', error);
      toast.error('Failed to set budget');
      return { success: false };
    }
  };

  const getBudgetForMonth = (monthStr) => {
    return budgets.find(b => b.month === monthStr);
  };

  return { budgets, loading, setBudget, getBudgetForMonth, refetch: fetchBudgets };
};
