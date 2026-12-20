import Joi from "joi";

export const materialSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  category: Joi.string().trim().min(1).max(50).required(),
  unit: Joi.string().trim().min(1).max(30).required(),
  minimum_stock: Joi.number().min(0).required(),
  description: Joi.string().allow("", null).max(1000).optional(),
}).required();

export const materialIdSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
}).required();
