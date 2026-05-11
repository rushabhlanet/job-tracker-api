import { body } from 'express-validator';

export const createRules = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('remindAt')
    .isISO8601()
    .withMessage('A valid ISO8601 date is required for remindAt'),
  body('applicationId')
    .isMongoId()
    .withMessage('A valid Application ID is required'),
  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string'),
];

export const updateRules = [
  body('title')
    .optional()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .trim(),
  body('remindAt')
    .optional()
    .isISO8601()
    .withMessage('remindAt must be a valid ISO8601 date'),
  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string'),
];
