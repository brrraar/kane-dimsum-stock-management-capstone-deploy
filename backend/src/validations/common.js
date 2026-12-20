import Joi from "joi";

export const dateSchema = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .custom((value, helpers) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    if (
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== value
    ) {
      return helpers.error("date.invalid");
    }

    return value;
  })
  .messages({
    "string.pattern.base": "Tanggal harus menggunakan format YYYY-MM-DD.",
    "date.invalid":
      "{{#label}} harus berupa tanggal kalender yang valid dengan format YYYY-MM-DD.",
  });

export const positiveId = Joi.number().integer().positive();

export const quantitySchema = Joi.number().positive().precision(3);
