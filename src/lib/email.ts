import type { Order } from './types';
import { formatRupiah } from './format';

export const invoiceHtml = (order: Order) => `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">
          <div style="background:#0284c7;padding:24px 32px;border-radius:8px 8px 0 0;">
            <h2 style="color:white;margin:0;">RPM Travel Curup</h2>
            <p style="color:#bae6fd;margin:6px 0 0;font-size:13px;">Faktur Tagihan — ${(order.orderNumber)}</p>
          </div>
          <div style="background:#f8fafc;padding:24px 32px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px;">
            <p style="color:#1e293b;font-size:15px;">Halo <strong>${(order.nama)}</strong>,</p>
            <p style="color:#475569;font-size:14px;">Berikut faktur tagihan perjalanan Anda.</p>
            <table style="width:100%;font-size:13px;border-collapse:collapse;margin:12px 0;">
              <tr><td style="padding:5px 0;color:#64748b;">No. Pesanan</td><td style="font-weight:700;">${(order.orderNumber)}</td></tr>
              <tr><td style="padding:5px 0;color:#64748b;">Paket</td><td>${(order.paket)}</td></tr>
              <tr><td style="padding:5px 0;color:#64748b;">Tanggal</td><td>${new Date(order.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}</td></tr>
              <tr><td style="padding:5px 0;color:#64748b;">Penumpang</td><td>${order.jumlahPax} orang</td></tr>
              <tr><td style="padding:5px 0;color:#64748b;">Metode Bayar</td><td>${order.metodePembayaran}</td></tr>
              <tr style="border-top:2px solid #0284c7;">
                <td style="padding:10px 0;color:#0284c7;font-weight:700;font-size:15px;">TOTAL</td>
                <td style="color:#0284c7;font-weight:700;font-size:15px;">${formatRupiah(order.totalHarga)}</td>
              </tr>
            </table>
            <p style="color:#94a3b8;font-size:12px;border-top:1px solid #e2e8f0;padding-top:12px;margin-top:16px;">
              RPM Travel Curup &nbsp;·&nbsp; WA: 0852-8282-8005
            </p>
          </div>
        </div>
      `;

export const ticketHtml = (order: Order) => `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;">
          <div style="background:#16a34a;padding:24px 32px;border-radius:8px 8px 0 0;">
            <h2 style="color:white;margin:0;">✓ Pembayaran Dikonfirmasi</h2>
            <p style="color:#bbf7d0;margin:6px 0 0;font-size:13px;">RPM Travel Curup</p>
          </div>
          <div style="background:#f8fafc;padding:24px 32px;border:1px solid #e2e8f0;border-top:none;border-radius:0 0 8px 8px;">
            <p style="color:#1e293b;font-size:15px;">Halo <strong>${order.nama}</strong>,</p>
            <p style="color:#475569;font-size:14px;">Pembayaran Anda telah dikonfirmasi. E-Ticket terlampir.</p>
            <div style="background:#dcfce7;border-left:4px solid #16a34a;padding:12px 16px;margin:16px 0;border-radius:0 6px 6px 0;">
              <p style="margin:0;color:#15803d;font-weight:700;">${order.paket}</p>
              <p style="margin:4px 0 0;color:#166534;font-size:13px;">
                ${new Date(order.tanggal).toLocaleDateString('id-ID',{weekday:'long',day:'2-digit',month:'long',year:'numeric'})}
                &nbsp;·&nbsp; ${order.jumlahPax} penumpang
              </p>
            </div>
            <table style="width:100%;font-size:13px;border-collapse:collapse;margin:12px 0;">
              <tr><td style="padding:5px 0;color:#64748b;">No. Pesanan</td><td style="font-weight:700;">${order.orderNumber}</td></tr>
              <tr><td style="padding:5px 0;color:#64748b;">Total Dibayar</td><td style="font-weight:700;color:#16a34a;">${formatRupiah(order.totalHarga)}</td></tr>
              <tr><td style="padding:5px 0;color:#64748b;">Metode</td><td>${order.metodePembayaran}</td></tr>
            </table>
            <p style="color:#475569;font-size:13px;">Tunjukkan e-ticket ini kepada sopir. Hadir 15 menit sebelum jadwal.</p>
            <p style="color:#94a3b8;font-size:12px;margin-top:16px;border-top:1px solid #e2e8f0;padding-top:12px;">
              RPM Travel Curup &nbsp;·&nbsp; WA: 0852-8282-8005 &nbsp;·&nbsp; rpmtravel.co.id
            </p>
          </div>
        </div>
      `;
