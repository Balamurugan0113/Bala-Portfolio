import { useEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { MARK } from '../Loader';

const NAV_LINKS = [
  ['Home', 'hero'],
  ['About', 'about'],
  ['Projects', 'films'],
  ['Skills', 'skills'],
  ['Education', 'education'],
  ['Experience', 'exp'],
  ['Contact', 'contact'],
] as const;

export default function Header() {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const light = theme === 'light';

  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const wasOpenRef = useRef(false);
  const returnFocusRef = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        if (returnFocusRef.current) {
          returnFocusRef.current = false;
          menuBtnRef.current?.focus();
        }
      }
      return;
    }

    wasOpenRef.current = true;
    returnFocusRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const frame = requestAnimationFrame(() => {
      linkRefs.current[0]?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        returnFocusRef.current = true;
        setOpen(false);
        return;
      }

      if (e.key === 'Tab') {
        const focusables = [
          menuBtnRef.current,
          ...linkRefs.current,
        ].filter((el): el is HTMLButtonElement | HTMLAnchorElement => el !== null);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const idx = focusables.indexOf(active as HTMLButtonElement | HTMLAnchorElement);

        if (e.shiftKey) {
          if (idx <= 0) {
            e.preventDefault();
            last.focus();
          }
        } else if (idx === -1 || idx === focusables.length - 1) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleToggleMenu = () => {
    if (open) {
      returnFocusRef.current = true;
    }
    setOpen((prev) => !prev);
  };

  const handleLinkClick = () => {
    returnFocusRef.current = false;
    setOpen(false);
  };

  return (
    <>
      <header>
        <button
          ref={menuBtnRef}
          type="button"
          className="sq"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="menu"
          onClick={handleToggleMenu}
        >
          <svg width="24" height="24" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8" aria-hidden="true">
            <path d={open ? 'M22 22L78 78M78 22L22 78' : MARK} />
          </svg>
        </button>
        <button
          type="button"
          className="sq"
          aria-label={light ? 'Use dark theme' : 'Use light theme'}
          onClick={toggleTheme}
        >
          {light ? <Moon size={20} aria-hidden="true" /> : <Sun size={20} aria-hidden="true" />}
        </button>
      </header>
      <nav
        id="menu"
        className={open ? 'on' : undefined}
        aria-label="Main"
        aria-hidden={!open}
      >
        {NAV_LINKS.map(([label, id], idx) => (
          <a
            key={id}
            ref={(node) => {
              linkRefs.current[idx] = node;
            }}
            href={`#${id}`}
            tabIndex={open ? 0 : -1}
            onClick={handleLinkClick}
          >
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}
