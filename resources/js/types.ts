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
};

/** Page content, declared in App\Support\SchoolSettings. */
export type Statistic = { value: string; label: string };
export type Described = { name: string; description: string };
export type Testimonial = { quote: string; name: string; relation: string };
export type NewsItem = { title: string; date: string; summary: string; body?: string };
export type Faq = { question: string; answer: string };
export type GalleryImage = { image: string; caption: string };

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            origin: string;
            school: School;
            user: { name: string } | null;
            status: string | null;
        };
    }
}
