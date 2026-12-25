const MAX_DESCRIPTION_LENGTH = 160;
const MAX_CATEGORY_LENGTH = 60;

export function validateTransactionInput(input = {}, { partial = false } = {}) {
  input = input && typeof input === "object" ? input : {};
  const errors = [];
  const output = {};

  if (!partial || input.description !== undefined) {
    if (typeof input.description !== "string" || !input.description.trim()) {
      errors.push("Description is required.");
    } else if (input.description.trim().length > MAX_DESCRIPTION_LENGTH) {
      errors.push(`Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`);
    } else {
      output.description = input.description.trim();
    }
  }

  if (!partial || input.amount !== undefined) {
    const amount = Number(input.amount);
    if (input.amount === "" || input.amount === null || input.amount === undefined || !Number.isFinite(amount) || amount <= 0) {
      errors.push("Amount must be a positive number.");
    } else {
      output.amount = amount;
    }
  }

  if (!partial || input.category !== undefined) {
    if (typeof input.category !== "string" || !input.category.trim()) {
      errors.push("Category is required.");
    } else if (input.category.trim().length > MAX_CATEGORY_LENGTH) {
      errors.push(`Category must be ${MAX_CATEGORY_LENGTH} characters or fewer.`);
    } else {
      output.category = input.category.trim();
    }
  }

  if (!partial || input.date !== undefined) {
    const parsedDate = new Date(input.date);
    if (!input.date || Number.isNaN(parsedDate.getTime())) {
      errors.push("A valid date is required.");
    } else {
      output.date = parsedDate;
    }
  }

  return { errors, value: output };
}
