import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';

export const useExpenses = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchExpenses = useCallback(() => {
    try {
      setLoading(true);
      const data = localStorage.getItem('expenses');
      if (data) {
        setExpenses(JSON.parse(data));
      } else {
        setExpenses([]);
      }
    } catch (error) {
      console.error('Error fetching expenses:', error);
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const saveToLocalStorage = (data) => {
    localStorage.setItem('expenses', JSON.stringify(data));
  };

  const addExpense = async (expense) => {
    try {
      const newExpense = {
        ...expense,
        id: crypto.randomUUID(),
        created_at: new Date().toISOString()
      };
      
      const newExpenses = [newExpense, ...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
      setExpenses(newExpenses);
      saveToLocalStorage(newExpenses);
      
      toast.success('Expense added successfully');
      return { success: true };
    } catch (error) {
      console.error('Error adding expense:', error);
      toast.error('Failed to add expense');
      return { success: false };
    }
  };

  const updateExpense = async (id, updates) => {
    try {
      const newExpenses = expenses.map((exp) => (exp.id === id ? { ...exp, ...updates } : exp))
        .sort((a, b) => new Date(b.date) - new Date(a.date));
        
      setExpenses(newExpenses);
      saveToLocalStorage(newExpenses);
      
      toast.success('Expense updated successfully');
      return { success: true };
    } catch (error) {
      console.error('Error updating expense:', error);
      toast.error('Failed to update expense');
      return { success: false };
    }
  };

  const deleteExpense = async (id) => {
    try {
      const newExpenses = expenses.filter((exp) => exp.id !== id);
      setExpenses(newExpenses);
      saveToLocalStorage(newExpenses);
      
      toast.success('Expense deleted successfully');
      return { success: true };
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error('Failed to delete expense');
      return { success: false };
    }
  };

  return { expenses, loading, addExpense, updateExpense, deleteExpense, refetch: fetchExpenses };
};
