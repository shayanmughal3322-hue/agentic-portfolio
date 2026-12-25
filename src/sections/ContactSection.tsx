import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Mail, MapPin, Send, User } from 'lucide-react';
import { usePortfolioData } from '../hooks/usePortfolioData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { sanitizeHref } from '../utils/sanitize';
import {
  validateContactForm,
  type ContactFormInput,
  type FieldErrors,
} from '../utils/validation';
import { SectionHeading } from '../components/SectionHeading';
import { SocialIcon } from '../components/SocialIcon';
import { ConfigBanner } from '../components/ConfigBanner';
import { useToast } from '../components/Toast';

const COOLDOWN_KEY = 'shano-nexora-last-contact-ts';
const COOLDOWN_MS = 60_000;

export function ContactSection() {
  const { data } = usePortfolioData();
  const { showToast } = useToast();
  const { profile, socialLinks } = data;

  const [form, setForm] = useState<ContactFormInput>({
    name: '',
    email: '',
    subject: '',
    message: '',
    honeypot: '',
  });
  const [errors, setErrors] = useState<FieldErrors<ContactFormInput>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const activeSocials = socialLinks.filter(
    (s) => s.is_enabled && Boolean(sanitizeHref(s.url))
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setServerError(null);
    setSubmitted(false);

    // Silent honeypot spam trap
    if (form.honeypot?.trim()) {
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '', honeypot: '' });
      return;
    }

    const validationErrors = validateContactForm(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    // Client-side rate-limit cooldown (server trigger enforces it in PostgreSQL too)
    const lastSent = Number(window.localStorage.getItem(COOLDOWN_KEY) || 0);
    if (Date.now() - lastSent < COOLDOWN_MS) {
      setServerError('Please wait a minute before sending another message.');
      return;
    }

    if (!supabase) {
      setServerError(
        'The contact form database is not connected yet. Please email directly using the Email button, or configure Supabase in .env.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from('contact_messages').insert({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        status: 'unread',
      });

      if (error) {
        setServerError(error.message || 'Could not send your message. Please try again.');
        showToast('Failed to send message.', 'error');
        return;
      }

      window.localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '', honeypot: '' });
      setErrors({});
      showToast('Your message has been sent successfully!', 'success');
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'An unexpected error occurred. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative py-20 sm:py-24 bg-cloud dark:bg-navy border-t border-navy/5 dark:border-white/5"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get in Touch"
          title="Let's Connect"
          description="Interested in collaborating on Python applications, AI agents, or intelligent automation? Send a message below."
        />

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Contact info card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-5 glass-card p-7 space-y-6"
          >
            <div>
              <h3 className="text-lg font-bold text-navy dark:text-cloud">Contact Details</h3>
              <p className="mt-1.5 text-sm text-ink/70 dark:text-cloud/70 leading-relaxed">
                Reach out directly via email or use the secure contact form.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal dark:bg-cyan-brand/15 dark:text-cyan-brand">
                  <User className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink/55 dark:text-cloud/55">Name</p>
                  <p className="text-sm font-semibold text-navy dark:text-cloud">
                    {profile.full_name}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal dark:bg-cyan-brand/15 dark:text-cyan-brand">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-ink/55 dark:text-cloud/55">Email</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-sm font-semibold text-royal hover:text-cyan-glow dark:text-cyan-brand break-all transition-colors"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-royal/10 text-royal dark:bg-cyan-brand/15 dark:text-cyan-brand">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink/55 dark:text-cloud/55">Location</p>
                  <p className="text-sm font-semibold text-navy dark:text-cloud">
                    {profile.location}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <a href={`mailto:${profile.email}`} className="btn-secondary w-full">
                <Mail className="h-4 w-4" />
                Send an Email Directly
              </a>
            </div>

            {activeSocials.length > 0 && (
              <div className="border-t border-navy/10 pt-5 dark:border-white/10">
                <p className="text-xs font-semibold text-ink/55 dark:text-cloud/55 mb-3">
                  Social Profiles
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeSocials.map((social) => {
                    const href = sanitizeHref(social.url);
                    if (!href) return null;
                    return (
                      <a
                        key={social.id}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-navy/15 bg-white/70 text-navy hover:border-royal hover:text-royal dark:border-white/15 dark:bg-navy-soft/70 dark:text-cloud dark:hover:border-cyan-brand dark:hover:text-cyan-brand transition-colors"
                      >
                        <SocialIcon platform={social.platform} className="h-4 w-4" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>

          {/* Contact form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-7 glass-card p-7 sm:p-8"
          >
            {!isSupabaseConfigured && (
              <div className="mb-5">
                <ConfigBanner message="Supabase backend is not configured yet. Connect VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env to store contact messages securely in PostgreSQL. In the meantime, you can use the Email button." />
              </div>
            )}

            {submitted && (
              <div
                role="status"
                className="mb-5 flex items-start gap-3 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 text-sm text-emerald-800 dark:text-emerald-300"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Message sent successfully!</p>
                  <p className="text-xs mt-0.5 opacity-90">
                    Thank you for reaching out. Your message has been securely saved for {profile.full_name}.
                  </p>
                </div>
              </div>
            )}

            {serverError && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300"
              >
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Hidden honeypot field to trap automated spam bots */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-company">Leave this field blank</label>
                <input
                  id="contact-company"
                  name="company"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.honeypot}
                  onChange={(e) => setForm((f) => ({ ...f, honeypot: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="label-field">
                    Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={120}
                    placeholder="Your full name"
                    value={form.name}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, name: e.target.value }));
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    className="input-field"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="label-field">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    maxLength={254}
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => {
                      setForm((f) => ({ ...f, email: e.target.value }));
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    className="input-field"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="label-field">
                  Subject <span className="text-rose-500">*</span>
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  maxLength={200}
                  placeholder="How can we collaborate?"
                  value={form.subject}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, subject: e.target.value }));
                    if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                  }}
                  className="input-field"
                />
                {errors.subject && (
                  <p className="mt-1 text-xs text-rose-500">{errors.subject}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-message" className="label-field">
                  Message <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  maxLength={4000}
                  placeholder="Write your message here..."
                  value={form.message}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, message: e.target.value }));
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  className="input-field resize-y"
                />
                <div className="mt-1 flex items-center justify-between text-[11px] text-ink/50 dark:text-cloud/45">
                  <span>{errors.message ? <span className="text-rose-500">{errors.message}</span> : 'Minimum 10 characters'}</span>
                  <span>{form.message.length}/4000</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full sm:w-auto px-7 py-3"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
