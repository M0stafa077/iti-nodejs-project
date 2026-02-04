import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

const createPostJoiSchema = Joi.object({
  title: Joi.string().required().messages({
    'any.required': 'Title is required',
    'string.empty': 'Title cannot be empty'
  }),
  content: Joi.string().required().messages({
    'any.required': 'Content is required',
    'string.empty': 'Content cannot be empty'
  }),
  author: Joi.string().required().messages({
    'any.required': 'Author is required',
    'string.empty': 'Author cannot be empty'
  }),
  tags: Joi.array().items(Joi.string()).default([]),
  published: Joi.boolean().default(false),
  likes: Joi.number().integer().min(0).default(0),
  userId: Joi.string().hex().length(24).required().messages({
    'any.required': 'User ID is required',
    'string.hex': 'User ID must be a valid hex string',
    'string.length': 'User ID must be 24 characters long'
  })
});

export const createPostSchema: ValidationSchema = {
  body: createPostJoiSchema
};
