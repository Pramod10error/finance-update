export const EXPENSE_CATEGORIES = [
  'Housing',
  'Transportation',
  'Food & Dining',
  'Utilities',
  'Healthcare',
  'Personal Care',
  'Entertainment',
  'Shopping',
  'Education',
  'Debt Payments',
  'Miscellaneous'
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Business',
  'Investments',
  'Bonus',
  'Other Income'
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const isIncome = (item) => {
  if (typeof item === 'string') return INCOME_CATEGORIES.includes(item);
  if (item && item.type) return item.type === 'income';
  if (item && item.category) return INCOME_CATEGORIES.includes(item.category);
  return false;
};
