export const formatCurrency = (value, language = 'tr', currency = 'TRY') =>
  Number(value || 0).toLocaleString(language === 'tr' ? 'tr-TR' : 'en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export default formatCurrency;
