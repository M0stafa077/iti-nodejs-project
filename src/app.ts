import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import hpp from 'hpp';
import { sanitizeMongoInput } from 'express-v5-mongo-sanitize';
import { xss } from 'express-xss-sanitizer';

import routes from './routes/index';
import { errorHandler, notFoundHandler, rateLimiter } from './middlewares/index';

const app = express();

app.set('trust proxy', 1);

app.use(cors());
app.use(express.json());
app.use(helmet());
app.use(sanitizeMongoInput);
app.use(xss());
app.use(hpp());
app.use(rateLimiter);
app.use(morgan('dev'));

app.use('/api', routes);

app.get('/', (_req: Request, res: Response) => {
  res.send('Hello World!');
});

app.get('/api', (_req: Request, res: Response) => {
  res.send('Hello World!');
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
