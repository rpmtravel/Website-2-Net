import { createHmac, timingSafeEqual } from 'crypto';
import { createElement } from 'react';
import { renderToBuffer } from '@react-pdf/renderer';
import { Resend } from 'resend';
import { InvoiceDocument, TicketDocument } from '@/lib/pdf';
import { invoiceHtml, ticketHtml } from '@/lib/email';
import type { Order, TicketVerification } from '@/lib/types';

export const runtime = 'nodejs';

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function validSignature(secret: string, ts: string, body: string, sig: string) {
  if (!/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(`${ts}.${body}`).digest('hex'));
  const got = Buffer.from(sig);
  return got.length === expected.length && timingSafeEqual(got, expected);
}

export async function POST(req: Request) {
  const secret = process.env.PDF_SERVICE_SECRET ?? '';
    if (secret.length < 32 || !process.env.RESEND_API_KEY) return fail(500, `Website 2: rahasia ${secret.length < 32 ? 'KOSONG/KURANG' : 'ok'}, kunci Resend ${process.env.RESEND_API_KEY ? 'ok' : 'KOSONG'}`);
  const body = await req.text();
  if (body.length > 50_000) return fail(413, 'Data terlalu besar');
  if (!validSignature(secret, req.headers.get('x-timestamp') ?? '', body, req.headers.get('x-signature') ?? ''))
    return fail(401, 'Tanda tangan tidak valid');

  let data: { type: 'invoice' | 'ticket'; order: Order; verification?: TicketVerification | null };
  try { data = JSON.parse(body); } catch { return fail(400, 'JSON tidak valid'); }
  const { type, order, verification } = data;
  if ((type !== 'invoice' && type !== 'ticket') || !order?.id || !order.orderNumber || !order.email)
    return fail(422, 'Data pesanan tidak lengkap');
  if (type === 'ticket' && order.status !== 'PAID') return fail(422, 'Order belum lunas');

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const element: any = type === 'ticket'
      ? createElement(TicketDocument, { order, verification })
      : createElement(InvoiceDocument, { order });
    const pdf = await renderToBuffer(element);

    const safe = Object.fromEntries(
      Object.entries(order).map(([k, v]) => [k, typeof v === 'string' ? esc(v) : v]),
    ) as unknown as Order;

    const { data: sent, error } = await new Resend(process.env.RESEND_API_KEY).emails.send(
      {
        from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
        to: [order.email],
        subject: type === 'ticket'
          ? `E-Ticket ${order.orderNumber} – RPM Travel Curup ✓ LUNAS`
          : `Faktur Tagihan ${order.orderNumber} – RPM Travel Curup`,
        html: type === 'ticket' ? ticketHtml(safe) : invoiceHtml(safe),
        attachments: [{ filename: `${type === 'ticket' ? 'E-Ticket' : 'Faktur'}-${order.orderNumber}.pdf`, content: pdf }],
      },
      // cegah email dobel bila tombol diklik dua kali dalam menit yang sama
      { idempotencyKey: `${type}:${order.id}:${Math.floor(Date.now() / 60_000)}` },
    );
    if (error) return fail(502, `Resend error: ${error.message}`);
    return Response.json({ ok: true, emailId: sent?.id });
  } catch (e) {
    console.error('[send]', order.orderNumber, e);
    return fail(500, 'Gagal membuat atau mengirim PDF');
  }
}
