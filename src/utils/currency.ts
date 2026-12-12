export const formatCurrency = (paisaAmount: number): string => {
  const pkrAmount = (paisaAmount || 0) / 100;
  return `PKR ${pkrAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

export const parseCurrencyInput = (pkrValue: string | number): number => {
  if (typeof pkrValue === 'number') return Math.round(pkrValue * 100);
  const cleanStr = pkrValue.replace(/[^0-9.-]+/g, '');
  const parsed = parseFloat(cleanStr);
  if (isNaN(parsed)) return 0;
  return Math.round(parsed * 100);
};

export const formatCurrencyWithoutSymbol = (paisaAmount: number): string => {
  const pkrAmount = (paisaAmount || 0) / 100;
  return pkrAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};
