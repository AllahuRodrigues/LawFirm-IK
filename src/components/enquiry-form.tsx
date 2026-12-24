'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import type { Content } from '@/content';
import { cx } from '@/lib/cx';
import { areaOptions, describeEnquiry, emptyEnquiry, formSteps, languageKeys, maxLength, modeKeys, periodKeys, validateEnquiry, type EnquiryErrors, type EnquiryField, type EnquiryValues, type Kind } from '@/lib/enquiry';
import { maputoDay } from '@/lib/hours';
import { languageTag, type AreaKey, type Locale } from '@/lib/routes';
import { site, whatsappUrl } from '@/lib/site';
import { Icon } from './icons';
import { AreaScreen, AreaSign } from './screen';

interface EnquiryFormProps {
  kind: Kind;
  locale: Locale;
  text: Content['form'];
  /** Only the names are needed here, not the whole text of every area. */
  areaNames: Record<AreaKey, string>;
  privacyHref: string;
  noDocuments: string;
  newTab: string;
}

type Status = { kind: 'editing' | 'sending' | 'failed' | 'limited' } | { kind: 'sent'; reference: string };
interface Reply {
  ok: boolean;
  code?: string;
  reference?: string;
  errors?: EnquiryErrors;
}
interface Pass {
  token: string;
  at: number;
}

/** The API refuses a pass younger than three seconds and older than two hours. */
const PASS_WAIT = 3_200;
const PASS_LIFE = 100 * 60_000;
/** On a connection that hangs, say so instead of sending for ever. */
const patience = () => AbortSignal.timeout(30_000);

async function getPass(): Promise<Pass> {
  const response = await fetch('/api/contact', { cache: 'no-store', signal: patience() });
  if (!response.ok) throw new Error('No pass');
  const { token } = (await response.json()) as { token: string };
  return { token, at: Date.now() };
}

const isOld = (pass: Pass) => Date.now() - pass.at > PASS_LIFE;
const ready = (pass: Pass) => new Promise((resolve) => setTimeout(resolve, Math.max(0, PASS_WAIT - (Date.now() - pass.at))));

export function EnquiryForm({ kind, locale, text, areaNames, privacyHref, noDocuments, newTab }: EnquiryFormProps) {
  const steps = formSteps[kind];
  const last = steps.length - 1;
  const [values, setValues] = useState<EnquiryValues>({ ...emptyEnquiry, language: locale });
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [status, setStatus] = useState<Status>({ kind: 'editing' });
  const [step, setStep] = useState(0);
  const pass = useRef<Pass | null>(null);
  const summary = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const trap = useRef<HTMLInputElement>(null);

  // Area pages link here with ?area=…
  useEffect(() => {
    const area = new URLSearchParams(window.location.search).get('area') ?? '';
    // The address is only known in the browser, after the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if ((areaOptions as readonly string[]).includes(area)) setValues((current) => ({ ...current, area }));
    getPass().then(
      (fresh) => (pass.current = fresh),
      () => {}, // Asked for again when the form is sent.
    );
  }, []);

  useEffect(() => {
    if (status.kind !== 'editing' && status.kind !== 'sending') outcome.current?.focus();
  }, [status]);

  const set = (field: EnquiryField, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    // Once a field has been marked wrong, tell the person as soon as it is right.
    if (Object.keys(errors).length > 0) {
      const now = validateEnquiry(kind, next);
      setErrors((shown) => Object.fromEntries(Object.entries(shown).filter(([key]) => key !== field || key in now)) as EnquiryErrors);
    }
  };

  const goTo = (next: number) => {
    setStep(next);
    setErrors({});
    setStatus({ kind: 'editing' });
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: 'nearest' });
    });
  };

  /** Shows the mistakes of the first step that has any. */
  const show = (found: EnquiryErrors) => {
    const first = steps.findIndex((fields) => fields.some((field) => found[field]));
    setStep(Math.max(first, 0));
    setErrors(found);
    setStatus({ kind: 'editing' });
    requestAnimationFrame(() => summary.current?.focus());
  };

  const send = async (retry = true): Promise<Reply> => {
    let current = pass.current;
    if (!current || isOld(current)) current = await getPass();
    pass.current = null;
    await ready(current);
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, kind, locale, website: trap.current?.value, token: current.token }),
      signal: patience(),
    });
    const reply = (await response.json()) as Reply;
    return reply.code === 'expired' && retry ? send(false) : reply;
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status.kind === 'sending') return;
    const all = validateEnquiry(kind, values);
    const found = Object.fromEntries(Object.entries(all).filter(([field]) => step === last || steps[step].includes(field as EnquiryField))) as EnquiryErrors;
    if (Object.keys(found).length > 0) return show(found);
    if (step < last) return goTo(step + 1);

    setStatus({ kind: 'sending' });
    try {
      const reply = await send();
      if (reply.ok && reply.reference) setStatus({ kind: 'sent', reference: reply.reference });
      else if (reply.errors) show(reply.errors);
      else setStatus({ kind: reply.code === 'limited' ? 'limited' : 'failed' });
    } catch {
      setStatus({ kind: 'failed' });
    }
  };

  const areas = { items: Object.fromEntries(Object.entries(areaNames).map(([key, name]) => [key, { name }])) } as unknown as Content['areas'];
  const rows = describeEnquiry(kind, values, { form: text, areas }, languageTag[locale]);

  if (status.kind === 'sent') {
    const message = [text.whatsappGreeting, `${text.reference}: ${status.reference}`].join('\n');
    return (
      <div ref={outcome} tabIndex={-1} className="grid max-w-[52rem] gap-8 outline-none sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-12">
        <div className="settle h-40 w-40">
          <AreaScreen area="arbitration" columns={2} rows={2} red={['1,0']} />
        </div>
        <div>
          <h2 className="text-title">{text.sent[kind].title}</h2>
          <p className="numeric mt-3 text-sub font-semibold text-acacia-ink">{status.reference}</p>
          <p className="prose-width mt-5">{text.sent[kind].text}</p>
          <p className="prose-width mt-2 text-muted">{text.sentKeep}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className="btn">
              {text.viaWhatsapp}
              <span className="sr-only">({newTab})</span>
            </a>
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                setValues({ ...emptyEnquiry, language: locale });
                setErrors({});
                setStep(0);
                setStatus({ kind: 'editing' });
                getPass().then((fresh) => (pass.current = fresh), () => {});
              }}
            >
              {text.another}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const listed = steps.flat().filter((field) => errors[field]);
  const input = (field: EnquiryField, hint?: boolean) => ({
    id: field,
    name: field,
    value: values[field],
    maxLength: maxLength[field],
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': cx(hint && `${field}-hint`, errors[field] && `${field}-error`) || undefined,
    onChange: (event: { target: { value: string } }) => set(field, event.target.value),
    className: 'field',
  });
  const wrap = (field: EnquiryField, label: string, control: ReactNode, options: { hint?: string; optional?: boolean; className?: string } = {}) => (
    <div className={options.className}>
      <label htmlFor={field} className="mb-1.5 block font-semibold">
        {label}
        {options.optional && <span className="font-normal text-muted"> ({text.optional})</span>}
      </label>
      {options.hint && (
        <p id={`${field}-hint`} className="-mt-1 mb-2 text-small text-muted">
          {options.hint}
        </p>
      )}
      {control}
      <FieldError id={`${field}-error`} message={errors[field] && text.errors[errors[field]]} />
    </div>
  );
  /** Radio buttons drawn as openings. `lines` puts a second line under the name. */
  const choices = (field: EnquiryField, legend: string, options: Array<{ key: string; name: string; hint?: string; sign?: AreaKey }>, columns: string) => (
    <fieldset aria-describedby={errors[field] ? `${field}-error` : undefined}>
      <legend className="mb-3 font-semibold">{legend}</legend>
      <div className={cx('grid gap-2.5', columns)}>
        {options.map(({ key, name, hint, sign }, index) => (
          <label key={key} className="choice">
            <input type="radio" id={index === 0 ? field : undefined} name={field} value={key} checked={values[field] === key} onChange={() => set(field, key)} className="sr-only" />
            {sign && <AreaSign area={sign} className="!h-11 !w-11" />}
            <span className="min-w-0">
              <span className={cx('block', hint && 'font-semibold')}>{name}</span>
              {hint && <span className="mt-0.5 block text-small text-muted">{hint}</span>}
            </span>
            <span className="tick" aria-hidden="true" />
          </label>
        ))}
      </div>
      <FieldError id={`${field}-error`} message={errors[field] && text.errors[errors[field]]} />
    </fieldset>
  );

  const contact = (
    <>
      {wrap('name', text.name, <input type="text" autoComplete="name" {...input('name')} />)}
      <p className="-mb-4 text-muted">{text.contactHint}</p>
      <div className="grid items-end gap-6 sm:grid-cols-2">
        {wrap('email', text.email, <input type="email" autoComplete="email" spellCheck={false} {...input('email')} />, { className: 'self-end' })}
        {wrap('phone', text.phone, <input type="tel" autoComplete="tel" {...input('phone', true)} />, { hint: text.phoneHint })}
      </div>
      {kind === 'consultation' && wrap('place', text.place, <input type="text" {...input('place')} />, { optional: true })}
      {kind === 'internship' && wrap('degree', text.degree, <input type="text" {...input('degree')} />)}
      {wrap('matter', text.matter[kind], <textarea rows={5} {...input('matter', true)} />, {
        hint: kind === 'internship' ? text.internshipHint : text.matterHint,
        optional: kind === 'consultation',
      })}
    </>
  );

  return (
    <div className={cx('grid gap-x-16 gap-y-12', kind === 'consultation' && 'lg:grid-cols-12')}>
      <form noValidate onSubmit={submit} className="relative min-w-0 lg:col-span-7">
        <noscript>
          <p className="mb-6 border-l-4 border-acacia pl-4">
            {text.noscript} {site.phone.display}, {site.email}
          </p>
        </noscript>
        {last > 0 && (
          <>
            <ol className="grid grid-cols-3 gap-2 sm:gap-4">
              {text.steps.map((name, index) => (
                <li key={name} aria-current={index === step ? 'step' : undefined} className="step" data-state={index < step ? 'done' : index === step ? 'now' : 'next'}>
                  {index < step ? (
                    <button type="button" onClick={() => goTo(index)} className="link text-left">
                      {name}
                    </button>
                  ) : (
                    name
                  )}
                </li>
              ))}
            </ol>
            <p className="mt-10 text-small text-muted">{text.stepOf.replace('{n}', String(step + 1)).replace('{total}', String(steps.length))}</p>
            <h2 ref={heading} tabIndex={-1} id="step-title" className="mt-1 scroll-mt-28 text-title outline-none">
              {text.steps[step]}
            </h2>
          </>
        )}

        {listed.length > 0 && (
          <div ref={summary} tabIndex={-1} role="alert" className="mt-6 border-2 border-acacia-ink bg-lit p-5">
            <p className="font-semibold text-acacia-ink">{text.errorsTitle}</p>
            <ul className="mt-2 grid gap-1">
              {listed.map((field) => (
                <li key={field}>
                  <a
                    href={`#${field}`}
                    className="link"
                    onClick={(event) => {
                      event.preventDefault();
                      document.getElementById(field)?.focus();
                    }}
                  >
                    {text.errors[errors[field]!]}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div key={step} {...(last > 0 && { role: 'group', 'aria-labelledby': 'step-title' })} className={cx('grid gap-8', last > 0 && 'settle mt-8', listed.length > 0 && 'mt-8')}>
          {kind !== 'consultation' && contact}
          {kind === 'consultation' && step === 0 && (
            <>
              {choices('area', text.area, [...Object.entries(areaNames).map(([key, name]) => ({ key, name, sign: key as AreaKey })), { key: 'unsure', name: text.areaUnsure }], 'sm:grid-cols-2')}
              {choices('mode', text.mode, modeKeys.map((key) => ({ key, ...text.modes[key] })), 'sm:grid-cols-2')}
            </>
          )}
          {kind === 'consultation' && step === 1 && (
            <>
              {wrap('date', text.date, <input type="date" min={maputoDay(new Date())} {...input('date', true)} className="field max-w-[16rem]" />, { hint: text.dateHint, optional: true })}
              {choices('period', text.period, periodKeys.map((key) => ({ key, name: text.periods[key] })), 'sm:grid-cols-3')}
              {choices('language', text.language, languageKeys.map((key) => ({ key, name: text.languages[key] })), 'sm:grid-cols-3')}
            </>
          )}
          {kind === 'consultation' && step === 2 && contact}
        </div>

        {/* Left empty by people, filled in by most spam scripts. */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label htmlFor="website">Website</label>
          <input ref={trap} id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        {(status.kind === 'failed' || status.kind === 'limited') && (
          <div ref={outcome} tabIndex={-1} role="alert" className="mt-8 flex gap-3 border-2 border-acacia-ink bg-lit p-5">
            <Icon name="alert" size={24} className="text-acacia-ink" />
            <p>
              {text[status.kind]}{' '}
              <a href={`tel:${site.phone.e164}`} className="link whitespace-nowrap">
                {site.phone.display}
              </a>
            </p>
          </div>
        )}

        {step === last && <p className="prose-width mt-8 border-l-4 border-acacia pl-4">{kind === 'internship' ? noDocuments : `${noDocuments} ${text.relationship}`}</p>}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button type="submit" aria-disabled={status.kind === 'sending'} className="btn min-w-[11rem]">
            <span>{step < last ? text.next : status.kind === 'sending' ? text.sending : text.submit[kind]}</span>
          </button>
          {step > 0 && (
            <button type="button" className="btn btn-line" onClick={() => goTo(step - 1)}>
              {text.back}
            </button>
          )}
        </div>
        <p className="prose-width mt-6 text-small text-muted">
          {text.privacy}{' '}
          <Link href={privacyHref} className="link">
            {text.privacyLink}
          </Link>
        </p>
      </form>

      {kind === 'consultation' && (
        <aside aria-label={text.summary} className={cx(step !== last && 'hidden', 'lg:col-span-5 lg:block')}>
          <div className="sticky top-24">
            <div className="h-32">
              <AreaScreen key={values.area} still area={values.area && values.area !== 'unsure' ? (values.area as AreaKey) : 'commercial'} columns={8} rows={2} red={values.area ? ['6,0', '3,1'] : []} fit="xMinYMin slice" />
            </div>
            <div className="bg-lit px-6 pb-3 pt-5">
              <h2 className="text-sub">{text.summary}</h2>
              <dl className="mt-3">
                {rows.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-2 gap-4 border-t border-line py-3">
                    <dt className="text-small text-muted">{label}</dt>
                    <dd>
                      {value ? (
                        <span key={value} className="settle block break-words">
                          {value}
                        </span>
                      ) : (
                        <span className="text-small text-muted">{text.summaryEmpty}</span>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 font-semibold text-acacia-ink">
      <Icon name="alert" className="mt-1" />
      {message}
    </p>
  );
}
