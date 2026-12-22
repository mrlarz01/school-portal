import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { telLink, whatsappLink } from '../lib/enquiry';
import type {} from '../types';
import { Icon, type IconName } from './icon';

/** A stand-in mark, until a school can upload its own. */
export function SchoolMark({ className = 'size-10' }: { className?: string }) {
    return (
        <span
            className={`grid shrink-0 place-content-center rounded-control border border-line bg-white text-brand-dark ${className}`}
        >
            <Icon name="school" className="size-6" />
        </span>
    );
}

export type Contact = { icon: IconName; label: string; text: string; href?: string; action?: string };

/** The ways to reach the school that it has filled in. */
export function useContacts() {
    const { school } = usePage().props;
    const { contact_phone, contact_email, whatsapp, address, office_hours } = school;

    return {
        phone: contact_phone
            ? ({
                  icon: 'phone',
                  label: 'Phone',
                  text: contact_phone,
                  href: telLink(contact_phone),
                  action: 'Call now',
              } satisfies Contact)
            : null,
        whatsapp: whatsapp
            ? ({
                  icon: 'whatsapp',
                  label: 'WhatsApp',
                  text: whatsapp,
                  href: whatsappLink(whatsapp, 'Hello,'),
                  action: 'Start a chat',
              } satisfies Contact)
            : null,
        email: contact_email
            ? ({
                  icon: 'email',
                  label: 'Email',
                  text: contact_email,
                  href: `mailto:${contact_email}`,
                  action: 'Write an email',
              } satisfies Contact)
            : null,
        address: address
            ? ({
                  icon: 'pin',
                  label: 'Address',
                  text: address,
                  href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
                  action: 'Open in Google Maps',
              } satisfies Contact)
            : null,
        hours: office_hours
            ? ({ icon: 'clock', label: 'Office hours', text: office_hours } satisfies Contact)
            : null,
    };
}

/** An icon tile with a small label over a line of text. */
export function ContactLine({ contact, dark = false }: { contact: Contact; dark?: boolean }) {
    const { icon, label, text, href } = contact;

    return (
        <div className="relative min-h-9.5 pl-12.5">
            <dt className={`text-xs tracking-wider uppercase ${dark ? 'text-white/80' : 'text-muted'}`}>
                <span
                    className={`absolute top-0 left-0 grid size-9.5 place-content-center rounded-control ${
                        dark
                            ? 'border border-white/20 bg-white/10 text-white'
                            : 'bg-brand-tint text-brand-dark'
                    }`}
                >
                    <Icon name={icon} className="size-4.5" />
                </span>
                {label}
            </dt>
            <dd className="text-sm font-semibold wrap-anywhere">
                {href ? (
                    <a href={href} className="hover:underline">
                        {text}
                    </a>
                ) : (
                    text
                )}
            </dd>
        </div>
    );
}

/** The small capitals over a heading. */
export function Eyebrow({ children }: { children: ReactNode }) {
    return (
        <p className="mb-4 inline-block rounded-full border border-brand/20 bg-brand-tint px-3.5 py-1 text-xs font-bold tracking-wider text-brand-dark uppercase">
            {children}
        </p>
    );
}
