'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const navItems = [
  { href: '/', label: 'Нүүр' },
  { href: '/about', label: 'Бидний тухай' },
  { href: '/services', label: 'Үйлчилгээ' },
  { href: '/news', label: 'Мэдээ' },
  { href: '/membership', label: 'Гишүүнчлэл' },
  { href: '/careers', label: 'Ажлын байр' },
  { href: '/contact', label: 'Холбоо барих' }
];

export default function Header({ contact = { email: 'admin@sosmedica.mn', phones: ['11-464325 /26 /27', '91913122'] } }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinkClass = (href) => {
    const active = isActive(href);
    return [
      'rounded-full px-4 py-2 text-[17px] font-bold tracking-tight transition-all duration-200',
      active
        ? 'bg-[var(--brand-soft)] text-[var(--brand)] shadow-sm'
        : 'text-[var(--brand-dark)] hover:bg-slate-100 hover:text-[var(--brand)]'
    ].join(' ');
  };

  const primaryPhone = contact.phones?.[0] ?? '11-464325 /26 /27';
  const secondaryPhone = contact.phones?.[1] ?? '91913122';

  return (
    <header className="sticky top-0 z-50 border-b-2 border-slate-200/70 bg-white/72 backdrop-blur-md shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
      <div className="hidden border-b border-slate-200/70 lg:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-2 text-sm text-slate-600 xl:px-8">
          <a href={`mailto:${contact.email}`} className="inline-flex items-center gap-2 transition hover:text-[var(--brand)]">
            <i className="bi bi-envelope text-base"></i>
            <span>{contact.email}</span>
          </a>

          <div className="flex flex-wrap items-center gap-6">
            <a href={`tel:${primaryPhone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 transition hover:text-[var(--brand)]">
              <i className="bi bi-telephone text-base"></i>
              <span>{primaryPhone}</span>
            </a>
            <span className="h-4 w-px bg-black/30"></span>
            <a href={`tel:${secondaryPhone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 transition hover:text-[var(--brand)]">
              <i className="bi bi-telephone text-base"></i>
              <span>{secondaryPhone}</span>
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 xl:px-8">
        <Link href="/" aria-label="SOS Medica Mongolia" onClick={() => setOpen(false)} className="shrink-0">
          <img src="/img/sosmedicalogo.png" alt="SOS Medica Mongolia" className="h-12 w-auto sm:h-16" />
        </Link>

        <button
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 text-[var(--brand-dark)] shadow-sm transition hover:border-[var(--brand)] hover:text-[var(--brand)] lg:hidden"
        >
          <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'} text-2xl`}></i>
        </button>

        <div className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className={navLinkClass(item.href)}>
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
