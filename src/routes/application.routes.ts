import { Router } from 'express';
import * as applicationController from '../controllers/application.controller';
import { createRules, changeStatusRules } from '../validators/application.validators';
import { validate } from '../middleware/validate.middleware';
import { auth } from '../middleware/auth.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Application:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         jobTitle:
 *           type: string
 *         status:
 *           type: string
 *           enum: [wishlist, applied, phone_screen, interview, technical, offer, rejected, withdrawn]
 *         workType:
 *           type: string
 *           enum: [remote, hybrid, onsite]
 *         salaryMin:
 *           type: integer
 *         salaryMax:
 *           type: integer
 *         appliedDate:
 *           type: string
 *           format: date
 *         jobUrl:
 *           type: string
 *         resumeFilePath:
 *           type: string
 *         coverLetter:
 *           type: string
 *         notes:
 *           type: string
 *         tags:
 *           type: array
 *           items:
 *             type: string
 *         company:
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
 * /api/applications/stats:
 *   get:
 *     summary: Get dashboard statistics for the logged-in user
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stats object
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total:
 *                   type: integer
 *                 byStatus:
 *                   type: object
 *                 responseRate:
 *                   type: number
 *                 offerRate:
 *                   type: number
 *                 upcomingReminders:
 *                   type: integer
 *                 recentActivity:
 *                   type: array
 *                   items:
 *                     type: object
 */
router.get('/stats', applicationController.getStats);

/**
 * @swagger
 * /api/applications:
 *   get:
 *     summary: List applications with filters and pagination
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [wishlist, applied, phone_screen, interview, technical, offer, rejected, withdrawn]
 *       - in: query
 *         name: workType
 *         schema:
 *           type: string
 *           enum: [remote, hybrid, onsite]
 *       - in: query
 *         name: companyId
 *         schema:
 *           type: string
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Searches jobTitle and tags
 *       - in: query
 *         name: salaryMin
 *         schema:
 *           type: integer
 *       - in: query
 *         name: appliedAfter
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: appliedBefore
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: tag
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *           maximum: 50
 *     responses:
 *       200:
 *         description: Paginated list of applications
 */
router.get('/', applicationController.list);

/**
 * @swagger
 * /api/applications:
 *   post:
 *     summary: Create a new application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [jobTitle, companyId]
 *             properties:
 *               jobTitle:
 *                 type: string
 *                 example: Senior Backend Engineer
 *               companyId:
 *                 type: string
 *               status:
 *                 type: string
 *                 enum: [wishlist, applied, phone_screen, interview, technical, offer, rejected, withdrawn]
 *               workType:
 *                 type: string
 *                 enum: [remote, hybrid, onsite]
 *               salaryMin:
 *                 type: integer
 *                 example: 8000000
 *               salaryMax:
 *                 type: integer
 *                 example: 12000000
 *               appliedDate:
 *                 type: string
 *                 format: date
 *               jobUrl:
 *                 type: string
 *               coverLetter:
 *                 type: string
 *               notes:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [nodejs, remote, startup]
 *     responses:
 *       201:
 *         description: Application created
 *       404:
 *         description: Company not found or does not belong to user
 *       422:
 *         description: Validation error
 */
router.post('/', createRules, validate, applicationController.create);

/**
 * @swagger
 * /api/applications/{id}:
 *   get:
 *     summary: Get application with status history and reminders
 *     tags: [Applications]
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
 *         description: Application with populated statusHistory and reminders
 *       404:
 *         description: Application not found
 */
router.get('/:id', applicationController.getOne);

/**
 * @swagger
 * /api/applications/{id}:
 *   patch:
 *     summary: Update application fields
 *     tags: [Applications]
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
 *               jobTitle:
 *                 type: string
 *               workType:
 *                 type: string
 *                 enum: [remote, hybrid, onsite]
 *               salaryMin:
 *                 type: integer
 *               salaryMax:
 *                 type: integer
 *               appliedDate:
 *                 type: string
 *                 format: date
 *               jobUrl:
 *                 type: string
 *               coverLetter:
 *                 type: string
 *               notes:
 *                 type: string
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Updated application
 *       404:
 *         description: Application not found
 */
router.patch('/:id', applicationController.update);

/**
 * @swagger
 * /api/applications/{id}:
 *   delete:
 *     summary: Delete an application
 *     tags: [Applications]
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
 *         description: Application deleted
 *       404:
 *         description: Application not found
 */
router.delete('/:id', applicationController.remove);

/**
 * @swagger
 * /api/applications/{id}/status:
 *   post:
 *     summary: Change application status (records history)
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [wishlist, applied, phone_screen, interview, technical, offer, rejected, withdrawn]
 *                 example: interview
 *               note:
 *                 type: string
 *                 example: Phone screen went well
 *     responses:
 *       200:
 *         description: Status updated, new StatusHistory record created
 *       404:
 *         description: Application not found
 *       422:
 *         description: Validation error
 */
router.post('/:id/status', changeStatusRules, validate, applicationController.changeStatus);

/**
 * @swagger
 * /api/applications/{id}/resume:
 *   post:
 *     summary: Upload a resume file for an application
 *     tags: [Applications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [folder]
 *             properties:
 *               folder:
 *                 type: string
 *                 format: binary
 *                 description: PDF or Word document, max 5MB
 *     responses:
 *       200:
 *         description: Resume uploaded, filePath saved to application
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 filePath:
 *                   type: string
 *       400:
 *         description: No file uploaded or invalid file type (only PDF/Word allowed)
 *       404:
 *         description: Application not found
 */
router.post('/:id/resume', upload.single('folder'), applicationController.uploadResume);

export default router;
