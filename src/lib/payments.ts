// Arquitetura de pagamentos configurável.
// Nenhum pagamento é dado como concluído sem confirmação real do fornecedor.
// Sem credenciais, os métodos eletrónicos ficam em estado "A aguardar confirmação"
// e a equipa confirma manualmente no painel.

export type PaymentInit = {
  status: "PENDING" | "AWAITING_CONFIRMATION";
  instructions: string;
  reference?: string;
};

interface PaymentProvider {
  id: string;
  configured(): boolean;
  initiate(input: { orderNumber: string; amount: number; phone: string }): Promise<PaymentInit>;
}

const mpesa: PaymentProvider = {
  id: "MPESA",
  configured: () => Boolean(process.env.MPESA_API_KEY && process.env.MPESA_PUBLIC_KEY && process.env.MPESA_SERVICE_PROVIDER_CODE),
  async initiate({ orderNumber }) {
    if (!this.configured()) {
      return {
        status: "AWAITING_CONFIRMATION",
        instructions: `O pagamento M-Pesa automático ainda não está ativo. A nossa equipa irá contactá-lo para concluir o pagamento da encomenda ${orderNumber}.`,
      };
    }
    // TODO(integração): pedido C2B à API M-Pesa (Vodacom) usando MPESA_API_HOST
    // (sandbox: api.sandbox.vm.co.mz). Só marcar como PAID após callback/confirmação.
    return { status: "AWAITING_CONFIRMATION", instructions: "Confirme o pedido de pagamento no seu telemóvel." };
  },
};

const emola: PaymentProvider = {
  id: "EMOLA",
  configured: () => Boolean(process.env.EMOLA_API_KEY && process.env.EMOLA_MERCHANT_ID),
  async initiate({ orderNumber }) {
    if (!this.configured()) {
      return {
        status: "AWAITING_CONFIRMATION",
        instructions: `O pagamento e-Mola automático ainda não está ativo. Entraremos em contacto para concluir o pagamento da encomenda ${orderNumber}.`,
      };
    }
    // TODO(integração): API e-Mola (Movitel) em ambiente de testes.
    return { status: "AWAITING_CONFIRMATION", instructions: "Confirme o pedido de pagamento no seu telemóvel." };
  },
};

const simple = (id: string, text: (n: string, a: number) => string): PaymentProvider => ({
  id, configured: () => true,
  async initiate({ orderNumber, amount }) {
    return { status: "PENDING", instructions: text(orderNumber, amount) };
  },
});

const providers: Record<string, PaymentProvider> = {
  MPESA: mpesa,
  EMOLA: emola,
  BANK_TRANSFER: simple("BANK_TRANSFER", (n) =>
    `Efetue a transferência indicando a referência ${n}. Os dados bancários serão enviados pela nossa equipa ou estão indicados abaixo, quando configurados.`),
  CASH_ON_DELIVERY: simple("CASH_ON_DELIVERY", () => "Pagará no momento da entrega. A nossa equipa confirmará a data consigo."),
  WHATSAPP: simple("WHATSAPP", (n) => `Conclua a encomenda ${n} através do WhatsApp; confirmaremos disponibilidade, entrega e pagamento.`),
};

export function getProvider(id: string) {
  const p = providers[id];
  if (!p) throw new Error("Método de pagamento inválido");
  return p;
}
