import { body } from 'express-validator';

export const companyRules = [
  body('name')
    .if(body('name').exists())
    .notEmpty()
    .withMessage('Company name is required')
    .trim(),
  body('website')
    .optional()
    .isString()
    .withMessage('Website must be a string'),
  body('industry')
    .optional()
    .isString()
    .withMessage('Industry must be a string'),
  body('location')
    .optional()
    .isString()
    .withMessage('Location must be a string'),
  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string'),
];
