import { useState } from "react";

type Validator = (value: string) => string | null;

export default function useValidation(
  initialValue: string,
  validate: Validator,
) {
  const [value, setValue] = useState(initialValue);
  const [touched, setTouched] = useState(false);

  const error = validate(value === undefined || value === null ? "" : value);
  const isValid = !error;

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    setValue(e.target.value);
  }

  function onBlur() {
    setTouched(true);
  }

  return { value, setValue, onChange, onBlur, touched, error, isValid };
}
