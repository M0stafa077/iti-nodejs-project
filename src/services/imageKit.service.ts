import ImageKit, { toFile } from '@imagekit/nodejs';

const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;
const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;

if (!privateKey?.trim()) {
  throw new Error(
    'IMAGEKIT_PRIVATE_KEY is required. Set it in .env or environment.'
  );
}

if (!urlEndpoint?.trim()) {
  throw new Error(
    'IMAGEKIT_URL_ENDPOINT is required. Set it in .env or environment.'
  );
}

const client = new ImageKit({
  privateKey: privateKey.trim()
});

export interface UploadResult {
  url: string;
  fileId: string;
}

export async function uploadImage(
  file: Express.Multer.File,
  folder: string,
  fileName?: string
): Promise<UploadResult> {
  const name =
    fileName?.replace(/[^a-zA-Z0-9._-]/g, '_') ||
    file.originalname?.replace(/[^a-zA-Z0-9._-]/g, '_') ||
    `upload-${Date.now()}`;

  const ext =
    file.mimetype === 'image/png'
      ? 'png'
      : file.mimetype === 'image/webp'
        ? 'webp'
        : 'jpg';

  const finalFileName = name.includes('.') ? name : `${name}.${ext}`;

  const uploadable = await toFile(file.buffer, finalFileName, {
    type: file.mimetype
  });

  const response = await client.files.upload({
    file: uploadable,
    fileName: finalFileName,
    folder: folder.replace(/^\/+|\/+$/g, '') || undefined
  });

  const url = response.url;
  const fileId = response.fileId;
  if (!url || !fileId) {
    throw new Error('ImageKit upload response missing url or fileId');
  }
  return { url, fileId };
}

export async function deleteImage(fileId: string): Promise<void> {
  await client.files.delete(fileId);
}

export function getImageUrl(src: string, transformationString?: string): string {
  const opts: {
    src: string;
    urlEndpoint: string;
    transformation?: Array<{ raw?: string }>;
  } = {
    src,
    urlEndpoint: urlEndpoint!
  };

  if (transformationString?.trim()) {
    opts.transformation = [{ raw: transformationString.trim() }];
  }

  return client.helper.buildSrc(opts);
}

export const imageKitService = {
  uploadImage,
  deleteImage,
  getImageUrl
};
