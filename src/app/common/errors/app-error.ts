export class AppError extends Error {
  constructor(public readonly error: Error) {
    super(AppError.getErrors(error));
  }

  private static getErrors(error: Error): string {
    const raw = AppError.extractRawErrors(error as unknown as { error?: unknown });
    const normalizedErrors: string = (Array.isArray(raw) ? raw : [raw])
      .filter(Boolean)
      .toString();
    const status: unknown = (error as unknown as { status?: unknown }).status;
    const hasStatus: boolean = typeof status === 'number';
    const errorsWithStatus: string = hasStatus
      ? `${normalizedErrors} - ${status}`
      : normalizedErrors;

    return (
      errorsWithStatus ||
      'An error occurred. Please try again or contact technical support if the issue persists.'
    );
  }

  static from(error: Error) {
    return new AppError(error);
  }

  private static extractRawErrors(error: { error?: unknown }): string[] | string {
    if (!error.error || typeof error.error !== 'object') {
      return '';
    }
    const payload = error.error as Record<string, unknown>;
    const response = payload['response'];
    if (response && typeof response === 'object') {
      const wrappedErrors = (response as Record<string, unknown>)['errors'];
      if (typeof wrappedErrors === 'string' || Array.isArray(wrappedErrors)) {
        return wrappedErrors as string[] | string;
      }
    }
    const directErrors = payload['errors'];
    if (typeof directErrors === 'string' || Array.isArray(directErrors)) {
      return directErrors as string[] | string;
    }
    return '';
  }
}
