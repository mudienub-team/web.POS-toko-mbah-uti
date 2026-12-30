import type { ComponentProps } from "react";

import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface Option { value: string; label: string }

type FieldProps = { id: string; label: string; error?: string };

export function TextField({ id, label, error, ...props }: FieldProps & ComponentProps<typeof InputGroupInput>) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <InputGroup>
        <InputGroupInput id={id} aria-invalid={!!error} {...props} />
      </InputGroup>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

type OptionSelectProps = {
  id?: string;
  value: string;
  options: Option[];
  placeholder: string;
  invalid?: boolean;
  onChange: (value: string) => void;
};

export function OptionSelect({ id, value, options, placeholder, invalid, onChange }: OptionSelectProps) {
  return (
    <Select items={options} value={value || null} onValueChange={(next) => onChange(String(next ?? ""))}>
      <SelectTrigger id={id} className="w-full" aria-invalid={invalid} aria-label={placeholder}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function SelectField({ id, label, error, ...props }: FieldProps & Omit<OptionSelectProps, "id" | "invalid">) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <OptionSelect id={id} invalid={!!error} {...props} />
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
