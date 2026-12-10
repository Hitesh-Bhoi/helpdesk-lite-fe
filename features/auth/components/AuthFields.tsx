"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

const inputClass = (hasError: boolean) => `mt-2 block w-full rounded-xl border bg-white px-4 py-3 text-sm text-[#16263b] outline-none transition placeholder:text-[#65758b] focus:border-[#0f766e] focus:ring-4 focus:ring-[#0f766e]/10 ${hasError ? "border-[#c2413b]" : "border-[#dce4ee]"}`;

export function FormField({ id, label, type = "text", autoComplete, placeholder, value, error, onChange }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-[#26384e]">{label}</label>
      <input id={id} name={id} type={type} autoComplete={autoComplete} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={inputClass(Boolean(error))} />
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-[#b42318]">{error}</p>}
    </div>
  );
}

export function PasswordField({ id, label, autoComplete, placeholder = "Enter your password", value, error, onChange }: Omit<FormFieldProps, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-[#26384e]">{label}</label>
      <div className="relative mt-2">
        <input id={id} name={id} type={visible ? "text" : "password"} autoComplete={autoComplete} placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={`${inputClass(Boolean(error))} mt-0 pr-12`} />
        <button type="button" onClick={() => setVisible((current) => !current)} aria-label={visible ? "Hide password" : "Show password"} aria-pressed={visible} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-[#65758b] hover:text-[#16263b] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0f766e]">
          {visible ? <EyeOff aria-hidden="true" size={18} /> : <Eye aria-hidden="true" size={18} />}
        </button>
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-[#b42318]">{error}</p>}
    </div>
  );
}
