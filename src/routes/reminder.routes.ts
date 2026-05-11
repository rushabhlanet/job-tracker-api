import { Router } from 'express';
import * as reminderController from '../controllers/reminder.controller';
import { createRules, updateRules } from '../validators/reminder.validators';
import { validate } from '../middleware/validate.middleware';
import { auth } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Reminder:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         title:
 *           type: string
 *         remindAt:
 *           type: string
 *           format: date-time
 *         sent:
 *           type: boolean
 *         notes:
 *           type: string
 *         application:
 *           type: string
 *         user:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 */


router.use(auth);

/**
 * @swagger
 * /api/reminders:
 *   get:
 *     summary: List upcoming reminders (not yet sent)
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of upcoming reminders sorted by remindAt ascending
 */
router.get('/', reminderController.list);

/**
 * @swagger
 * /api/reminders:
 *   post:
 *     summary: Create a reminder for an application
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, remindAt, applicationId]
 *             properties:
 *               title:
 *                 type: string
 *                 example: Follow up on application
 *               remindAt:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-06-01T09:00:00Z"
 *               applicationId:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Reminder created
 *       404:
 *         description: Application not found or does not belong to user
 *       422:
 *         description: Validation error
 */
router.post('/', createRules, validate, reminderController.create);

/**
 * @swagger
 * /api/reminders/{id}:
 *   patch:
 *     summary: Update a reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               remindAt:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated reminder
 *       404:
 *         description: Reminder not found
 */
router.patch('/:id', updateRules, validate, reminderController.update);

/**
 * @swagger
 * /api/reminders/{id}:
 *   delete:
 *     summary: Delete a reminder
 *     tags: [Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reminder deleted
 *       404:
 *         description: Reminder not found
 */
router.delete('/:id', reminderController.remove);

export default router;
