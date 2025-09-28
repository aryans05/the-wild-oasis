"use client";

type Country = {
  name: string;
  flag: string;
};

type SelectCountryProps = {
  countries: Country[];
  value: string; // controlled value: just the country name
  name: string;
  id: string;
  className?: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
};

export default function SelectCountry({
  countries,
  value,
  name,
  id,
  className,
  onChange,
}: SelectCountryProps) {
  return (
    <select
      name={name}
      id={id}
      value={value}
      className={className}
      onChange={onChange}
    >
      <option value="">Select country...</option>
      {countries.map((c) => (
        <option key={c.name} value={c.name}>
          {c.name}
        </option>
      ))}
    </select>
  );
}
