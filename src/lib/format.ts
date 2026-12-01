export function formatMZN(value: number) {
  return `${new Intl.NumberFormat("pt-MZ", { maximumFractionDigits: 0 }).format(value)} MT`;
}
export function formatDate(d: Date | string) {
  return new Intl.DateTimeFormat("pt-MZ", { day: "2-digit", month: "long", year: "numeric" }).format(new Date(d));
}
export function slugify(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
export function lines(s?: string | null) {
  return (s ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
}
export const ORDER_STATUS: Record<string, string> = {
  PENDING: "Pendente", CONFIRMED: "Confirmada", PREPARING: "Em preparação",
  SHIPPED: "Em entrega", DELIVERED: "Entregue", CANCELLED: "Cancelada",
};
export const PAYMENT_STATUS: Record<string, string> = {
  PENDING: "Pendente", AWAITING_CONFIRMATION: "A aguardar confirmação", PAID: "Pago", FAILED: "Falhou", REFUNDED: "Reembolsado",
};
export const PAYMENT_LABEL: Record<string, string> = {
  MPESA: "M-Pesa", EMOLA: "e-Mola", BANK_TRANSFER: "Transferência bancária",
  CASH_ON_DELIVERY: "Pagamento na entrega", WHATSAPP: "Finalizar pelo WhatsApp",
};
