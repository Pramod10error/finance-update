import { useState } from 'react';
import { User, Moon, Sun, Trash2, Download, Palette, ShieldAlert, Save, CheckCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';
import Papa from 'papaparse';
import { format } from 'date-fns';
import { useUser } from '../context/UserContext';
import { useTheme } from '../context/ThemeContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

const ACCENT_COLORS = [
  { name: 'Indigo', value: 'indigo', hex: '#6366f1' },
  { name: 'Violet', value: 'violet', hex: '#8b5cf6' },
  { name: 'Cyan', value: 'cyan', hex: '#06b6d4' },
  { name: 'Rose', value: 'rose', hex: '#f43f5e' },
  { name: 'Emerald', value: 'emerald', hex: '#10b981' },
  { name: 'Amber', value: 'amber', hex: '#f59e0b' },
];

const Section = ({ icon: Icon, title, subtitle, children }) => (
  <Card>
    <CardHeader className="flex flex-row items-start gap-4 pb-3">
      <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 mt-0.5">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div>
        <CardTitle className="text-base">{title}</CardTitle>
        {subtitle && <p className="text-xs text-sub mt-0.5">{subtitle}</p>}
      </div>
    </CardHeader>
    <CardContent className="pt-0">{children}</CardContent>
  </Card>
);

const Settings = () => {
  const { userName, setUserName } = useUser();
  const { theme, toggleTheme, accentColor, changeAccentColor } = useTheme();

  const [nameInput, setNameInput] = useState(userName || '');
  const [nameSaved, setNameSaved] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveName = () => {
    if (!nameInput.trim()) {
      toast.error('Please enter a valid name');
      return;
    }
    setUserName(nameInput.trim());
    setNameSaved(true);
    toast.success(`Welcome, ${nameInput.trim()}!`);
    setTimeout(() => setNameSaved(false), 2500);
  };

  const handleExportCSV = () => {
    const expenses = JSON.parse(localStorage.getItem('expenses') || '[]');
    if (expenses.length === 0) {
      toast.error('No transaction data to export');
      return;
    }
    const csvData = expenses.map(e => ({
      Date: e.date,
      Title: e.title,
      Category: e.category,
      Type: e.type || (['Salary', 'Business', 'Investments', 'Bonus', 'Other Income'].includes(e.category) ? 'Income' : 'Expense'),
      Amount_INR: e.amount,
    }));
    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', `finance_update_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Data exported as CSV!');
  };

  const handleResetData = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    localStorage.removeItem('expenses');
    localStorage.removeItem('budgets');
    toast.success('All finance data has been reset.');
    setConfirmReset(false);
    window.location.reload();
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h2 className="text-3xl font-bold tracking-tight text-body">Settings</h2>
        <p className="text-sub mt-1">Manage your profile, preferences, and data.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile */}
        <Section icon={User} title="Profile" subtitle="Set your display name shown across the app.">
          <div className="space-y-4">
            <Input
              label="Your Name"
              placeholder="e.g. Pramod Kumar"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
            />
            <Button onClick={handleSaveName} className="w-full shadow-lg">
              {nameSaved ? <><CheckCircle className="w-4 h-4" /> Saved!</> : <><Save className="w-4 h-4" /> Save Name</>}
            </Button>
            {userName && (
              <div className="flex items-center gap-3 p-3 rounded-xl bg-bg-input border border-color">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                  {userName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                </div>
                <div>
                  <p className="text-sm font-bold text-body">{userName}</p>
                  <p className="text-[10px] font-bold text-muted-t uppercase tracking-wider">Current display name</p>
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* Appearance */}
        <Section icon={theme === 'dark' ? Moon : Sun} title="Appearance" subtitle="Switch between light and dark mode.">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-bg-input border border-color">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-amber-500" />}
                <div>
                  <p className="text-sm font-bold text-body">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
                  <p className="text-xs text-sub">{theme === 'dark' ? 'Easy on the eyes' : 'Classic light theme'}</p>
                </div>
              </div>
              <button
                onClick={toggleTheme}
                className={`relative w-12 h-6 rounded-full transition-all duration-500 ${theme === 'dark' ? 'bg-primary' : 'bg-slate-300'}`}
              >
                <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all duration-500 ${theme === 'dark' ? 'left-6' : 'left-0.5'}`} />
              </button>
            </div>
          </div>
        </Section>

        {/* Theme Color */}
        <Section icon={Palette} title="Accent Color" subtitle="Choose your preferred accent color theme.">
          <div className="grid grid-cols-3 gap-3">
            {ACCENT_COLORS.map(({ name, value, hex }) => (
              <button
                key={value}
                onClick={() => { changeAccentColor(value); toast.success(`${name} theme applied!`); }}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all ${accentColor === value ? 'border-primary bg-primary/5 shadow-inner' : 'border-color hover:bg-bg-input'}`}
              >
                <div className="w-8 h-8 rounded-full shadow-lg" style={{ backgroundColor: hex, boxShadow: accentColor === value ? `0 0 15px ${hex}66` : 'none' }} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-sub">{name}</span>
              </button>
            ))}
          </div>
        </Section>

        {/* Export */}
        <Section icon={Download} title="Export Data" subtitle="Download all your transactions as a CSV file.">
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-bg-input border border-color">
              <p className="text-xs text-sub leading-relaxed font-medium">
                Export all your transactions, including dates, titles, categories, and amounts (₹ INR) to a CSV file compatible with Excel or Google Sheets.
              </p>
            </div>
            <Button onClick={handleExportCSV} variant="secondary" className="w-full">
              <Download className="w-4 h-4" /> Download CSV
            </Button>
          </div>
        </Section>
      </div>

      {/* Danger Zone */}
      <Section icon={ShieldAlert} title="Danger Zone" subtitle="Irreversible actions — proceed with caution.">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-2xl border border-rose-500/20 bg-rose-500/5">
          <div className="flex-1">
            <p className="text-sm font-bold text-body">Reset All Finance Data</p>
            <p className="text-xs text-sub mt-1 font-medium leading-relaxed">This will permanently delete all transactions and budgets. This action cannot be undone.</p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-2">
              <p className="text-[10px] text-rose-500 font-bold uppercase tracking-widest mr-2">Are you sure?</p>
              <Button variant="danger" size="sm" onClick={handleResetData}>Confirm</Button>
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>Cancel</Button>
            </div>
          ) : (
            <Button variant="danger" onClick={() => setConfirmReset(true)} className="shrink-0">
              <Trash2 className="w-4 h-4" /> Reset Data
            </Button>
          )}
        </div>
      </Section>

      {/* App Info */}
      <div className="text-center py-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-t">Finance Update · v1.2.0 · Local-First Analytics</p>
      </div>
    </div>
  );
};

export default Settings;
