import { HttpStatus } from '@nestjs/common';
import { ErrorCode } from '@lime/constants';
import { AppException } from '../../common/errors/app.exception';

export class TaskNotFoundException extends AppException {
  constructor() {
    super(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND);
  }
}

export class InvalidDateRangeException extends AppException {
  constructor() {
    super(ErrorCode.VALIDATION_FAILED, HttpStatus.BAD_REQUEST);
  }
}
