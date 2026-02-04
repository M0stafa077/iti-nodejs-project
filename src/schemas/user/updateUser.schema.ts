import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

const updateUserJoiSchema = Joi.object({
  name: Joi.string().messages({
    'string.empty': 'Name cannot be empty'
  }),
  email: Joi.string().email().messages({
    'string.email': 'Email must be a valid email address'
  }),
  password: Joi.string().min(6).messages({
    'string.min': 'Password must be at least 6 characters long'
  }),
  role: Joi.string().valid('admin', 'user').messages({
    'any.only': 'Role must be either admin or user'
  }),
  age: Joi.number().integer().min(18).max(150).messages({
    'number.min': 'Age must be at least 18',
    'number.max': 'Age must be at most 150'
  })
})
  .min(1)
  .messages({
    'object.min': 'At least one field must be provided for update'
  });

export const updateUserSchema: ValidationSchema = {
  body: updateUserJoiSchema,
  params: Joi.object({
    id: Joi.string().hex().length(24).required().messages({
      'string.hex': 'User ID must be a valid hex string',
      'string.length': 'User ID must be 24 characters long',
      'any.required': 'User ID is required'
    })
  })
};
