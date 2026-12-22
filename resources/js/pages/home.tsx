import { usePage } from '@inertiajs/react';
import { ButtonLink } from '@/components/button';
import { AdmissionBand, Divider, Facilities, NewsCards, Questions, Testimonials } from '@/components/content';
import { Hero, PublicLayout, Section } from '@/components/public-layout';
import type { Described, Faq, NewsItem, Statistic, Testimonial } from '@/types';

type Props = {
    hero: { title: string; text: string | null; image: string | null };
    statistics: Statistic[];
    facilities: Described[];
    testimonials: Testimonial[];
    news: NewsItem[];
    faqs: Faq[];
    questionsImage: string | null;
};

export default function Home(props: Props) {
    const { hero, statistics, facilities, testimonials, news, faqs, questionsImage } = props;
    const { school } = usePage().props;

    return (
        <PublicLayout
            description={hero.text ?? `Welcome to ${school.school_name}.`}
            images={[hero.image, questionsImage, ...news.map(({ image }) => image)]}
        >
            <Hero
                badge={[school.school_name, school.tagline]}
                title={hero.title}
                text={hero.text}
                image={hero.image}
                alt={`Inside ${school.school_name}`}
                statistics={statistics}
            >
                <ButtonLink href="/admission">Apply for a place</ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                    Arrange a visit
                </ButtonLink>
            </Hero>

            {facilities.length > 0 && (
                <>
                    <Section
                        id="facilities"
                        title="Facilities"
                        intro="Rooms and spaces that children use every week, not only on open day."
                    >
                        <Facilities items={facilities} />
                    </Section>
                    <Divider />
                </>
            )}

            <AdmissionBand />
            <Testimonials items={testimonials} />

            {news.length > 0 && (
                <Section title="Latest news" intro="Dates to keep, and what has been going on.">
                    <NewsCards items={news} />
                </Section>
            )}

            <Questions items={faqs} image={questionsImage} />
        </PublicLayout>
    );
}
