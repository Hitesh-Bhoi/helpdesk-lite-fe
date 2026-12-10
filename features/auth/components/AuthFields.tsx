"use client";

import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FormFieldProps {
  id: string;
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  value: string;
  error?: string;
  icon?: ReactNode;
  appearance?: "default" | "signup";
  onChange: (value: string) => void;
}

const inputClass = (hasError: boolean, appearance: "default" | "signup") =>
  `${appearance === "signup" ? "mt-1.5 rounded-lg px-4 py-2.5 text-base focus:border-[#145be6] focus:ring-[#145be6]/10" : "mt-2 rounded-xl px-4 py-3 text-sm focus:border-[#0f766e] focus:ring-[#0f766e]/10"} block w-full border bg-white text-[#16263b] outline-none transition placeholder:text-[#65758b] focus:ring-4 ${hasError ? "border-[#c2413b]" : appearance === "signup" ? "border-[#c5d1e2]" : "border-[#dce4ee]"}`;

// This component represents a label for a form field. It accepts props for the field's id, label text, an optional icon, and the appearance style. The label is associated with the input field via the htmlFor attribute, ensuring accessibility. The appearance prop allows for different styling based on the context in which the label is used (e.g., default or signup form).
function FieldLabel({
  id,
  label,
  icon,
  appearance,
}: {
  id: string;
  label: string;
  icon?: ReactNode;
  appearance: "default" | "signup";
}) {
  return (
    <label
      htmlFor={id}
      className={`flex items-center gap-2 font-semibold ${appearance === "signup" ? "text-base text-[#101d38]" : "text-sm text-[#26384e]"}`}
    >
      {icon && (
        <span aria-hidden="true" className="flex shrink-0">
          {icon}
        </span>
      )}
      {label}
    </label>
  );
}

//  This component represents a generic form field with a label, input, and error message. It accepts various props to customize its behavior and appearance, including the field's id, label, type, autoComplete, placeholder, value, error message, icon, appearance style, and an onChange handler. The component renders a label associated with the input field and conditionally displays an error message if one is provided. The input field's styling changes based on whether there is an error and the specified appearance style.
export function FormField({
  id,
  label,
  type = "text",
  autoComplete,
  placeholder,
  value,
  error,
  icon,
  appearance = "default",
  onChange,
}: FormFieldProps) {
  return (
    <div>
      <FieldLabel id={id} label={label} icon={icon} appearance={appearance} />
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={inputClass(Boolean(error), appearance)}
      />
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-medium text-[#b42318]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

// This component is a specialized form field for password input. It includes functionality to toggle the visibility of the password, allowing users to see or hide their input. The component uses state to manage the visibility of the password and provides appropriate accessibility attributes for screen readers. It also displays error messages when validation fails.
export function PasswordField({
  id,
  label,
  autoComplete,
  placeholder = "Enter your password",
  value,
  error,
  icon,
  appearance = "default",
  onChange,
}: Omit<FormFieldProps, "type">) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <FieldLabel id={id} label={label} icon={icon} appearance={appearance} />
      <div className="relative mt-2">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${inputClass(Boolean(error), appearance)} mt-0 pr-12`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-[#65758b] hover:text-[#16263b] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#0f766e]"
        >
          {visible ? (
            <EyeOff aria-hidden="true" size={18} />
          ) : (
            <Eye aria-hidden="true" size={18} />
          )}
        </button>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1.5 text-xs font-medium text-[#b42318]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
