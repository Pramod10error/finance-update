import { useMemo } from 'react';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { PieChart as PieChartIcon, BarChart3, TrendingUp, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { useExpenses } from '../hooks/useExpenses';
import { isIncome } from '../utils/constants';
import { formatINR } from '../utils/formatCurrency';
import { format, isValid, parseISO } from 'date-fns';

const COLORS = ['#6366f1','#8b5cf6','#d946ef','#f43f5e','#f97316','#eab308','#22c55e','#06b6d4','#3b82f6','#818cf8','#c084fc'];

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

const Analytics = () => {
  const { expenses, loading } = useExpenses();

  const { categoryData, totalExpense } = useMemo(() => {
    if (!expenses || expenses.length === 0) return { categoryData: [], totalExpense: 0 };
    
    const grouped = expenses.filter(e => !isIncome(e)).reduce((acc, curr) => {
      const cat = curr.category || 'Uncategorized';
      acc[cat] = (acc[cat] || 0) + parseFloat(curr.amount || 0);
      return acc;
    }, {});
    const data = Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
    const total = data.reduce((s, c) => s + c.value, 0);
    return { categoryData: data, totalExpense: total };
  }, [expenses]);

  const monthlyData = useMemo(() => {
    if (!expenses || expenses.length === 0) return [];

    const grouped = expenses.reduce((acc, curr) => {
      if (!curr.date) return acc;
      const month = curr.date.substring(0, 7); // yyyy-MM
      if (!acc[month]) acc[month] = { month, Income: 0, Expenses: 0 };
      const amount = parseFloat(curr.amount || 0);
      if (isIncome(curr)) acc[month].Income += amount;
      else acc[month].Expenses += amount;
      return acc;
    }, {});
    return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month)).slice(-6);
  }, [expenses]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-body">Insights</h2>
        <p className="text-sub mt-1">Deep dive into your financial patterns (₹ INR)</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Spending by Category */}
        <Card className="flex flex-col min-h-[450px]">
          <CardHeader className="flex flex-row items-center justify-between px-6 py-6">
            <div>
              <CardTitle>Spending by Category</CardTitle>
              <p className="text-xs text-sub mt-1 font-medium">Expense distribution</p>
            </div>
            <div className="p-2 bg-primary/10 rounded-xl text-primary border border-primary/20">
              <PieChartIcon className="w-5 h-5" />
            </div>
          </CardHeader>
          <CardContent className="flex-1 px-6 pb-6">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie 
                    data={categoryData} 
                    cx="50%" cy="45%" 
                    innerRadius={90} outerRadius={140} 
                    paddingAngle={6} 
                    dataKey="value" 
                    stroke="none"
                  >
                    {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{ paddingTop: 30, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col h-full items-center justify-center text-muted-t py-12">
                <PieChartIcon className="w-16 h-16 mb-4 opacity-5" />
                <p className="text-sm font-medium">No expense data available.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cash Flow Over Time */}
        <Card className="flex flex-col min-h-[450px]">
          <CardHeader className="flex flex-row items-center justify-between px-6 py-6">
            <div>
              <CardTitle>Cash Flow Trends</CardTitle>
              <p className="text-xs text-sub mt-1 font-medium">Income vs Expenses · Last 6 months</p>
            </div>
            <div className="p-2 bg-purple-500/10 rounded-xl text-purple-500 border border-purple-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
          </CardHeader>
          <CardContent className="flex-1 px-6 pb-6">
            {monthlyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
                  <XAxis 
                    dataKey="month" 
                    stroke="var(--text-muted)" 
                    tickFormatter={val => { 
                      if (!val || typeof val !== 'string' || !val.includes('-')) return val;
                      const [y, m] = val.split('-'); 
                      const date = new Date(parseInt(y), parseInt(m)-1);
                      return isValid(date) ? format(date, 'MMM') : val; 
                    }} 
                    tickLine={false} 
                    axisLine={false} 
                    fontSize={11} 
                    dy={10}
                  />
                  <YAxis 
                    stroke="var(--text-muted)" 
                    tickFormatter={v => `₹${v >= 1000 ? `${(v/1000).toFixed(0)}K` : v}`} 
                    tickLine={false} 
                    axisLine={false} 
                    fontSize={11} 
                  />
                  <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-input-focus)', radius: 4 }} />
                  <Legend iconType="circle" verticalAlign="top" align="right" wrapperStyle={{ paddingBottom: 20, fontSize: 12 }} />
                  <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={30} />
                  <Bar dataKey="Expenses" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col h-full items-center justify-center text-muted-t py-12">
                <BarChart3 className="w-16 h-16 mb-4 opacity-5" />
                <p className="text-sm font-medium">No transaction data available.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Breakdown List */}
      {categoryData.length > 0 && (
        <Card>
          <CardHeader className="px-6 py-6 pb-2">
            <CardTitle>Spending Intelligence</CardTitle>
            <p className="text-xs text-sub mt-1 font-medium">Relative distribution across categories</p>
          </CardHeader>
          <CardContent className="px-6 pb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 mt-6">
              {categoryData.map(({ name, value }, i) => {
                const pct = totalExpense > 0 ? (value / totalExpense) * 100 : 0;
                return (
                  <div key={name} className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-3 h-3 rounded-full transition-transform group-hover:scale-125" 
                          style={{ backgroundColor: COLORS[i % COLORS.length] }} 
                        />
                        <span className="text-sm font-bold text-body">{name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold text-body block">{formatINR(value)}</span>
                        <span className="text-[10px] font-bold text-muted-t uppercase tracking-tighter">{pct.toFixed(1)}% of total</span>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-bg-input rounded-full overflow-hidden border border-color">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ 
                          width: `${pct}%`, 
                          backgroundColor: COLORS[i % COLORS.length],
                          boxShadow: `0 0 10px ${COLORS[i % COLORS.length]}33`
                        }} 
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Analytics;
