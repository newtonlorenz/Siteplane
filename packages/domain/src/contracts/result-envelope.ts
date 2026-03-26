import type { ErrorCode } from "./error-codes";

export interface ErrorEnvelope<Code extends string = ErrorCode> {
  code: Code;
  details?: unknown;
  message: string;
}

export interface ErrorResult<Code extends string = ErrorCode> {
  error: ErrorEnvelope<Code>;
  ok: false;
}

export interface SuccessResult<Data> {
  data: Data;
  ok: true;
}

export type ResultEnvelope<Data, Code extends string = ErrorCode> =
  | ErrorResult<Code>
  | SuccessResult<Data>;

export function ok<Data>(data: Data): SuccessResult<Data> {
  return { data, ok: true };
}

export function err<Code extends ErrorCode>(
  code: Code,
  message: string,
  details?: unknown,
): ErrorResult<Code> {
  return {
    error: {
      code,
      details,
      message,
    },
    ok: false,
  };
}
