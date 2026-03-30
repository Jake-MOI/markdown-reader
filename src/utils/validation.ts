export interface ValidationResult {
  valid: boolean;
  error?: string;
  warning?: string;
}

export const ACCEPTED_EXTENSIONS = ['.md', '.markdown'];
export const MAX_RECOMMENDED_SIZE = 5 * 1024 * 1024; // 5MB

/**
 * Returns true if the filename ends with .md or .markdown (case-insensitive).
 */
export function hasMarkdownExtension(filename: string): boolean {
  const lower = filename.toLowerCase();
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * Validates a dropped file: checks extension and warns for large files.
 */
export function validateFile(file: File): ValidationResult {
  if (!hasMarkdownExtension(file.name)) {
    return {
      valid: false,
      error: 'Only .md and .markdown files are accepted.',
    };
  }

  if (file.size > MAX_RECOMMENDED_SIZE) {
    return {
      valid: true,
      warning: 'This file is large (>5MB). Rendering may take a moment.',
    };
  }

  return { valid: true };
}

/**
 * Reads a File as UTF-8 text using the FileReader API.
 * Rejects with an error message on failure.
 */
export function readFileAsText(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = () => {
      reject(new Error('Could not read the file. Please try again.'));
    };
    reader.readAsText(file, 'UTF-8');
  });
}
