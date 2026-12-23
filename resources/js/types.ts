/** Sent with every page, for the header and footer. */
export type School = {
    school_name: string;
    tagline: string | null;
    contact_phone: string | null;
    contact_email: string | null;
    whatsapp: string | null;
    address: string | null;
    office_hours: string | null;
    admissions_note: string | null;
    footer_text: string | null;
};

/** What an account may do, declared in App\Enums\Permission. */
export type Permission =
    'admissions.view' | 'admissions.decide' | 'students.view' | 'students.edit' | 'staff.manage';

/** Page content, declared in App\Support\SchoolSettings. */
export type Statistic = { value: string; label: string };
export type Described = { name: string; description: string };
export type Highlight = { text: string };
/** The rating is a whole number from 1 to 5, as text. */
export type Testimonial = { quote: string; name: string; relation: string; rating?: string };
export type NewsItem = { title: string; date: string; summary: string; body?: string; image?: string };
export type Faq = { question: string; answer: string };
export type GalleryImage = { image: string; caption: string };

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            origin: string;
            school: School;
            classes: string[];
            user: { name: string; permissions: Permission[] } | null;
            status: string | null;
        };
        /** Sent once and never kept in the browser's history. */
        flashDataType: { link?: string };
    }
}
