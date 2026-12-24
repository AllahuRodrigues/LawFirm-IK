import { maputoTime } from '@/server/email';
import { everything } from '@/server/register';
import { signedIn } from '@/server/session';

export const dynamic = 'force-dynamic';

/** A text that starts like a formula would run in Excel, so it is marked as text. */
const cell = (value: unknown) => {
  const text = String(value ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replaceAll('"', '""')}"`;
};

export async function GET(request: Request) {
  if (!(await signedIn())) return Response.redirect(new URL('/registo', request.url), 303);
  const header = ['Referência', 'Data (Maputo)', 'Origem', 'Estado', 'Língua', 'Página', 'Nome', 'Email', 'Telefone', 'Pedido'];
  const rows = (await everything()).map((row) => [
    row.reference,
    maputoTime(new Date(row.created_at)),
    row.channel,
    row.status,
    row.locale,
    row.page,
    row.name,
    row.email,
    row.phone,
    row.details.map(([label, value]) => `${label}: ${value}`).join('; '),
  ]);
  // The first character tells Excel that the file is UTF-8.
  const csv = `\uFEFF${[header, ...rows].map((row) => row.map(cell).join(';')).join('\r\n')}`;
  return new Response(csv, {
    headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="pedidos-do-site.csv"', 'Cache-Control': 'no-store' },
  });
}
