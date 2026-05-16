import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { 
  Plus, Search, Download, Trash2, Edit, Receipt, 
  ArrowUpRight, ArrowDownRight, Check, X, AlertTriangle 
} from 'lucide-react';
import Papa from 'papaparse';
import { toast } from 'react-hot-toast';
import { useExpenses } from '../hooks/useExpenses';
import { Card, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, ALL_CATEGORIES, isIncome } from '../utils/constants';
import { formatINR } from '../utils/formatCurrency';

const Expenses = () => {
  const { expenses, loading, addExpense, updateExpense, deleteExpense } = useExpenses();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [transactionToDelete, setTransactionToDelete] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  
  const [type, setType] = useState('expense'); // 'income' or 'expense'
  const [formData, setFormData] = useState({
    title: '', 
    amount: '', 
    category: EXPENSE_CATEGORIES[0], 
    date: format(new Date(), 'yyyy-MM-dd')
  });

  const filteredExpenses = useMemo(() => expenses.filter((exp) => {
    const matchesSearch = exp.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter ? exp.category === categoryFilter : true;
    return matchesSearch && matchesCategory;
  }), [expenses, searchTerm, categoryFilter]);

  const handleOpenModal = (expense = null) => {
    if (expense) {
      setEditingExpense(expense);
      const isExpIncome = isIncome(expense.category);
      setType(isExpIncome ? 'income' : 'expense');
      setFormData({ 
        title: expense.title, 
        amount: expense.amount, 
        category: expense.category, 
        date: expense.date 
      });
    } else {
      setEditingExpense(null);
      setType('expense');
      setFormData({ 
        title: '', 
        amount: '', 
        category: EXPENSE_CATEGORIES[0], 
        date: format(new Date(), 'yyyy-MM-dd') 
      });
    }
    setIsModalOpen(true);
  };

  const handleTypeChange = (newType) => {
    setType(newType);
    setFormData(prev => ({
      ...prev,
      category: newType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount || !formData.category || !formData.date) {
      toast.error('Please fill in all fields');
      return;
    }

    const payload = { ...formData, type, amount: parseFloat(formData.amount) };
    const result = editingExpense 
      ? await updateExpense(editingExpense.id, payload) 
      : await addExpense(payload);
    
    if (result.success) {
      setIsModalOpen(false);
      toast.success(editingExpense ? 'Transaction updated' : 'Transaction added');
    }
  };

  const openDeleteModal = (expense) => {
    setTransactionToDelete(expense);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (transactionToDelete) {
      const result = await deleteExpense(transactionToDelete.id);
      if (result.success) {
        toast.success('Transaction deleted');
        setIsDeleteModalOpen(false);
        setTransactionToDelete(null);
      }
    }
  };

  const handleExportCSV = () => {
    if (expenses.length === 0) {
      toast.error('No data to export');
      return;
    }
    const csvData = expenses.map(e => ({
      Date: e.date, 
      Title: e.title, 
      Category: e.category,
      Type: isIncome(e.category) ? 'Income' : 'Expense', 
      Amount_INR: e.amount
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `transactions_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectCls = "themed-input flex h-11 w-full rounded-xl px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50";

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-body">Transactions</h2>
          <p className="text-sub mt-1">Manage your income and expenses (₹ INR)</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Button variant="secondary" onClick={handleExportCSV} className="flex-1 md:flex-none">
            <Download className="w-4 h-4" /> Export CSV
          </Button>
          <Button onClick={() => handleOpenModal()} className="flex-1 md:flex-none shadow-lg">
            <Plus className="w-4 h-4" /> New Entry
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-t" />
              <Input 
                placeholder="Search transactions..." 
                className="pl-11" 
                value={searchTerm} 
                onChange={(e) => setSearchTerm(e.target.value)} 
              />
            </div>
            <select 
              className={`${selectCls} md:w-48`} 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {ALL_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="rounded-xl border border-color overflow-hidden bg-white/[0.01]">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[600px]">
                <thead className="bg-bg-input text-sub border-b border-color">
                  <tr>
                    <th className="px-5 py-4 font-semibold uppercase tracking-wider text-[10px]">Transaction</th>
                    <th className="px-5 py-4 font-semibold uppercase tracking-wider text-[10px] hidden md:table-cell">Date</th>
                    <th className="px-5 py-4 font-semibold uppercase tracking-wider text-[10px] hidden sm:table-cell">Category</th>
                    <th className="px-5 py-4 font-semibold uppercase tracking-wider text-[10px] text-right">Amount</th>
                    <th className="px-5 py-4 font-semibold uppercase tracking-wider text-[10px] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-color">
                  {filteredExpenses.length > 0 ? filteredExpenses.map((exp) => {
                    const inc = isIncome(exp.category);
                    return (
                      <tr key={exp.id} className="hover:bg-bg-card-hover transition-colors group">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${inc ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                              {inc ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                            </div>
                            <div>
                              <div className="font-semibold text-body">{exp.title}</div>
                              <div className="text-xs text-sub sm:hidden mt-0.5">{exp.category}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sub hidden md:table-cell whitespace-nowrap">{format(new Date(exp.date), 'dd MMM yyyy')}</td>
                        <td className="px-5 py-4 hidden sm:table-cell">
                          <span className="inline-flex items-center rounded-lg bg-bg-input px-2.5 py-1 text-[11px] font-medium text-sub border border-color">{exp.category}</span>
                        </td>
                        <td className={`px-5 py-4 text-right font-bold whitespace-nowrap ${inc ? 'text-emerald-500' : 'text-body'}`}>
                          {inc ? '+' : '-'}{formatINR(exp.amount)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all duration-200">
                            <button 
                              onClick={() => handleOpenModal(exp)} 
                              className="p-2 rounded-lg text-sub hover:text-primary hover:bg-primary/10 transition-all"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => openDeleteModal(exp)} 
                              className="p-2 rounded-lg text-sub hover:text-rose-500 hover:bg-rose-500/10 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  }) : (
                    <tr>
                      <td colSpan="5" className="px-5 py-16 text-center">
                        <div className="flex flex-col items-center justify-center text-muted-t">
                          <Receipt className="w-12 h-12 mb-4 opacity-10" />
                          <p className="text-lg font-medium text-body opacity-50">No transactions found</p>
                          <p className="text-sm mt-1">Try adjusting your search or add a new entry.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingExpense ? "Edit Transaction" : "New Transaction"}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type Toggle */}
          <div className="flex p-1 bg-bg-input rounded-xl border border-color">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                type === 'expense' 
                  ? 'bg-rose-500 text-white shadow-lg' 
                  : 'text-sub hover:text-body'
              }`}
            >
              <ArrowDownRight className="w-4 h-4" /> Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all ${
                type === 'income' 
                  ? 'bg-emerald-500 text-white shadow-lg' 
                  : 'text-sub hover:text-body'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" /> Income
            </button>
          </div>

          <Input 
            label="Title" 
            placeholder="e.g., Grocery Shopping" 
            value={formData.title} 
            onChange={(e) => setFormData({...formData, title: e.target.value})} 
            required 
          />
          
          <Input 
            label="Amount (₹)" 
            type="number" 
            step="0.01" 
            min="0" 
            placeholder="0.00" 
            value={formData.amount} 
            onChange={(e) => setFormData({...formData, amount: e.target.value})} 
            required 
          />
          
          <div className="w-full flex flex-col gap-2">
            <label className="text-sm font-medium text-sub ml-1">Category</label>
            <select 
              className={selectCls} 
              value={formData.category} 
              onChange={(e) => setFormData({...formData, category: e.target.value})} 
              required
            >
              {type === 'expense' ? (
                EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)
              ) : (
                INCOME_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)
              )}
            </select>
          </div>

          <Input 
            label="Date" 
            type="date" 
            value={formData.date} 
            onChange={(e) => setFormData({...formData, date: e.target.value})} 
            required 
          />

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" className="px-8 shadow-lg">
              {editingExpense ? 'Save Changes' : 'Create Entry'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        title="Delete Transaction"
        className="max-w-sm"
      >
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-500/10 flex items-center justify-center text-rose-500 border border-rose-500/20">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-body">Are you sure?</h3>
            <p className="text-sm text-sub mt-2">
              This action cannot be undone. This transaction will be permanently deleted.
            </p>
          </div>
          <div className="flex w-full gap-3 mt-2">
            <Button 
              variant="ghost" 
              className="flex-1" 
              onClick={() => setIsDeleteModalOpen(false)}
            >
              Cancel
            </Button>
            <Button 
              variant="danger" 
              className="flex-1" 
              onClick={confirmDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Expenses;
