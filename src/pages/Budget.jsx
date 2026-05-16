import { useState, useMemo, useEffect } from 'react';
import { cn } from '../components/ui/Button';
import { format } from 'date-fns';
import { Wallet, TrendingUp, AlertCircle, Target, CheckCircle2, ChevronRight, Calculator } from 'lucide-react';
import { useBudgets } from '../hooks/useBudgets';
import { useExpenses } from '../hooks/useExpenses';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { isIncome } from '../utils/constants';
import { formatINR } from '../utils/formatCurrency';

const Budget = () => {
  const { budgets, loading: budgetLoading, setBudget } = useBudgets();
  const { expenses, loading: expensesLoading } = useExpenses();
  
  const currentMonthStr = format(new Date(), 'yyyy-MM');
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [budgetAmount, setBudgetAmount] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const budget = budgets.find(b => b.month === selectedMonth);
    setBudgetAmount(budget ? budget.monthly_budget.toString() : '');
    setIsEditing(!budget);
  }, [budgets, selectedMonth]);

  const { spentThisMonth, currentBudget, progressPercentage } = useMemo(() => {
    const spent = expenses
      .filter(e => e.date.startsWith(selectedMonth) && !isIncome(e))
      .reduce((sum, e) => sum + parseFloat(e.amount), 0);
    const budget = budgets.find(b => b.month === selectedMonth);
    const budgetAmt = budget ? parseFloat(budget.monthly_budget) : 0;
    const progress = budgetAmt > 0 ? Math.min((spent / budgetAmt) * 100, 100) : 0;
    return { spentThisMonth: spent, currentBudget: budgetAmt, progressPercentage: progress };
  }, [expenses, budgets, selectedMonth]);

  const handleSaveBudget = async (e) => {
    e.preventDefault();
    if (!budgetAmount || isNaN(budgetAmount) || parseFloat(budgetAmount) <= 0) return;
    const res = await setBudget(selectedMonth, parseFloat(budgetAmount));
    if (res.success) setIsEditing(false);
  };

  const getProgressColor = () => {
    if (progressPercentage < 60) return { bar: 'bg-primary', bg: 'bg-primary/10', text: 'text-primary' };
    if (progressPercentage < 85) return { bar: 'bg-amber-500', bg: 'bg-amber-500/10', text: 'text-amber-500' };
    return { bar: 'bg-rose-500', bg: 'bg-rose-500/10', text: 'text-rose-500' };
  };

  const pc = getProgressColor();
  const remaining = Math.max(0, currentBudget - spentThisMonth);
  const isOver = spentThisMonth > currentBudget && currentBudget > 0;

  if (budgetLoading || expensesLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-body">Budget Planner</h2>
        <p className="text-sub mt-1">Set and monitor your monthly spending limits (₹ INR)</p>
      </div>

      {/* Month Selector Strip */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Input 
            type="month" 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)} 
            className="w-48 shadow-sm" 
          />
        </div>
        <p className="text-xs font-bold text-muted-t uppercase tracking-widest px-2">Planning for</p>
        <span className="text-sm font-bold text-primary bg-primary/10 px-4 py-2 rounded-xl border border-primary/20">
          {format(new Date(selectedMonth + '-01'), 'MMMM yyyy')}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Budget Manager Card */}
        <Card className="lg:col-span-2 relative overflow-hidden">
          {/* Decorative Background Element */}
          <div className="absolute top-[-20%] right-[-10%] w-64 h-64 rounded-full bg-primary/5 blur-[80px] pointer-events-none" />
          
          <CardHeader className="px-8 pt-8">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Spending Roadmap</CardTitle>
                <p className="text-xs text-sub mt-1 font-medium">Control your financial destiny</p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <Calculator className="w-6 h-6" />
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="px-8 pb-10 mt-6 space-y-10 relative z-10">
            {!isEditing ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-bg-input p-6 rounded-2xl border border-color gap-4 group hover:border-primary/30 transition-all">
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-widest text-muted-t mb-2">Monthly Allowance</p>
                  <p className="text-4xl font-bold text-body tracking-tight group-hover:text-primary transition-colors">
                    {formatINR(currentBudget)}
                  </p>
                </div>
                <Button variant="outline" onClick={() => setIsEditing(true)} size="md" className="sm:w-32">
                  Edit Limit
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSaveBudget} className="bg-bg-input p-6 rounded-2xl border-2 border-primary/30 animate-in fade-in zoom-in-95 duration-200">
                <div className="flex flex-col sm:flex-row items-end gap-4">
                  <div className="flex-1 w-full">
                    <Input 
                      label="Budget Limit (₹)" 
                      type="number" 
                      step="0.01" 
                      min="0" 
                      placeholder="e.g. 50000" 
                      value={budgetAmount} 
                      onChange={(e) => setBudgetAmount(e.target.value)} 
                      required 
                      autoFocus
                    />
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button type="submit" className="flex-1 sm:flex-none px-8">Save</Button>
                    {currentBudget > 0 && (
                      <Button type="button" variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                    )}
                  </div>
                </div>
              </form>
            )}

            {currentBudget > 0 && (
              <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Total Spent', value: formatINR(spentThisMonth), icon: ArrowDownRight, color: 'text-body' },
                    { label: 'Remaining', value: formatINR(remaining), icon: Wallet, color: isOver ? 'text-rose-500' : 'text-emerald-500' },
                    { label: 'Utilization', value: `${progressPercentage.toFixed(0)}%`, icon: TrendingUp, color: progressPercentage >= 90 ? 'text-rose-500' : 'text-primary' },
                  ].map(({ label, value, color, icon: Icon }) => (
                    <div key={label} className="p-5 rounded-2xl bg-bg-input border border-color flex flex-col items-center text-center group hover:bg-bg-card-hover transition-all">
                      <div className={cn("w-8 h-8 rounded-lg mb-3 flex items-center justify-center bg-white/5", color.replace('text-', 'text-'))}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <p className="text-[10px] text-muted-t uppercase tracking-widest font-bold mb-1">{label}</p>
                      <p className={`text-xl font-bold tracking-tight ${color}`}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Progress Bar */}
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <p className="text-xs font-bold text-sub">Consumption Progress</p>
                    <p className={`text-sm font-bold ${pc.text}`}>{progressPercentage.toFixed(1)}% used</p>
                  </div>
                  <div className="h-4 w-full bg-bg-input rounded-full overflow-hidden border border-color p-0.5">
                    <div 
                      className={`h-full rounded-full ${pc.bar} transition-all duration-1000 ease-out shadow-lg`} 
                      style={{ width: `${progressPercentage}%` }} 
                    />
                  </div>
                </div>

                {/* Dynamic Status Alerts */}
                <div className="animate-in fade-in slide-in-from-top-2 duration-500">
                  {isOver && (
                    <div className="flex items-center gap-4 text-rose-500 bg-rose-500/5 border border-rose-500/20 p-5 rounded-2xl shadow-sm">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center shrink-0">
                        <AlertCircle className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">Budget Exceeded</p>
                        <p className="text-xs font-medium opacity-80 mt-1">You are over your limit by {formatINR(spentThisMonth - currentBudget)}.</p>
                      </div>
                    </div>
                  )}
                  {!isOver && progressPercentage >= 85 && (
                    <div className="flex items-center gap-4 text-amber-500 bg-amber-500/5 border border-amber-500/20 p-5 rounded-2xl shadow-sm">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                        <AlertCircle className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">Running Low</p>
                        <p className="text-xs font-medium opacity-80 mt-1">You have only {(100 - progressPercentage).toFixed(1)}% of your budget left.</p>
                      </div>
                    </div>
                  )}
                  {!isOver && progressPercentage < 50 && (
                    <div className="flex items-center gap-4 text-emerald-500 bg-emerald-500/5 border border-emerald-500/20 p-5 rounded-2xl shadow-sm">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="text-sm font-bold">Good Financial Health</p>
                        <p className="text-xs font-medium opacity-80 mt-1">You are well within your limits for this month.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {currentBudget === 0 && !isEditing && (
              <div className="flex flex-col items-center justify-center py-12 text-muted-t">
                <div className="w-20 h-20 rounded-full bg-bg-input border border-color flex items-center justify-center mb-6 opacity-40">
                  <Target className="w-10 h-10" />
                </div>
                <p className="text-lg font-bold text-body">No budget defined</p>
                <p className="text-sm mt-2 font-medium">Define a limit to start tracking your consumption.</p>
                <Button variant="primary" onClick={() => setIsEditing(true)} className="mt-6 px-8">
                  Get Started
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sidebar Info Cards */}
        <div className="space-y-6">
          <Card className="border-primary/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm uppercase tracking-widest text-primary">Quick Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-4">
              {[
                { icon: TrendingUp, title: '50/30/20 Guideline', desc: 'Needs (50%), Wants (30%), Savings (20%)' },
                { icon: Wallet, title: 'Real-time Tracking', desc: 'Sync your logs immediately for accuracy.' },
                { icon: Target, title: 'Stretch Goals', desc: 'Try lowering your limit by 5% each month.' },
              ].map(({ icon: Icon, title, desc }) => (
                <div key={title} className="flex gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-bg-input border border-color flex items-center justify-center shrink-0 group-hover:text-primary transition-colors">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-body">{title}</p>
                    <p className="text-[11px] text-sub mt-1 leading-relaxed font-medium">{desc}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {budgets.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-widest text-muted-t">Budget History</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  {budgets.slice(0, 6).map(b => (
                    <button 
                      key={b.id} 
                      onClick={() => setSelectedMonth(b.month)}
                      className={cn(
                        "w-full flex items-center justify-between p-4 rounded-2xl text-sm transition-all group border",
                        selectedMonth === b.month 
                          ? "bg-primary/10 border-primary/30 text-primary" 
                          : "bg-bg-input border-transparent hover:border-color text-sub"
                      )}
                    >
                      <span className="font-bold">{format(new Date(b.month + '-01'), 'MMM yyyy')}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{formatINR(b.monthly_budget)}</span>
                        <ChevronRight className={cn("w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity", selectedMonth === b.month && "opacity-100")} />
                      </div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default Budget;
