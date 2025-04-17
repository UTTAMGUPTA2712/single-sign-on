import { NextResponse } from 'next/server';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export async function errorHandler(error: Error | AppError) {
  if (error instanceof AppError) {
    return NextResponse.json(
      {
        status: false,
        message: error.message,
      },
      { status: error.statusCode }
    );
  }

  // Log unexpected errors
  console.error('Unexpected error:', error);

  return NextResponse.json(
    {
      status: false,
      message: 'An unexpected error occurred.',
    },
    { status: 500 }
  );
}