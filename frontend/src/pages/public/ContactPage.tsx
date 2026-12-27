import { useState } from 'react';
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Send } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

import { useSeo } from '@/hooks/useSeo';
import type { PublicSiteContext } from '@/layouts/PublicLayout';
import { ApiError, isSafeHttpUrl } from '@/services/api';
import { publicApi } from '@/services/portfolioApi';

export function ContactPage() {
  const { profile, settings } = useOutletContext<PublicSiteContext>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  useSeo({
    title: 'Contact — Mahibul Hasan',
    description: 'Send a message to Mahibul Hasan regarding Python Django roles, internships, or collaborations.',
  });

  const validateClient = () => {
    const errs: Record<string, string[]> = {};
    if (name.trim().length < 2) errs.name = ['Please enter at least 2 characters.'];
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = ['Please enter a valid email address.'];
    }
    if (subject.trim().length < 3) errs.subject = ['Subject must be at least 3 characters.'];
    if (message.trim().length < 10) errs.message = ['Message must be at least 10 characters.'];
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setErrorMsg('Please review the highlighted fields.');
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await publicApi.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
        website,
      });
      setSuccessMsg(res.detail);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setWebsite('');
    } catch (err) {
      if (err instanceof ApiError) {
        setFieldErrors(err.fieldErrors);
        setErrorMsg(err.message);
      } else {
        setErrorMsg('Failed to send message. Please try again later.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const contactEmail = settings?.contact_email || profile?.email || '';

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="mb-10">
        <p className="text-xs font-semibold tracking-widest text-blue-400 uppercase">Contact</p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Get in Touch
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-400 sm:text-base">
          Have a role, internship opportunity, or project inquiry? Send a message using the form below.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/85 p-6">
            <h2 className="text-base font-semibold text-white">Contact Details</h2>
            <div className="mt-4 space-y-3 text-sm text-slate-300">
              {contactEmail ? (
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  <a href={`mailto:${contactEmail}`} className="transition hover:text-white">
                    {contactEmail}
                  </a>
                </p>
              ) : (
                <p className="text-slate-400">
                  Direct contact email can be configured in Site Settings or Profile.
                </p>
              )}
              {profile?.location && (
                <p className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-blue-400" aria-hidden="true" />
                  {profile.location}
                </p>
              )}
            </div>

            {(isSafeHttpUrl(profile?.github_url) || isSafeHttpUrl(profile?.linkedin_url)) && (
              <div className="mt-6 flex flex-wrap gap-3 border-t border-[#1E2D4A] pt-5">
                {isSafeHttpUrl(profile?.github_url) && (
                  <a
                    href={profile!.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0B1221] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#2563EB]"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                )}
                {isSafeHttpUrl(profile?.linkedin_url) && (
                  <a
                    href={profile!.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#1E2D4A] bg-[#0B1221] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#2563EB]"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          <form
            noValidate
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#1E2D4A] bg-[#111B2E]/85 p-6 sm:p-8"
          >
            {successMsg && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-200"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </div>
            )}
            {errorMsg && (
              <div
                role="alert"
                className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            {/* Honeypot field hidden from human users */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-slate-200">
                  Name <span className="text-rose-400">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#2563EB] focus:outline-none"
                  placeholder="Your full name"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.name[0]}</p>
                )}
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-slate-200">
                  Email <span className="text-rose-400">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#2563EB] focus:outline-none"
                  placeholder="you@example.com"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-xs text-rose-400">{fieldErrors.email[0]}</p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium text-slate-200">
                Subject <span className="text-rose-400">*</span>
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                aria-invalid={Boolean(fieldErrors.subject)}
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#2563EB] focus:outline-none"
                placeholder="Role inquiry, collaboration, or question"
              />
              {fieldErrors.subject && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.subject[0]}</p>
              )}
            </div>

            <div className="mt-5">
              <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-slate-200">
                Message <span className="text-rose-400">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={6}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                aria-invalid={Boolean(fieldErrors.message)}
                className="w-full rounded-xl border border-[#1E2D4A] bg-[#0B1221] px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-[#2563EB] focus:outline-none"
                placeholder="Tell me about the opportunity or message..."
              />
              {fieldErrors.message && (
                <p className="mt-1 text-xs text-rose-400">{fieldErrors.message[0]}</p>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 transition hover:bg-[#1D4ED8] disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
