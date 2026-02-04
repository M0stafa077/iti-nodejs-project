import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

const signupJoiSchema = Joi.object({
  name: Joi.string().required().messages({
    'any.required': 'Name is required',
    'string.empty': 'Name cannot be empty'
  }),
  email: Joi.string().email().required().messages({
    'any.required': 'Email is required',
    'string.email': 'Email must be a valid email address'
  }),
  password: Joi.string().min(6).required().messages({
    'any.required': 'Password is required',
    'string.min': 'Password must be at least 6 characters long'
  }),
  age: Joi.number().integer().min(18).max(150).required().messages({
    'any.required': 'Age is required',
    'number.min': 'Age must be at least 18',
    'number.max': 'Age must be at most 150'
  })
});

export const signupSchema: ValidationSchema = {
  body: signupJoiSchema
};
