import Joi from "joi";
import { dateSchema, positiveId, quantitySchema } from "./common.js";

export const stockInSchema = Joi.object({
  materialId: positiveId.required(),
  date: dateSchema.required(),
  quantity: quantitySchema.required(),
  unit: Joi.string().trim().min(1).max(30).required(),
  supplier: Joi.string().trim().min(1).max(150).required(),
  expiryDate: dateSchema.required(),
  notes: Joi.string().allow("").max(1000).default(""),
}).custom((value, helpers) => {
  if (value.expiryDate < value.date) {
    return helpers.error("any.invalid", { message: "Tanggal kedaluwarsa tidak boleh sebelum tanggal masuk." });
  }
  return value;
}).messages({ "any.invalid": "{{#label}} tidak valid. Pastikan tanggal kedaluwarsa tidak sebelum tanggal masuk." }).required();
