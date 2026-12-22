import { usePage } from '@inertiajs/react';
import {
    AdmissionBand,
    DescribedList,
    ImageCredit,
    Photo,
    Statistics,
    Testimonials,
} from '@/components/content';
import { PageIntro, PublicLayout, Section } from '@/components/public-layout';
import type { Described, GalleryImage, Statistic, Testimonial } from '@/types';

type Props = {
    story: string | null;
    achievement: string | null;
    statistics: Statistic[];
    strengths: Described[];
    gallery: GalleryImage[];
    testimonials: Testimonial[];
};

export default function About({ story, achievement, statistics, strengths, gallery, testimonials }: Props) {
    const { school } = usePage().props;

    return (
        <PublicLayout title="About" description={story ?? `About ${school.school_name}.`}>
            <PageIntro title={`About ${school.school_name}`} intro={story}>
                {statistics.length > 0 && (
                    <div className="mt-14">
                        <Statistics items={statistics} />
                    </div>
                )}
            </PageIntro>

            {strengths.length > 0 && (
                <Section title="What you can expect">
                    <DescribedList items={strengths} />
                </Section>
            )}

            {achievement && (
                <Section title="Proud of">
                    <p className="border-l-4 border-brand pl-5 text-xl font-medium text-balance">
                        {achievement}
                    </p>
                </Section>
            )}

            {gallery.length > 0 && (
                <Section title="Around the school">
                    <ul className="grid gap-6 sm:grid-cols-2">
                        {gallery.map(({ image, caption }) => (
                            <li key={image}>
                                <Photo src={image} alt={caption} className="aspect-4/3" />
                            </li>
                        ))}
                    </ul>
                    <ImageCredit images={gallery.map(({ image }) => image)} />
                </Section>
            )}

            {testimonials.length > 0 && (
                <Section title="What parents say">
                    <Testimonials items={testimonials} />
                </Section>
            )}

            <AdmissionBand />
        </PublicLayout>
    );
}
