export const formatPrice = price => {
  if (!price && price !== 0) return '0';
  return price.toLocaleString('en-IN');
};
