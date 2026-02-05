import type { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { AppError } from '@/utils';

const PROFILE_MAX_SIZE = 2 * 1024 * 1024;
const POST_IMAGE_MAX_SIZE = 5 * 1024 * 1024;
const MAX_POST_IMAGES = 10;

const PROFILE_ALLOWED_MIMES = ['image/jpeg', 'image/png'] as const;
const POST_ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;

const SIGNATURES: Record<string, (buf: Buffer) => boolean> = {
  'image/jpeg': (buf) =>
    buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  'image/png': (buf) =>
    buf.length >= 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a,
  'image/webp': (buf) =>
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
};

function validateBufferMime(
  buffer: Buffer,
  allowedMimes: readonly string[]
): string | null {
  for (const mime of allowedMimes) {
    const check = SIGNATURES[mime];
    if (check && check(buffer)) return mime;
  }
  return null;
}

function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/\.{2,}/g, '_') || 'file';
}

const memoryStorage = multer.memoryStorage();

const profilePictureUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: PROFILE_MAX_SIZE },
  fileFilter(_req, file, cb) {
    const allowed = PROFILE_ALLOWED_MIMES.includes(
      file.mimetype as (typeof PROFILE_ALLOWED_MIMES)[number]
    );
    if (!allowed) {
      cb(
        new Error(
          `Invalid file type. Allowed: ${PROFILE_ALLOWED_MIMES.join(', ')}`
        ) as multer.MulterError
      );
      return;
    }
    cb(null, true);
  }
}).single('profilePicture');

const postImagesUpload = multer({
  storage: memoryStorage,
  limits: { fileSize: POST_IMAGE_MAX_SIZE, files: MAX_POST_IMAGES },
  fileFilter(_req, file, cb) {
    const allowed = POST_ALLOWED_MIMES.includes(
      file.mimetype as (typeof POST_ALLOWED_MIMES)[number]
    );
    if (!allowed) {
      cb(
        new Error(
          `Invalid file type. Allowed: ${POST_ALLOWED_MIMES.join(', ')}`
        ) as multer.MulterError
      );
      return;
    }
    cb(null, true);
  }
}).array('images', MAX_POST_IMAGES);

export function uploadProfilePicture(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  profilePictureUpload(req, res, (err: unknown) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          next(AppError.badRequest('Profile picture must be at most 2MB'));
          return;
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          next(AppError.badRequest('Field name must be profilePicture'));
          return;
        }
      }
      next(
        err instanceof Error
          ? AppError.badRequest(err.message)
          : AppError.badRequest('Invalid file')
      );
      return;
    }

    const file = req.file;
    if (!file) {
      next(AppError.badRequest('Profile picture file is required'));
      return;
    }

    const detectedMime = validateBufferMime(file.buffer, PROFILE_ALLOWED_MIMES);

    if (!detectedMime) {
      next(
        AppError.badRequest('File content does not match allowed types (JPEG, PNG)')
      );
      return;
    }

    file.mimetype = detectedMime;

    if (file.originalname) {
      file.originalname = sanitizeFileName(file.originalname);
    }
    next();
  });
}

export function uploadPostImages(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  postImagesUpload(req, res, (err: unknown) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          next(AppError.badRequest('Each image must be at most 5MB'));
          return;
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          next(AppError.badRequest(`Maximum ${MAX_POST_IMAGES} images per request`));
          return;
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          next(AppError.badRequest('Field name must be images'));
          return;
        }
      }
      next(
        err instanceof Error
          ? AppError.badRequest(err.message)
          : AppError.badRequest('Invalid file(s)')
      );
      return;
    }
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files?.length) {
      next(AppError.badRequest('At least one image is required'));
      return;
    }
    for (const file of files) {
      const detectedMime = validateBufferMime(file.buffer, POST_ALLOWED_MIMES);
      if (!detectedMime) {
        next(
          AppError.badRequest(
            'One or more files do not match allowed types (JPEG, PNG, WebP)'
          )
        );
        return;
      }
      file.mimetype = detectedMime;
      if (file.originalname) {
        file.originalname = sanitizeFileName(file.originalname);
      }
    }
    next();
  });
}
