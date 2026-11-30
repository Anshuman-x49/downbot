/** @file Defines the operational error type returned by API request handlers. */

/** Error carrying an HTTP status and optional details for the API response. */
export class AppError extends Error {
  public statusCode: number;
  public errors: unknown[];
  public isOperational: boolean;

  /** Creates an operational API error with an HTTP status code. */
  constructor(statusCode: number, message: string, errors: unknown[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;

    // Preserve instanceof checks when extending the built-in Error class.
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace?.(this, this.constructor);
  }
}

export default AppError;
