// types/express.d.ts

declare namespace Express {
  export interface Request {
    user?: {
      userId: number;
      username: string;
      role: string;
    };
    file?: {
      fieldname: string;
      originalname: string;
      encoding: string;
      mimetype: string;
      size: number;
      destination: string;
      filename: string;
      path: string;
      buffer?: Buffer;
    };
  }
}
