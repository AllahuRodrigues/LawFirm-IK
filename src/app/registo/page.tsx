import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Mark } from '@/components/mark';
import { site, whatsappUrl } from '@/lib/site';
import { tidy } from '@/server/db';
import { maputoTime, whatsappDigits } from '@/server/email';
import { lastMonth, list, type Channel, type Enquiry, type Status } from '@/server/register';
import { registerPassword, signedIn } from '@/server/session';
import { login, logout } from './actions';
import { DeleteControl, StatusControl } from './controls';

export const dynamic = 'force-dynamic';

const statusNames: Record<Status, string> = { new: 'Novo', answered: 'Respondido', won: 'Cliente', lost: 'Não avançou', spam: 'Falso' };
const channelNames: Record<Channel, string> = { consultation: 'Consultas', message: 'Mensagens', internship: 'Candidaturas', whatsapp: 'WhatsApp', phone: 'Telefone', email: 'Email' };
const loginErrors: Record<string, string> = {
  errada: 'Palavra-passe errada.',
  limite: 'Demasiadas tentativas. Espere 15 minutos.',
};

/** For the company only, in Portuguese. Without a database and a password this address is a 404. */
export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!registerPassword()) notFound();
  const params = await searchParams;
  const read = (key: string) => (typeof params[key] === 'string' ? params[key] : '');
  if (!(await signedIn())) return <Login error={loginErrors[read('erro')]} />;

  await tidy();
  const clicks = read('ver') === 'ligacoes';
  const search = read('q').trim().slice(0, 100);
  const page = Math.min(Math.max(Math.trunc(Number(read('pagina'))) || 0, 0), 10_000);
  const [{ rows, more }, totals] = await Promise.all([list({ clicks, search, page }), lastMonth()]);
  const address = (next: { clicks?: boolean; page?: number }) => {
    const query = new URLSearchParams();
    if (next.clicks ?? clicks) query.set('ver', 'ligacoes');
    if (search) query.set('q', search);
    if (next.page) query.set('pagina', String(next.page));
    return `/registo${query.size ? `?${query}` : ''}`;
  };

  return (
    <main className="page pb-20">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-5">
        <h1 className="flex items-center gap-4 text-title">
          <Mark className="h-10 w-auto" />
          Registo de pedidos
        </h1>
        <div className="flex flex-wrap items-center gap-6">
          <a href="/registo/exportar" download className="link">
            Descarregar em CSV
          </a>
          <form action={logout}>
            <button type="submit" className="link">
              Sair
            </button>
          </form>
        </div>
      </header>

      <section aria-label="Últimos 30 dias" className="py-8">
        <p className="text-muted">Contactos vindos do site nos últimos 30 dias</p>
        <dl className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {(Object.keys(channelNames) as Channel[]).map((channel) => (
            <div key={channel} className="flex flex-col-reverse border-t border-acacia pt-3">
              <dt className="text-small text-muted">{channelNames[channel]}</dt>
              <dd className="numeric text-title">{totals[channel]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="flex flex-wrap items-end justify-between gap-5 border-t border-line pt-6">
        <nav aria-label="Tipo de contacto" className="flex gap-6">
          <Tab href={address({ clicks: false })} current={!clicks}>
            Pedidos
          </Tab>
          <Tab href={address({ clicks: true })} current={clicks}>
            Ligações abertas
          </Tab>
        </nav>
        <form action="/registo" className="flex items-end gap-3">
          {clicks && <input type="hidden" name="ver" value="ligacoes" />}
          <div>
            <label htmlFor="q" className="block text-small text-muted">
              Referência, nome ou contacto
            </label>
            <input id="q" name="q" type="search" defaultValue={search} className="field !min-h-[2.75rem]" />
          </div>
          <button type="submit" className="btn btn-line !min-h-[2.75rem] !px-5">
            Procurar
          </button>
        </form>
      </div>
      {clicks && (
        <p className="mt-4 prose-width text-small text-muted">
          Cada linha é uma ligação de WhatsApp, telefone ou email que alguém abriu no site. A referência segue na mensagem de WhatsApp e no assunto do email.
        </p>
      )}

      {rows.length === 0 ? (
        <p className="py-16 text-muted">{search ? 'Nada encontrado.' : 'Ainda não há registos.'}</p>
      ) : (
        <ul className="mt-6 border-b border-line">
          {rows.map((row) => (
            <Entry key={row.id} row={row} />
          ))}
        </ul>
      )}
      <nav aria-label="Páginas" className="mt-6 flex gap-6">
        {page > 0 && (
          <Link href={address({ page: page - 1 })} className="link">
            Mais recentes
          </Link>
        )}
        {more && (
          <Link href={address({ page: page + 1 })} className="link">
            Mais antigos
          </Link>
        )}
      </nav>
      <p className="mt-10 prose-width text-small text-muted">Cada registo é apagado ao fim de {site.retentionMonths} meses, como diz a página de privacidade do site.</p>
    </main>
  );
}

function Tab({ href, current, children }: { href: string; current: boolean; children: string }) {
  return (
    <Link href={href} aria-current={current ? 'page' : undefined} className={`inline-flex min-h-[2.75rem] items-center border-b-2 text-sub ${current ? 'border-acacia' : 'border-transparent text-muted'}`}>
      {children}
    </Link>
  );
}

function Entry({ row }: { row: Enquiry }) {
  const digits = whatsappDigits(row.phone);
  const greeting = row.locale === 'pt' ? `Bom dia, ${row.name}. Sobre o seu pedido ${row.reference}:` : `Hello ${row.name}. About your enquiry ${row.reference}:`;
  return (
    <li className="grid gap-x-8 gap-y-4 border-t border-line py-6 lg:grid-cols-12">
      <div className="lg:col-span-3">
        <p className="numeric text-sub">{row.reference}</p>
        <p className="text-small text-muted">
          {maputoTime(new Date(row.created_at))}, {channelNames[row.channel]}, {row.locale === 'pt' ? 'português' : 'inglês'}
        </p>
        <p className="break-words text-small text-muted">{row.page}</p>
        {row.delivered === false && <p className="mt-2 text-small font-semibold text-acacia-ink">O email não chegou à caixa do escritório.</p>}
      </div>
      <div className="min-w-0 lg:col-span-6">
        {row.name && <p className="font-semibold">{row.name}</p>}
        {(row.email || row.phone) && (
          <p className="mt-1 flex flex-wrap gap-x-5">
            {row.email && (
              <a href={`mailto:${encodeURIComponent(row.email)}?subject=${encodeURIComponent(row.reference)}`} className="link break-all">
                {row.email}
              </a>
            )}
            {row.phone && (
              <a href={digits ? whatsappUrl(greeting, digits) : `tel:${row.phone.replace(/[^\d+]/g, '')}`} target={digits ? '_blank' : undefined} rel="noopener noreferrer" className="link">
                {row.phone}
                {digits && ' (WhatsApp)'}
              </a>
            )}
          </p>
        )}
        <dl className="mt-3 grid gap-x-6 text-small sm:grid-cols-[11rem_minmax(0,1fr)]">
          {row.details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted">{label}</dt>
              <dd className="mb-1 whitespace-pre-wrap break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex items-start gap-5 lg:col-span-3 lg:justify-end">
        <StatusControl id={row.id} reference={row.reference} status={row.status} options={Object.entries(statusNames)} />
        <DeleteControl id={row.id} reference={row.reference} />
      </div>
    </li>
  );
}

function Login({ error }: { error?: string }) {
  return (
    <main className="mx-auto flex min-h-[100svh] w-full max-w-[24rem] flex-col justify-center px-5 py-16">
      <Mark className="h-14 w-auto self-start " />
      <h1 className="mt-6 text-title">Registo de pedidos</h1>
      <p className="mt-2 text-muted">Reservado à I.K Advogados.</p>
      <form action={login} className="mt-8">
        <label htmlFor="password" className="mb-1.5 block font-semibold">
          Palavra-passe
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required aria-invalid={error ? true : undefined} aria-describedby={error ? 'login-error' : undefined} className="field" />
        {error && (
          <p id="login-error" role="alert" className="mt-2 font-semibold text-acacia-ink">
            {error}
          </p>
        )}
        <button type="submit" className="btn mt-6 w-full">
          Entrar
        </button>
      </form>
    </main>
  );
}
