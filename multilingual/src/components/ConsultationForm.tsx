import React, { useState, useId } from 'react';
import { Send, MessageCircle, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';

interface ConsultationFormProps {
  onClose?: () => void;
  titleId?: string;
  headingTag?: 'h2' | 'h3';
}

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mljbrgbp';
const SUBMISSION_COOLDOWN_KEY = 'udmideas_consultation_last_submit_at';
const SUBMISSION_COOLDOWN_MS = 60_000;

const SERVICE_OPTIONS = [
  'Website Design & Development (Custom Code)',
  'React Js & Headless Web Applications',
  'Custom WordPress & WooCommerce',
  'Laravel & CodeIgniter Frameworks',
  'Scalable Magento eCommerce',
  'International Multilingual SEO',
  'AEO (Answer Engine Optimization)',
  'GEO (Generative Engine Optimization)',
  'Social Media Marketing & Video Creation',
  'Pay Per Click (PPC) & Google Ads'
] as const;

const REGION_OPTIONS = [
  'USA (New York, California, Texas & Nationwide)',
  'Latin America (Brazil, Mexico, Colombia & LATAM)',
  'European Union (France, Germany, Spain, Switzerland, Poland)',
  'Israel (Tel Aviv, Jerusalem)',
  'Arabic World (UAE, Saudi Arabia, Qatar & GCC)',
  'Global Cross-Border Multi-Region'
] as const;

const FULL_NAME_REGEX = /^[A-Za-z]+(?:\s[A-Za-z]+)*$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^\+?[0-9\s\-()]{7,20}$/;

const DUMMY_NAME_TOKENS = new Set([
  'test',
  'testing',
  'tester',
  'asdf',
  'asdfg',
  'asdfgh',
  'qwerty',
  'zxcv',
  'zxcvb',
  'fake',
  'dummy',
  'spam',
  'admin',
  'null',
  'undefined',
  'none',
  'abc',
  'abcd',
  'abcde',
  'xyz',
  'foo',
  'bar',
  'foobar',
  'aaa',
  'xxx'
]);

const DUMMY_EMAIL_LOCALS = new Set([
  'test',
  'testing',
  'tester',
  'asdf',
  'asdfg',
  'qwerty',
  '123',
  '1234',
  '12345',
  '123456',
  'fake',
  'dummy',
  'spam',
  'none',
  'null',
  'abc',
  'abcd',
  'xyz',
  'aaa',
  'aaaa',
  'xxx',
  'xxxx'
]);

const DUMMY_EMAIL_DOMAINS = new Set([
  'test.com',
  'test.org',
  'test.net',
  'example.com',
  'example.org',
  'example.net',
  'fake.com',
  'asdf.com',
  'qwerty.com',
  '123.com',
  'abc.com',
  'aaa.com',
  'xxx.com',
  'mailinator.com'
]);

const DUMMY_PHONE_SEQUENCES = new Set([
  '0123456789',
  '1234567890',
  '9876543210',
  '1234567',
  '12345678',
  '123456789',
  '7654321',
  '87654321',
  '987654321'
]);

const INJECTION_PATTERN_REGEX =
  /<\s*\/?\s*(?:script|iframe|object|embed|style|svg|math|form)\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|\bon(?:error|load|click|mouseover|focus|submit)\s*=/i;

function readStoredLastSubmitAt(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(SUBMISSION_COOLDOWN_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredLastSubmitAt(timestamp: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SUBMISSION_COOLDOWN_KEY, String(timestamp));
  } catch {
    // Ignore storage write errors in restricted browsing contexts
  }
}

function sanitizeMessage(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/(?:javascript|vbscript)\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function validateFullName(rawName: string): string | null {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return 'Please enter your full name.';
  }
  if (trimmed.length < 2 || trimmed.length > 100) {
    return 'Full name must be between 2 and 100 characters.';
  }
  if (!FULL_NAME_REGEX.test(trimmed)) {
    return 'Full name may contain only English letters (A–Z) and single spaces between words.';
  }

  const lettersOnly = trimmed.replace(/\s+/g, '').toLowerCase();
  if (/(.)\1{3,}/i.test(lettersOnly) || new Set(lettersOnly).size < 2) {
    return 'Please enter a valid full name without repeated spam characters.';
  }

  const tokens = trimmed.toLowerCase().split(' ');
  const allDummyTokens = tokens.every((t) => DUMMY_NAME_TOKENS.has(t));
  const hasConsonantGibberish = tokens.some(
    (t) => t.length >= 5 && !/[aeiouy]/i.test(t)
  );
  if (allDummyTokens || hasConsonantGibberish) {
    return 'Please enter your real full name so Arun and our team can address you properly.';
  }

  return null;
}

function validateEmail(rawEmail: string): string | null {
  const trimmed = rawEmail.trim();
  if (!trimmed) {
    return 'Please enter your work email address.';
  }
  if (trimmed.length > 150) {
    return 'Email address must be 150 characters or fewer.';
  }
  if (trimmed.includes('..') || !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address (e.g., name@company.com).';
  }

  const [localPart, domainPart] = trimmed.toLowerCase().split('@');
  if (
    !localPart ||
    !domainPart ||
    localPart.startsWith('.') ||
    localPart.endsWith('.') ||
    domainPart.startsWith('-') ||
    domainPart.endsWith('-') ||
    domainPart.startsWith('.') ||
    domainPart.endsWith('.')
  ) {
    return 'Please enter a valid email address (e.g., name@company.com).';
  }

  if (
    DUMMY_EMAIL_LOCALS.has(localPart) ||
    DUMMY_EMAIL_DOMAINS.has(domainPart) ||
    /^(?:asdf|qwerty|1234?5?6?)$/i.test(localPart) ||
    /(.)\1{4,}/i.test(localPart)
  ) {
    return 'Please enter a valid business or personal email address rather than a test placeholder.';
  }

  return null;
}

function validatePhone(rawPhone: string): string | null {
  const trimmed = rawPhone.trim();
  if (!trimmed) {
    return 'Please enter your phone or WhatsApp number.';
  }
  if (trimmed.length > 20 || !PHONE_REGEX.test(trimmed)) {
    return 'Phone number may include only digits, spaces, hyphens, parentheses, and an optional leading +.';
  }

  const digitsOnly = trimmed.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 15) {
    return 'Phone number must contain between 7 and 15 digits.';
  }
  if (
    /^(\d)\1+$/.test(digitsOnly) ||
    /(\d)\1{6,}/.test(digitsOnly) ||
    DUMMY_PHONE_SEQUENCES.has(digitsOnly)
  ) {
    return 'Please enter a real phone or WhatsApp number without repeated or placeholder digits.';
  }

  return null;
}

function validateAndSanitizeMessage(rawMessage: string): {
  error: string | null;
  sanitized: string;
} {
  const trimmed = rawMessage.trim();
  if (!trimmed) {
    return { error: 'Please describe your project details and goals.', sanitized: '' };
  }
  if (trimmed.length > 2000) {
    return { error: 'Project details must be 2,000 characters or fewer.', sanitized: '' };
  }
  if (INJECTION_PATTERN_REGEX.test(trimmed)) {
    return {
      error: 'HTML tags, scripts, or unsafe code patterns are not allowed in project details.',
      sanitized: ''
    };
  }

  const sanitized = sanitizeMessage(trimmed);
  const nonWhitespace = sanitized.replace(/\s+/g, '');
  if (nonWhitespace.length < 10) {
    return {
      error: 'Please provide at least 10 characters describing your project details and goals.',
      sanitized: ''
    };
  }

  const alnumChars = sanitized.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (/(.)\1{5,}/i.test(nonWhitespace) || new Set(alnumChars).size < 4) {
    return {
      error: 'Please enter meaningful project details without repeated spam characters.',
      sanitized: ''
    };
  }

  return { error: null, sanitized };
}

export const ConsultationForm: React.FC<ConsultationFormProps> = ({
  onClose,
  titleId,
  headingTag = 'h3'
}) => {
  const formId = useId();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service: SERVICE_OPTIONS[0] as string,
    region: REGION_OPTIONS[0] as string,
    message: ''
  });
  const [honeypot, setHoneypot] = useState('');
  const [lastSubmittedAt, setLastSubmittedAt] = useState<number>(() => readStoredLastSubmitAt());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Silent honeypot trap: simulate success without hitting Formspree if filled by a bot
    if (honeypot.trim().length > 0) {
      setIsSuccess(true);
      setHoneypot('');
      setFormData({
        name: '',
        email: '',
        phone: '',
        service: SERVICE_OPTIONS[0],
        region: REGION_OPTIONS[0],
        message: ''
      });
      return;
    }

    // 60-second submission cooldown (React state + localStorage shared across forms/tabs)
    const latestSubmitAt = Math.max(lastSubmittedAt, readStoredLastSubmitAt());
    const elapsedMs = Date.now() - latestSubmitAt;
    if (latestSubmitAt > 0 && elapsedMs < SUBMISSION_COOLDOWN_MS) {
      const remainingSeconds = Math.max(
        1,
        Math.ceil((SUBMISSION_COOLDOWN_MS - elapsedMs) / 1000)
      );
      setErrorMessage(
        `Please wait ${remainingSeconds} second${remainingSeconds === 1 ? '' : 's'} before submitting another consultation request.`
      );
      return;
    }

    // Strict field-by-field validation
    const nameError = validateFullName(formData.name);
    if (nameError) {
      setErrorMessage(nameError);
      return;
    }

    const emailError = validateEmail(formData.email);
    if (emailError) {
      setErrorMessage(emailError);
      return;
    }

    const phoneError = validatePhone(formData.phone);
    if (phoneError) {
      setErrorMessage(phoneError);
      return;
    }

    const trimmedService = formData.service.trim();
    if (!trimmedService || !(SERVICE_OPTIONS as readonly string[]).includes(trimmedService)) {
      setErrorMessage('Please select a service of interest.');
      return;
    }

    const trimmedRegion = formData.region.trim();
    if (!trimmedRegion || !(REGION_OPTIONS as readonly string[]).includes(trimmedRegion)) {
      setErrorMessage('Please select your target geographic region.');
      return;
    }

    const { error: messageError, sanitized: sanitizedMessage } = validateAndSanitizeMessage(
      formData.message
    );
    if (messageError) {
      setErrorMessage(messageError);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          service: trimmedService,
          region: trimmedRegion,
          message: sanitizedMessage
        })
      });

      if (response.ok) {
        const now = Date.now();
        setLastSubmittedAt(now);
        writeStoredLastSubmitAt(now);
        setIsSuccess(true);
        setFormData({
          name: '',
          email: '',
          phone: '',
          service: SERVICE_OPTIONS[0],
          region: REGION_OPTIONS[0],
          message: ''
        });
      } else {
        const data = await response.json().catch(() => null);
        const errorDetail =
          data?.errors?.map((err: { message?: string }) => err.message).filter(Boolean).join(', ') ||
          'Submission failed. Please try again or reach out directly via WhatsApp (+91-9521186150) or email (info@udmideasusa.com).';
        setErrorMessage(errorDetail);
      }
    } catch {
      setErrorMessage(
        'Unable to connect to the form server. Please try again or contact us directly via WhatsApp (+91-9521186150) or email (info@udmideasusa.com).'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const HeadingTag = headingTag;

  if (isSuccess) {
    return (
      <div className="text-center py-8 sm:py-10 space-y-4">
        <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 id={titleId} className="text-xl sm:text-2xl font-bold text-[#0F172A]">
          Thank you! Your consultation request has been sent.
        </h3>
        <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
          We will get back to you within 4 hours.
        </p>
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href="https://wa.me/919521186150?text=Hello%20Arun,%20I%20just%20submitted%20a%20consultation%20request%20on%20UDMIDEAS."
            target="_blank"
            rel="noopener"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm hover:shadow-md transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp (+91-9521186150)</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setIsSuccess(false);
              if (onClose) onClose();
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {onClose ? 'Close' : 'Submit Another Request'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="text-left">
      <div className={`mb-6 ${onClose ? 'pr-8' : ''}`}>
        <div className="text-[12px] font-semibold text-[#1D4ED8] uppercase tracking-[0.08em] mb-1">
          – DIRECT CONSULTATION WITH FOUNDER ARUN
        </div>
        <HeadingTag id={titleId} className="text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
          Request Free Consultation to Grow Business 2027-2028
        </HeadingTag>
        <p className="text-xs text-[#475569] mt-1.5 leading-relaxed">
          15+ Years Agency Heritage · Custom Coding Only · Guaranteed 4-Hour Response Time - Website Design Development Services - SEO Services - AEO - GEO - SMM - PPC - Video Creation - Digital marketing Solutions
        </p>
      </div>

      {/* Quick WhatsApp Bar */}
      <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <MessageCircle className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="text-xs">
            <div className="font-semibold text-[#0F172A]">Need an immediate answer?</div>
            <div className="text-[#475569]">
              WhatsApp Hotline: <span className="font-semibold text-[#0F172A]">+91-9521186150</span>
            </div>
          </div>
        </div>
        <a
          href="https://wa.me/919521186150?text=Hello%20UDMIDEAS,%20I%20want%20to%20discuss%20a%20website%20and%20marketing%20project."
          target="_blank"
          rel="noopener"
          className="w-full sm:w-auto text-center px-4 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white font-semibold text-xs shadow-sm transition-all shrink-0"
        >
          Open WhatsApp
        </a>
      </div>

      {/* Error Notification Alert */}
      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-semibold text-red-900">Unable to send request</div>
            <div className="mt-0.5">{errorMessage}</div>
          </div>
        </div>
      )}

      {/* Standardized Consultation Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Visually off-screen honeypot trap for automated spam bots */}
        <input
          id={`${formId}-gotcha`}
          name="_gotcha"
          type="text"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="sr-only"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`${formId}-name`} className="block text-xs font-semibold text-[#0F172A] mb-1">
              Your Full Name *
            </label>
            <input
              id={`${formId}-name`}
              name="name"
              type="text"
              required
              maxLength={100}
              disabled={isSubmitting}
              placeholder="e.g. John Doe"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor={`${formId}-email`} className="block text-xs font-semibold text-[#0F172A] mb-1">
              Work Email *
            </label>
            <input
              id={`${formId}-email`}
              name="email"
              type="email"
              required
              maxLength={150}
              disabled={isSubmitting}
              placeholder="name@company.com"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:opacity-60"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor={`${formId}-phone`} className="block text-xs font-semibold text-[#0F172A] mb-1">
              Phone / WhatsApp Number
            </label>
            <input
              id={`${formId}-phone`}
              name="phone"
              type="tel"
              required
              maxLength={20}
              disabled={isSubmitting}
              placeholder="+1 (555) 000-0000"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:opacity-60"
            />
          </div>

          <div>
            <label htmlFor={`${formId}-service`} className="block text-xs font-semibold text-[#0F172A] mb-1">
              Service of Interest
            </label>
            <select
              id={`${formId}-service`}
              name="service"
              required
              disabled={isSubmitting}
              value={formData.service}
              onChange={(e) => setFormData({ ...formData, service: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:opacity-60"
            >
              {SERVICE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor={`${formId}-region`} className="block text-xs font-semibold text-[#0F172A] mb-1">
            Target Geographic Region
          </label>
          <select
            id={`${formId}-region`}
            name="region"
            required
            disabled={isSubmitting}
            value={formData.region}
            onChange={(e) => setFormData({ ...formData, region: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] focus:bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:opacity-60"
          >
            {REGION_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${formId}-message`} className="block text-xs font-semibold text-[#0F172A] mb-1">
            Project Details &amp; Goals
          </label>
          <textarea
            id={`${formId}-message`}
            name="message"
            required
            maxLength={2000}
            rows={3}
            disabled={isSubmitting}
            placeholder="Describe your current platform, target languages, and desired timeline..."
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#0F172A] placeholder-slate-400 focus:bg-white focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15 disabled:opacity-60"
          />
        </div>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-[11px] text-[#475569] text-center sm:text-left">
            🔒 Direct delivery to <span className="text-[#0F172A] font-semibold font-mono">info@udmideasusa.com</span> · Strict NDA protected.
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow-md transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <span>Submit Consultation Request</span>
                <Send className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

