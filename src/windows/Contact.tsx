import { useState, type ComponentType } from 'react';
import { Check, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { SiGithub, SiTelegram } from 'react-icons/si';
import { WindowFrame } from '@/components/window/WindowFrame';
import { contacts } from '@/data/contacts';
import { profile } from '@/data/profile';
import { avatar } from '@/data/photos';
import { copyText } from '@/lib/actions';

interface Card {
  id: string;
  label: string;
  value: string;
  href: string;
  color: string;
  icon: ComponentType<{ className?: string }>;
  external?: boolean;
  /** Text copied by the small copy button. */
  copy?: string;
}

const byId = (id: 'telegram' | 'email' | 'phone') => contacts.find((c) => c.id === id);
const telegram = byId('telegram');
const email = byId('email');
const phone = byId('phone');

/** Card colours from the reference design. */
const cards: Card[] = [
  ...(telegram ? [{ id: 'telegram', label: telegram.label, value: telegram.value, href: telegram.href, color: '#05b6f6', icon: SiTelegram, external: true }] : []),
  { id: 'github', label: 'GitHub', value: profile.github.username, href: profile.github.url, color: '#f4656b', icon: SiGithub, external: true },
  ...(email ? [{ id: 'email', label: email.label, value: email.value, href: email.href, color: '#ff866b', icon: Mail, copy: email.value }] : []),
  ...(phone ? [{ id: 'phone', label: phone.label, value: phone.value, href: phone.href, color: '#4bcb63', icon: Phone, copy: phone.value }] : []),
];

function ContactCard({ card }: { card: Card }) {
  const [copied, setCopied] = useState(false);
  const Icon = card.icon;
  return (
    <li className="relative">
      <a
        href={card.href}
        target={card.external ? '_blank' : undefined}
        rel={card.external ? 'noopener noreferrer' : undefined}
        className="flex h-28 flex-col justify-between rounded-xl p-4 text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
        style={{ background: card.color }}
      >
        <Icon className="size-6" />
        <span className="min-w-0">
          <span className="block text-sm font-semibold">{card.label}</span>
          <span className="block truncate text-xs opacity-90">{card.value}</span>
        </span>
      </a>
      {card.copy && (
        <button
          type="button"
          aria-label={copied ? `${card.label} copied` : `Copy ${card.label.toLowerCase()}`}
          title={copied ? 'Copied!' : 'Copy'}
          onClick={async () => {
            if (await copyText(card.copy!)) {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            }
          }}
          className="absolute top-3 right-3 grid size-7 place-items-center rounded-full bg-white/20 text-white transition hover:bg-white/35"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>
      )}
    </li>
  );
}

/** Contacts: how to reach Maxmudjon. */
export function Contact() {
  return (
    <WindowFrame id="contact" label="Contact" title="Contact Me" className="w-[34rem]" canMaximize={false} mobileBodyClassName="overflow-y-auto">
      <div className="space-y-5 p-6 max-sm:p-5">
        <div className="flex items-center gap-4">
          <img src={avatar.thumb} alt={avatar.alt} className="size-20 shrink-0 rounded-full object-cover shadow-sm" style={{ objectPosition: avatar.position }} />
          <div>
            <h3 className="text-xl font-semibold">Let’s Connect</h3>
            <p className="mt-0.5 flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
              <MapPin className="size-3.5" aria-hidden="true" />
              {profile.location}
            </p>
          </div>
        </div>
        <p className="text-[15px] leading-relaxed text-gray-600 dark:text-gray-300">
          Have a project in mind, a role to fill, or just want to talk frontend? Pick whatever is easiest for you — I’m always happy to chat.
        </p>
        <ul className="grid grid-cols-2 gap-3">
          {cards.map((card) => (
            <ContactCard key={card.id} card={card} />
          ))}
        </ul>
      </div>
    </WindowFrame>
  );
}
