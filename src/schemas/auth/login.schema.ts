import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

const loginJoiSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'any.required': 'Email is required',
    'string.email': 'Email must be a valid email address'
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required'
  })
});

export const loginSchema: ValidationSchema = {
  body: loginJoiSchema
};
