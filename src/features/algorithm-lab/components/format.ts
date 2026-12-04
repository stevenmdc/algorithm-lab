export const format = (value: number) => String(value).padStart(2, "0");

export const sortValues = (values: readonly number[]) =>
  [...values].sort((a, b) => a - b);
