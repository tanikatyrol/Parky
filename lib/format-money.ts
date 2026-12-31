/** Ringgit, the way a Malaysian driver writes it. */
export function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-MY", {
    style: "currency",
    currency: "MYR",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}
