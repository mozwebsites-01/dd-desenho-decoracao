// Notificações por e-mail. Sem SMTP/serviço configurado, regista no servidor (não falha o pedido).
// Para ativar: defina RESEND_API_KEY e NOTIFY_EMAIL (ou adapte a outro fornecedor).
export async function notify(subject: string, body: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  const from = process.env.MAIL_FROM;
  if (!key || !to || !from) {
    console.info(`[notificação não enviada — e-mail não configurado] ${subject}`);
    return;
  }
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, text: body }),
    });
  } catch (e) {
    console.error("Falha ao enviar notificação", e);
  }
}
