import { isValidHttpUrl } from './sanitize';

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
  honeypot?: string;
}

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length <= 254 && EMAIL_REGEX.test(trimmed);
}

export function validateContactForm(input: ContactFormInput): FieldErrors<ContactFormInput> {
  const errors: FieldErrors<ContactFormInput> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  } else if (name.length > 120) {
    errors.name = 'Name must be 120 characters or fewer.';
  }

  if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length < 2) {
    errors.subject = 'Please enter a subject (at least 2 characters).';
  } else if (subject.length > 200) {
    errors.subject = 'Subject must be 200 characters or fewer.';
  }

  if (message.length < 10) {
    errors.message = 'Please write a message (at least 10 characters).';
  } else if (message.length > 4000) {
    errors.message = 'Message must be 4,000 characters or fewer.';
  }

  return errors;
}

export function validateOptionalUrl(url: string, label: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (!isValidHttpUrl(trimmed)) {
    return `${label} must be a valid URL starting with https:// or http://.`;
  }
  return null;
}

export function isValidHexColor(color: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(color.trim());
}
