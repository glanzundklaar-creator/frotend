
export function getAdminText(item, field, lang = 'de') {
  if (!item) return '';
  if (lang === 'ar') {
    const arKey = field + 'Ar';
    if (item[arKey]) return item[arKey];
  }
  if (lang === 'en') {
    const enKey = field + 'En';
    if (item[enKey]) return item[enKey];
  }
  const deKey = field + 'De';
  return item[deKey] || item[field] || '';
}

export const INITIAL_CREWS = [];

export const INITIAL_ORDERS = [];

export const INITIAL_REVIEWS = [];

export const INITIAL_JOBS = [];

export const FINANCIAL_METRICS = {
  totalRevenue: '€0',
  monthlyExpenses: '€0',
  netProfit: '€0',
  profitMargin: '0%',
  pendingReceivables: '€0',
  activeContracts: 0,
  averageTicket: '€0',
  expenseBreakdown: [],
  recentTransactions: []
};
