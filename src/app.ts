import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { errorMiddleware } from './middleware/error.middleware';
import authRoutes from './routes/auth.routes';
import companyRoutes from './routes/company.routes';
import applicationRoutes from './routes/application.routes';
import reminderRoutes from './routes/reminder.routes';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger';
import { rateLimit } from 'express-rate-limit';

const app: Application = express();


app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());


const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100, // Limit each IP to 100 requests per `window`
  standardHeaders: 'draft-7', // combined `RateLimit` header
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: {
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
});

const authLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 10, // Limit each IP to 10 login/register requests per hour
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Too many authentication attempts, please try again after an hour',
  },
});


app.use('/api', apiLimiter);


app.use('/api/auth', authLimiter);


app.get('/health', (_req: Request, res: Response, _next: NextFunction) => {
  res.status(200).json({ status: 'ok' });
});


app.use('/api/auth', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/reminders', reminderRoutes);


app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


app.use((_req: Request, _res: Response) => {
  _res.status(404).json({ message: 'Route not found' });
});


app.use(errorMiddleware);

export default app;
