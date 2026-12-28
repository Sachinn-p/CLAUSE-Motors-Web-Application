declare global {
  namespace Express {
    interface Request {
      isAuthenticated?: boolean;
      sessionToken?: string;
      validatedBody?: unknown;
      validatedParams?: unknown;
    }
  }
}

export {};
