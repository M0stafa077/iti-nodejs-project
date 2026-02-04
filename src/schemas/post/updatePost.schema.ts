import Joi from 'joi';
import type { ValidationSchema } from '../../types/index';

const updatePostJoiSchema = Joi.object({
  title: Joi.string(),
  content: Joi.string(),
  author: Joi.string(),
  tags: Joi.array().items(Joi.string()),
  published: Joi.boolean(),
  likes: Joi.number().integer().min(0)
})
  .min(1)
  .messages({
    'object.min': 'At least one field must be provided for update'
  });

export const updatePostSchema: ValidationSchema = {
  body: updatePostJoiSchema,
  params: Joi.object({
    id: Joi.string().hex().length(24).required().messages({
      'string.hex': 'Post ID must be a valid hex string',
      'string.length': 'Post ID must be 24 characters long',
      'any.required': 'Post ID is required'
    })
  })
};
