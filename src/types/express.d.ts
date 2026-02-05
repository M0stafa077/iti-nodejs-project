import type { RequestUser } from './index';

declare global {
  namespace Express {
    interface Request {
      user?: RequestUser;
      file?: Express.Multer.File;
      files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
    }
  }
}

export {};
