export type School = {
    school_name: string;
    tagline: string | null;
    contact_phone: string | null;
    contact_email: string | null;
};

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            school: School;
            user: { name: string } | null;
            status: string | null;
        };
    }
}
