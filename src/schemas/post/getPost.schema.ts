import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

export const getPostSchema: ValidationSchema = {
  params: Joi.object({
    id: Joi.string().hex().length(24).required().messages({
      'string.hex': 'Post ID must be a valid hex string',
      'string.length': 'Post ID must be 24 characters long',
      'any.required': 'Post ID is required'
    })
  })
};
