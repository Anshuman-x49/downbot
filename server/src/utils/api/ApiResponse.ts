/** @file Provides a consistent JSON format for successful API responses. */
import type { Response } from "express";

/** Options used to construct a standardized success response. */
export interface ApiResponseOptions<T = unknown> {
  res: Response;
  statusCode?: number;
  message: string;
  data?: T;
}

/** Sends a success response using the API's standard JSON shape. */
export function sendSuccess<T = unknown>({
  res,
  statusCode = 200,
  message,
  data,
}: ApiResponseOptions<T>): Response {
  const response: { success: boolean; message: string; data?: T } = {
    success: true,
    message,
  };

  if (data !== undefined) {
    // Leave out the data property when the response has no payload.
    response.data = data;
  }

  // Apply the requested status before sending the standard response body.
  return res.status(statusCode).json(response);
}

export default sendSuccess;