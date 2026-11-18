export const formatDate = (value: string) => {
  const [year, month, day] = value.split("-").map(Number);
  const localCalendarDate = new Date(year, month - 1, day);
  return localCalendarDate.toLocaleDateString(undefined, { dateStyle: "medium" });
};

export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
