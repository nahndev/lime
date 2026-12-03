import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorCode } from '@dua/constants';

export class AppException extends HttpException {
  constructor(
    readonly code: ErrorCode,
    status: HttpStatus,
  ) {
    super({ code }, status);
  }
}
