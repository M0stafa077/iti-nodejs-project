import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

export const getUserSchema: ValidationSchema = {
  params: Joi.object({
    id: Joi.string().hex().length(24).required().messages({
      'string.hex': 'User ID must be a valid hex string',
      'string.length': 'User ID must be 24 characters long',
      'any.required': 'User ID is required'
    })
  })
};
