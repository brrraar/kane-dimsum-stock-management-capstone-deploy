import Joi from "joi";
import { dateSchema, positiveId, quantitySchema } from "./common.js";

const batchSchema = Joi.object({
  batchId: positiveId.required(),
  quantity: quantitySchema.required(),
});

export const stockOutSchema = Joi.object({
  materialId: positiveId.required(),
  date: dateSchema.required(),
  quantity: quantitySchema.required(),

  notes: Joi.string().allow("", null).max(1000).optional(),

  allocationMode: Joi.string().valid("FIFO", "MANUAL").default("FIFO"),

  batches: Joi.array()
    .items(batchSchema)
    .unique((a, b) => Number(a.batchId) === Number(b.batchId))
    .default([]),
})
  .custom((value, helpers) => {
    if (value.allocationMode === "MANUAL" && value.batches.length === 0) {
      return helpers.error("any.invalid");
    }

    return value;
  })
  .messages({
    "any.invalid": "Pilih minimal satu batch untuk pengeluaran manual.",
  })
  .required();
