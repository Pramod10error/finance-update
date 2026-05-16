/**
 * Format a number as Indian Rupees
 * @param {number} amount
 * @returns {string} e.g. "₹1,23,456.78"
 */
export const formatINR = (amount) => {
  const num = parseFloat(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
};

/**
 * Format a compact INR value (e.g. ₹1.2L)
 * @param {number} amount
 * @returns {string}
 */
export const formatINRCompact = (amount) => {
  const num = parseFloat(amount) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(1)}K`;
  return formatINR(num);
};
