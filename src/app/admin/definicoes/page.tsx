import { requireStaff } from "@/lib/guard";
import { getSettings } from "@/lib/site";
import { SettingsForm, type SField } from "@/components/admin/settings-form";
import { AdminTitle } from "@/components/admin/ui";

const FIELDS: SField[] = [
  { group: "Contactos", name: "phone", label: "Telefone", hint: "Formato sugerido: +258 8X XXX XXXX" },
  { group: "Contactos", name: "whatsapp", label: "WhatsApp", hint: "Apenas números. O indicativo +258 é adicionado se faltar." },
  { group: "Contactos", name: "email", label: "E-mail" },
  { group: "Contactos", name: "hours", label: "Horário de funcionamento", type: "textarea" },
  { group: "Redes sociais", name: "instagram", label: "Instagram (URL https)" },
  { group: "Redes sociais", name: "facebook", label: "Facebook (URL https)" },
  { group: "Redes sociais", name: "linkedin", label: "LinkedIn (URL https)" },
  { group: "Redes sociais", name: "pinterest", label: "Pinterest (URL https)" },
  { group: "Homepage", name: "heroTitle", label: "Título principal" },
  { group: "Homepage", name: "heroSubtitle", label: "Subtítulo", type: "textarea" },
  { group: "Homepage", name: "heroImage", label: "Imagem do banner principal", type: "image" },
  { group: "Pagamentos e entrega", name: "paymentsMpesa", label: "Aceitar M-Pesa", type: "bool", hint: "Credenciais configuradas no servidor (.env)." },
  { group: "Pagamentos e entrega", name: "paymentsEmola", label: "Aceitar e-Mola", type: "bool" },
  { group: "Pagamentos e entrega", name: "paymentsBank", label: "Aceitar transferência bancária", type: "bool" },
  { group: "Pagamentos e entrega", name: "paymentsCod", label: "Aceitar pagamento na entrega", type: "bool" },
  { group: "Pagamentos e entrega", name: "pickupEnabled", label: "Permitir levantamento na loja", type: "bool" },
  { group: "Pagamentos e entrega", name: "bankDetails", label: "Dados bancários (mostrados após encomenda)", type: "textarea" },
];

export default async function SettingsPage() {
  await requireStaff(true);
  const s = await getSettings();
  return (
    <>
      <AdminTitle title="Definições" sub="Contactos, redes sociais, homepage, pagamentos. As zonas e taxas de entrega gerem-se em Loja → Zonas de entrega." />
      <SettingsForm fields={FIELDS} values={s as unknown as Record<string, string>} scope="settings" />
    </>
  );
}
