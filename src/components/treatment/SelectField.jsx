import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Not specified",
  allowEmpty = true,
  className = "",
}) {
  return (
    <div className={className}>
      {label && (
        <label className="text-xs font-medium text-muted-foreground">{label}</label>
      )}
      <Select
        value={value || (allowEmpty ? "__none" : "")}
        onValueChange={(v) => onChange(v === "__none" ? "" : v)}
      >
        <SelectTrigger className="mt-1 h-9 w-full text-sm">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {allowEmpty && <SelectItem value="__none">{placeholder}</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}