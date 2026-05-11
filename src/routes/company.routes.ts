import { Router } from 'express';
import * as companyController from '../controllers/company.controller';
import { companyRules } from '../validators/company.validators';
import { validate } from '../middleware/validate.middleware';
import { auth } from '../middleware/auth.middleware';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Company:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         website:
 *           type: string
 *         industry:
 *           type: string
 *         location:
 *           type: string
 *         notes:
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
 * /api/companies:
 *   get:
 *     summary: List all companies for the logged-in user
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Array of companies
 *       401:
 *         description: Not authenticated
 */
router.get('/', companyController.list);

/**
 * @swagger
 * /api/companies:
 *   post:
 *     summary: Create a new company
 *     tags: [Companies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Google
 *               website:
 *                 type: string
 *                 example: https://google.com
 *               industry:
 *                 type: string
 *                 example: Technology
 *               location:
 *                 type: string
 *                 example: Mountain View, CA
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Company created
 *       422:
 *         description: Validation error
 */
router.post('/', companyRules, validate, companyController.create);

/**
 * @swagger
 * /api/companies/{id}:
 *   get:
 *     summary: Get a company with its applications
 *     tags: [Companies]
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
 *         description: Company with populated applications
 *       404:
 *         description: Company not found
 */
router.get('/:id', companyController.getOne);

/**
 * @swagger
 * /api/companies/{id}:
 *   patch:
 *     summary: Update a company
 *     tags: [Companies]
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
 *               name:
 *                 type: string
 *               website:
 *                 type: string
 *               industry:
 *                 type: string
 *               location:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated company
 *       404:
 *         description: Company not found
 */
router.patch('/:id', companyRules, validate, companyController.update);

/**
 * @swagger
 * /api/companies/{id}:
 *   delete:
 *     summary: Delete a company
 *     tags: [Companies]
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
 *         description: Company deleted
 *       404:
 *         description: Company not found
 */
router.delete('/:id', companyController.remove);

export default router;
