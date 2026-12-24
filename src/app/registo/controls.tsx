'use client';

import { useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { changeStatus, deleteEntry } from './actions';

function Saving() {
  const { pending } = useFormStatus();
  return (
    <span role="status" className="block min-h-[1.25rem] pl-1 text-small text-muted">
      {pending && 'A guardar'}
    </span>
  );
}

export function StatusControl({ id, reference, status, options }: { id: string; reference: string; status: string; options: Array<[string, string]> }) {
  const select = useRef<HTMLSelectElement>(null);

  // On a slow connection the choice can be made before this script is ready.
  useEffect(() => {
    if (select.current && select.current.value !== status) select.current.form?.requestSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only once, when the script takes over
  }, []);

  return (
    <form action={changeStatus} autoComplete="off">
      <input type="hidden" name="id" value={id} />
      <select
        key={status}
        ref={select}
        name="status"
        defaultValue={status}
        aria-label={`Estado de ${reference}`}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="field !min-h-[2.5rem] !py-1 !pl-3 !pr-8"
      >
        {options.map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
      <Saving />
      <noscript>
        <button type="submit">Guardar</button>
      </noscript>
    </form>
  );
}

export function DeleteControl({ id, reference }: { id: string; reference: string }) {
  return (
    <form
      action={deleteEntry}
      onSubmit={(event) => {
        if (!window.confirm(`Apagar ${reference}? Não é possível recuperar.`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="min-h-[2.5rem] text-small font-semibold text-acacia-ink underline underline-offset-4">
        Apagar<span className="sr-only"> {reference}</span>
      </button>
    </form>
  );
}
