import { z } from "zod";

const phone = z.string().trim().min(9, "Indique um número de telefone válido").max(20)
  .regex(/^[+\d\s()-]+$/, "Indique um número de telefone válido");

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Indique o seu nome").max(120),
  email: z.string().trim().email("E-mail inválido").max(160),
  phone: phone.optional().or(z.literal("")),
  subject: z.string().trim().min(2, "Indique o assunto").max(160),
  message: z.string().trim().min(10, "A mensagem é demasiado curta").max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export const quoteSchema = z.object({
  name: z.string().trim().min(2, "Indique o seu nome").max(120),
  phone,
  email: z.string().trim().email("E-mail inválido").max(160),
  service: z.string().trim().min(2, "Escolha o tipo de serviço").max(120),
  propertyType: z.string().trim().min(2, "Escolha o tipo de imóvel").max(120),
  location: z.string().trim().min(2, "Indique a localização").max(160),
  budget: z.string().trim().max(80).optional(),
  description: z.string().trim().min(20, "Descreva o projeto com um pouco mais de detalhe").max(5000),
  website: z.string().max(0).optional(),
});

export const newsletterSchema = z.object({ email: z.string().trim().email("E-mail inválido").max(160) });

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Indique o seu nome").max(120),
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  phone: phone.optional().or(z.literal("")),
  password: z.string().min(8, "A palavra-passe deve ter pelo menos 8 caracteres").max(128)
    .regex(/[A-Za-z]/, "Inclua pelo menos uma letra").regex(/\d/, "Inclua pelo menos um número"),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional().nullable(),
  quantity: z.number().int().min(1).max(99),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(3, "Indique o nome completo").max(120),
  phone,
  email: z.string().trim().email("E-mail inválido"),
  province: z.string().trim().min(2, "Escolha a província"),
  city: z.string().trim().min(2, "Indique a cidade ou distrito").max(120),
  neighborhood: z.string().trim().min(2, "Indique o bairro").max(120),
  address: z.string().trim().min(3, "Indique o endereço").max(240),
  reference: z.string().trim().max(240).optional(),
  deliveryMethod: z.enum(["DELIVERY", "PICKUP"]),
  deliveryZoneId: z.string().optional(),
  paymentMethod: z.enum(["MPESA", "EMOLA", "BANK_TRANSFER", "CASH_ON_DELIVERY", "WHATSAPP"]),
  notes: z.string().trim().max(1000).optional(),
  couponCode: z.string().trim().max(40).optional(),
  items: z.array(cartItemSchema).min(1, "O carrinho está vazio").max(50),
});

export const PROVINCES = [
  "Maputo Cidade", "Maputo Província", "Gaza", "Inhambane", "Sofala", "Manica",
  "Tete", "Zambézia", "Nampula", "Niassa", "Cabo Delgado",
];
