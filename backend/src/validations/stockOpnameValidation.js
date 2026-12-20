import Joi from "joi";
import { dateSchema, positiveId } from "./common.js";

const allocationQuantitySchema = Joi.number()
  .greater(0)
  .precision(3)
  .required();

const allocationBatchSchema = Joi.object({
  batchId: positiveId.required(),
  quantity: allocationQuantitySchema,
}).required();

const allocationSchema = Joi.object({
  materialId: positiveId.required(),
  batches: Joi.array()
    .items(allocationBatchSchema)
    .min(1)
    .unique((a, b) => Number(a.batchId) === Number(b.batchId))
    .required(),
});

export const stockOpnameCreateSchema = Joi.object({
  date: dateSchema.required(),
  notes: Joi.string().allow("", null).max(1000).optional(),
  materialIds: Joi.array()
    .items(positiveId)
    .min(1)
    .unique()
    .required(),
}).required();

export const stockOpnameIdSchema = Joi.object({
  id: positiveId.required(),
}).required();

export const stockOpnameDetailsSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        materialId: positiveId.required(),
        physicalQuantity: Joi.number()
          .min(0)
          .precision(3)
          .required(),
        notes: Joi.string().allow("", null).max(1000).optional(),
      }).required(),
    )
    .min(1)
    .unique((a, b) => Number(a.materialId) === Number(b.materialId))
    .required(),
}).required();

export const stockOpnameConfirmSchema = Joi.object({
  employeeName: Joi.string().trim().min(1).max(100).required(),

  batchAllocations: Joi.array()
    .items(allocationSchema)
    .unique((a, b) => Number(a.materialId) === Number(b.materialId))
    .default([]),
}).required();