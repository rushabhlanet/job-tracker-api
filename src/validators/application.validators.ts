import { body } from 'express-validator';
import { ApplicationStatus, WorkType } from '../constants/enums';

export const createRules = [
  body('jobTitle').notEmpty().withMessage('Job title is required').trim(),
  body('companyId').isMongoId().withMessage('Valid Company ID is required'),
  body('status')
    .optional()
    .isIn(Object.values(ApplicationStatus))
    .withMessage('Invalid application status'),
  body('workType')
    .optional()
    .isIn(Object.values(WorkType))
    .withMessage('Invalid work type'),
  body('salaryMin')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Salary Min must be a positive integer'),
  body('salaryMax')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Salary Max must be a positive integer'),
  body('appliedDate')
    .optional()
    .isISO8601()
    .withMessage('Applied date must be a valid ISO8601 date'),
  body('jobUrl')
    .optional()
    .isURL()
    .withMessage('Job URL must be a valid URL'),
];

export const changeStatusRules = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(Object.values(ApplicationStatus))
    .withMessage('Invalid application status'),
  body('note')
    .optional()
    .isString()
    .withMessage('Note must be a string'),
];
