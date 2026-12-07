'use client';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/** A password box with an eye button to show or hide what was typed, and an optional length count. */
export function PasswordInput({
  id,
  name,
  autoComplete = 'new-password',
  minLength,
  showCount = false,
}: {
  id: string;
  name: string;
  autoComplete?: string;
  minLength?: number;
  showCount?: boolean;
}) {
  const [show, setShow] = useState(false);
  const [length, setLength] = useState(0);
  const enough = !minLength || length >= minLength;
  return (
    <>
      <span className="pw-wrap">
        <input
          id={id}
          name={name}
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={200}
          spellCheck={false}
          autoCapitalize="off"
          onChange={(e) => setLength(e.target.value.length)}
          required
        />
        <button
          type="button"
          className="pw-eye"
          onClick={() => setShow(!show)}
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          aria-controls={id}
        >
          {show ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
        </button>
      </span>
      {showCount && minLength && (
        <small className={`pw-count ${enough ? 'ok' : ''}`} aria-live="polite">
          {length} {length === 1 ? 'character' : 'characters'}
          {enough ? ' · long enough' : ` · needs at least ${minLength}`}
        </small>
      )}
    </>
  );
}
