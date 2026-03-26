export const errorCodes = [
  "auth_required",
  "conflict",
  "invalid_backup_transition",
  "invalid_input",
  "invalid_path",
  "invalid_release_transition",
  "not_found",
  "unsupported_extension",
] as const;

export type ErrorCode = (typeof errorCodes)[number];
