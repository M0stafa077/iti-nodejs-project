import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

const donateJoiSchema = Joi.object({
  amount: Joi.number().min(5).required().messages({
    'number.base': 'Amount must be a number',
    'number.min': 'Amount must be at least 5',
    'any.required': 'Amount is required'
  })
});

export const donateSchema: ValidationSchema = {
  body: donateJoiSchema
};
