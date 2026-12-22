import { isBlank, isPhone } from './checks';

export type Enquiry = { name: string; phone: string; class_name: string; message: string };

export function checkEnquiry({ name, phone }: Enquiry): Partial<Record<keyof Enquiry, string>> {
    return {
        ...(isBlank(name) && { name: 'Enter your name.' }),
        ...(!isPhone(phone) && { phone: 'Enter a complete phone number, so we can reply.' }),
    };
}

export function enquiryText({ name, phone, class_name, message }: Enquiry): string {
    const lines = [`Name: ${name.trim()}`, `Phone: ${phone.trim()}`];
    if (class_name) lines.push(`Class: ${class_name}`);
    if (!isBlank(message)) lines.push('', message.trim());

    return lines.join('\n');
}

export const whatsappLink = (number: string, text: string) =>
    `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

export const mailtoLink = (email: string, subject: string, body: string) =>
    `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const telLink = (number: string) => `tel:${number.replace(/[^\d+]/g, '')}`;
