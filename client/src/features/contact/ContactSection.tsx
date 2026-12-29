import { useState, type FormEvent, type ReactNode } from 'react';
import { FileText, Mail, MapPin, Phone } from 'lucide-react';
import { PERSONAL_INFO } from '@shared/const';

const INITIAL_FORM = {
  name: '',
  email: '',
  company: '',
  message: '',
  website: '',
};

function Tile({
  icon,
  label,
  value,
  href,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  const body = (
    <>
      <i>{icon}</i>
      <span>
        <small>{label}</small>
        {value}
      </span>
    </>
  );
  return href ? (
    <a className="tile" href={href}>
      {body}
    </a>
  ) : (
    <div className="tile">{body}</div>
  );
}

export default function ContactSection() {
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [sending, setSending] = useState(false);
  const [note, setNote] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;

    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      setNote('Please fill in your name, email address, and message.');
      return;
    }

    setSending(true);
    setNote('Sending...');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formState),
      });

      let data: { success?: boolean; message?: string } | null = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (res.ok && data?.success) {
        setFormState(INITIAL_FORM);
        setNote('Message sent. I will get back to you shortly.');
      } else {
        setNote(
          data?.message || `Could not send your message. Please email ${PERSONAL_INFO.email} directly.`
        );
      }
    } catch {
      setNote(`Could not reach the server. Please email ${PERSONAL_INFO.email} directly.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="flow" id="contact">
      <div className="wrap">
        <div className="stage" data-shape="link" />
        <div className="intro">
          <h2 className="tl">Get in touch</h2>
          <p className="lead tl">
            Send a message to discuss project collaborations, AI pipelines, or software development.
          </p>
        </div>
        <div className="cgrid">
          <div className="tiles tl">
            <Tile
              icon={<Mail size={20} aria-hidden="true" />}
              label="Email"
              value={PERSONAL_INFO.email}
              href={`mailto:${PERSONAL_INFO.email}`}
            />
            <Tile
              icon={<Phone size={20} aria-hidden="true" />}
              label="Phone"
              value={PERSONAL_INFO.mobile}
              href={`tel:+91${PERSONAL_INFO.mobile}`}
            />
            <Tile
              icon={<MapPin size={20} aria-hidden="true" />}
              label="Location"
              value={PERSONAL_INFO.location}
            />
            <Tile
              icon={<FileText size={20} aria-hidden="true" />}
              label="Resume"
              value="Open the PDF"
              href={PERSONAL_INFO.resumeUrl}
            />
          </div>
          <form className="box tl" onSubmit={handleSubmit}>
            <div className="hp-field" aria-hidden="true">
              <label htmlFor="contact-website">
                Website
                <input
                  id="contact-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formState.website}
                  onChange={(e) => setFormState((s) => ({ ...s, website: e.target.value }))}
                />
              </label>
            </div>
            <div className="two">
              <label htmlFor="contact-name">
                Full name
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  value={formState.name}
                  onChange={(e) => setFormState((s) => ({ ...s, name: e.target.value }))}
                />
              </label>
              <label htmlFor="contact-email">
                Email address
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={formState.email}
                  onChange={(e) => setFormState((s) => ({ ...s, email: e.target.value }))}
                />
              </label>
            </div>
            <label htmlFor="contact-company">
              Company or college (optional)
              <input
                id="contact-company"
                name="company"
                type="text"
                autoComplete="organization"
                maxLength={150}
                value={formState.company}
                onChange={(e) => setFormState((s) => ({ ...s, company: e.target.value }))}
              />
            </label>
            <label htmlFor="contact-message">
              Message
              <textarea
                id="contact-message"
                name="message"
                required
                maxLength={5000}
                value={formState.message}
                onChange={(e) => setFormState((s) => ({ ...s, message: e.target.value }))}
              />
            </label>
            <button type="submit" className="btn main" disabled={sending}>
              {sending ? 'Sending...' : 'Send message'}
            </button>
            <p className="note" role="status">
              {note}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
