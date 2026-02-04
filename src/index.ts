import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import hpp from 'hpp';
import { sanitizeMongoInput } from 'express-v5-mongo-sanitize';
import { xss } from 'express-xss-sanitizer';

import { Database } from './db/index';
import routes from './routes/index';
import { errorHandler, notFoundHandler, rateLimiter } from './middlewares/index';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Middleware
app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(sanitizeMongoInput);
app.use(xss());
app.use(hpp());
app.use(rateLimiter);
app.use(morgan('dev'));

// Routes
app.use('/api', routes);

app.get('/', (_req: Request, res: Response) => {
  res.send('Hello World!');
});

app.get('/api', (_req: Request, res: Response) => {
  res.send('Hello World!');
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  Database.connect().catch((error: unknown) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });

  console.log(`Server is running on port ${PORT}`);
});

export default app;
