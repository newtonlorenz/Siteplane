export interface ValidationIssue {
  code: string;
  field: string;
  message: string;
}

export function issue(code: string, field: string, message: string): ValidationIssue {
  return { code, field, message };
}
