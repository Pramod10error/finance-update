import { useMemo, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowDownRight, ArrowUpRight, Wallet, ArrowRight, 
  TrendingUp, Receipt, Target, Sparkles, LayoutDashboard 
} from 'lucide-react';
import { format, isThisMonth, subMonths } from 'date-fns';
import {
  Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { useUser } from '../context/UserContext';
import { isIncome } from '../utils/constants';
import { formatINR } from '../utils/formatCurrency';

const PIE_COLORS = ['#6366f1', '#8b5cf6', '#d946ef', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass p-3 rounded-xl border border-color shadow-2xl">
        <p className="text-xs font-bold text-sub uppercase mb-2">{label}</p>
        <div className="space-y-1">
          {payload.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
              <p className="text-xs font-semibold text-body">
                {item.name}: <span className="font-bold">{formatINR(item.value)}</span>
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return null;
};

const Dashboard = () => {
  const { expenses, loading } = useExpenses();
  const { budgets } = useBudgets();
  const { userName } = useUser();

  const { totalIncome, totalExpense, balance, thisMonthExpense, thisMonthIncome } = useMemo(() => {
    let inc = 0, exp = 0, mExp = 0, mInc = 0;
    expenses.forEach((item) => {
      const amount = parseFloat(item.amount);
      if (isIncome(item)) {
        inc += amount;
        if (isThisMonth(new Date(item.date))) mInc += amount;
      } else {
        exp += amount;
        if (isThisMonth(new Date(item.date))) mExp += amount;
      }
    });
    return { totalIncome: inc, totalExpense: exp, balance: inc - exp, thisMonthExpense: mExp, thisMonthIncome: mInc };
  }, [expenses]);

  const currentMonthStr = format(new Date(), 'yyyy-MM');
  const budgetData = budgets.find(b => b.month === currentMonthStr);
  const currentBudget = budgetData ? parseFloat(budgetData.monthly_budget) : 0;
  const remainingBudget = Math.max(0, currentBudget - thisMonthExpense);
  const budgetProgress = currentBudget > 0 ? Math.min((thisMonthExpense / currentBudget) * 100, 100) : 0;
  const savingsRate = thisMonthIncome > 0 ? Math.max(0, ((thisMonthIncome - thisMonthExpense) / thisMonthIncome) * 100) : 0;

  const categoryData = useMemo(() => {
    const grouped = expenses
      .filter(e => !isIncome(e.category))
      .reduce((acc, e) => { acc[e.category] = (acc[e.category] || 0) + parseFloat(e.amount); return acc; }, {});
    return Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [expenses]);

  const monthlyTrend = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(new Date(), 5 - i);
      const key = format(d, 'yyyy-MM');
      const inc = expenses.filter(e => e.date.startsWith(key) && isIncome(e)).reduce((s, e) => s + parseFloat(e.amount), 0);
      const exp = expenses.filter(e => e.date.startsWith(key) && !isIncome(e)).reduce((s, e) => s + parseFloat(e.amount), 0);
      return { label: format(d, 'MMM'), Income: inc, Expenses: exp };
    });
  }, [expenses]);

  const weeklyData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const key = format(d, 'yyyy-MM-dd');
      const total = expenses.filter(e => e.date === key && !isIncome(e)).reduce((s, e) => s + parseFloat(e.amount), 0);
      return { day: format(d, 'EEE'), Spent: total };
    });
  }, [expenses]);

  const { greeting, emoji } = useMemo(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return { greeting: 'Good Morning', emoji: '☀️' };
    if (hour >= 12 && hour < 17) return { greeting: 'Good Afternoon', emoji: '🌤️' };
    return { greeting: 'Good Evening', emoji: '🌙' };
  }, []);

  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 80);
    return () => clearTimeout(t);
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div 
          className="transition-all duration-700 ease-out"
          style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(12px)' }}
        >
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary bg-primary/10 border border-primary/20 px-3 py-1 rounded-full">
              {format(new Date(), 'EEEE, d MMMM yyyy')}
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-body flex flex-wrap items-baseline gap-3">
            <span>{greeting}{userName ? `, ${userName}` : ''}</span>
            <span className="text-4xl">{emoji}</span>
          </h2>
          <p className="text-sub mt-2 text-sm font-medium">Your financial dashboard is ready.</p>
        </div>
        <Link to="/expenses" className="shrink-0">
          <button className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-primary text-white text-sm font-bold hover:opacity-90 transition-all shadow-xl shadow-primary/20 active:scale-95">
            <Receipt className="w-5 h-5" /> Add Transaction
          </button>
        </Link>
      </div>

      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Net Balance (Highlighted) */}
        <Card className="relative overflow-hidden group border-primary/20 bg-primary/[0.03]">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <LayoutDashboard className="w-24 h-24 text-primary" />
          </div>
          <CardHeader className="flex flex-row items-center justify-between pb-1 pt-6 px-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Net Balance</p>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Wallet className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-bold text-body">{formatINR(balance)}</div>
            <p className="text-[10px] text-muted-t mt-2 font-bold uppercase tracking-tight">Current Portfolio Value</p>
          </CardContent>
        </Card>

        {/* Total Income */}
        <Card className="relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between pb-1 pt-6 px-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">Total Income</p>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-bold text-body">{formatINR(totalIncome)}</div>
            <p className="text-[10px] text-muted-t mt-2 font-bold uppercase tracking-tight">Lifetime Earnings</p>
          </CardContent>
        </Card>

        {/* Total Expenses */}
        <Card className="relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between pb-1 pt-6 px-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-rose-500">Total Expenses</p>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center">
              <ArrowDownRight className="h-4 w-4 text-rose-500" />
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-bold text-body">{formatINR(totalExpense)}</div>
            <p className="text-[10px] text-muted-t mt-2 font-bold uppercase tracking-tight">Lifetime Spending</p>
          </CardContent>
        </Card>

        {/* Budget Progress (Visual) */}
        <Card className="relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between pb-1 pt-6 px-6">
            <p className="text-[10px] font-bold uppercase tracking-widest text-primary">Budget Usage</p>
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Target className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <div className="text-3xl font-bold text-body">{budgetProgress.toFixed(0)}%</div>
            <div className="mt-3 h-1.5 w-full bg-bg-input rounded-full overflow-hidden border border-color">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ${
                  budgetProgress > 90 ? 'bg-rose-500' : budgetProgress > 70 ? 'bg-amber-500' : 'bg-primary'
                }`}
                style={{ width: `${budgetProgress}%` }}
              />
            </div>
            <p className="text-[10px] text-muted-t mt-3 font-bold uppercase tracking-tight">Monthly Allowance</p>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Charts Section */}
      <div className="grid gap-6 lg:grid-cols-7">
        {/* Main Line Chart (Cash Flow) */}
        <Card className="lg:col-span-4 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between px-6 py-6">
            <div>
              <CardTitle>Cash Flow Analytics</CardTitle>
              <p className="text-xs text-sub mt-1 font-medium">Income vs Expenses Analysis</p>
            </div>
            <div className="p-2 rounded-xl bg-bg-input border border-color">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="flex-1 px-6 pb-6" style={{ minHeight: 300 }}>
            {monthlyTrend.some(d => d.Income > 0 || d.Expenses > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="label" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 20, fontSize: 12 }} />
                  <Line type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                  <Line type="monotone" dataKey="Expenses" stroke="#6366f1" strokeWidth={3} dot={{ r: 4, fill: '#6366f1', strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col h-full items-center justify-center text-muted-t py-12">
                <TrendingUp className="w-16 h-16 mb-4 opacity-5" />
                <p className="text-sm font-medium">Not enough data to analyze cash flow.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Category Pie Chart */}
        <Card className="lg:col-span-3 flex flex-col">
          <CardHeader className="px-6 py-6">
            <CardTitle>Spending distribution</CardTitle>
            <p className="text-xs text-sub mt-1 font-medium">Top spending categories</p>
          </CardHeader>
          <CardContent className="flex-1 px-6 pb-6" style={{ minHeight: 300 }}>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%" cy="45%"
                    innerRadius={70} outerRadius={110}
                    paddingAngle={6}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{ paddingTop: 20, fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col h-full items-center justify-center text-muted-t py-12">
                <Target className="w-16 h-16 mb-4 opacity-5" />
                <p className="text-sm font-medium">No spending categories yet.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Weekly Activity & Recent Transactions */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Weekly Spending (Area Chart) */}
        <Card className="flex flex-col">
          <CardHeader className="px-6 py-6">
            <CardTitle>Weekly Spending Pulse</CardTitle>
            <p className="text-xs text-sub mt-1 font-medium">Your spending over the last 7 days</p>
          </CardHeader>
          <CardContent className="flex-1 px-6 pb-6" style={{ minHeight: 250 }}>
            {weeklyData.some(d => d.Spent > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="weekGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}`} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="Spent" stroke="#6366f1" strokeWidth={3} fill="url(#weekGrad)" activeDot={{ r: 6, fill: '#6366f1', strokeWidth: 0 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col h-full items-center justify-center text-muted-t py-12">
                <Sparkles className="w-16 h-16 mb-4 opacity-5" />
                <p className="text-sm font-medium">No activity this week.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions List */}
        <Card className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between px-6 py-6 pb-2">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <p className="text-xs text-sub mt-1 font-medium">Your latest financial movements</p>
            </div>
            <Link to="/expenses" className="text-[10px] font-bold uppercase tracking-widest text-primary hover:opacity-80 flex items-center gap-1 transition-all">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent className="flex-1 px-6 pb-6">
            <div className="space-y-3 mt-4">
              {expenses.length > 0 ? expenses.slice(0, 5).map(t => {
                const inc = isIncome(t.category);
                return (
                  <div key={t.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-bg-card-hover transition-all border border-transparent hover:border-color group">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${inc ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                      {inc ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownRight className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-body truncate">{t.title}</p>
                      <p className="text-[10px] font-bold text-muted-t uppercase tracking-wider">{t.category} · {format(new Date(t.date), 'dd MMM')}</p>
                    </div>
                    <span className={`text-sm font-bold whitespace-nowrap ${inc ? 'text-emerald-500' : 'text-body'}`}>
                      {inc ? '+' : '-'}{formatINR(t.amount)}
                    </span>
                  </div>
                );
              }) : (
                <div className="py-12 text-center text-muted-t">
                  <Receipt className="w-12 h-12 mx-auto mb-4 opacity-5" />
                  <p className="text-sm font-medium">Start by adding a transaction.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Finance Insights (Mini Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[
          { icon: '💡', title: 'Smart Budgeting', desc: 'Try the 50/30/20 rule to optimize savings.', color: 'indigo' },
          { icon: '📈', title: 'Market Insight', desc: 'Consistency is the key to wealth building.', color: 'emerald' },
          { icon: '🎯', title: 'Financial Goals', desc: 'Set monthly targets to stay disciplined.', color: 'purple' },
        ].map(({ icon, title, desc, color }) => (
          <Card key={title} className="hover:border-indigo-500/20">
            <CardContent className="flex items-start gap-4 pt-6 pb-6 px-6">
              <div className={`text-2xl p-3 rounded-2xl bg-bg-input border border-color shrink-0`}>{icon}</div>
              <div>
                <p className="text-sm font-bold text-body">{title}</p>
                <p className="text-xs text-sub mt-1 leading-relaxed font-medium">{desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;
