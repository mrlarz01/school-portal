import { Accordion } from '@/components/accordion';
import { ButtonLink } from '@/components/button';
import {
    AdmissionBand,
    DescribedList,
    ImageCredit,
    Photo,
    Statistics,
    Testimonials,
} from '@/components/content';
import { PageIntro, PublicLayout, Section } from '@/components/public-layout';
import type { Described, Faq, NewsItem, Statistic, Testimonial } from '@/types';
import { usePage } from '@inertiajs/react';

type Props = {
    hero: { title: string; text: string | null; image: string | null };
    statistics: Statistic[];
    facilities: Described[];
    testimonials: Testimonial[];
    news: NewsItem[];
    faqs: Faq[];
    classes: string[];
};

// Fixed locale and zone, so the server and every browser print the same date.
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' });

export default function Home({ hero, statistics, facilities, testimonials, news, faqs, classes }: Props) {
    const { school } = usePage().props;

    return (
        <PublicLayout description={hero.text ?? `Welcome to ${school.school_name}.`}>
            <PageIntro title={hero.title} intro={hero.text}>
                <div className="mt-8 flex flex-wrap gap-3">
                    <ButtonLink href="/admission">Apply for a place</ButtonLink>
                    <ButtonLink href="/contact" variant="secondary">
                        Arrange a visit
                    </ButtonLink>
                </div>
                {hero.image && (
                    <Photo src={hero.image} alt={school.school_name} className="mt-12 aspect-video" />
                )}
                <ImageCredit images={[hero.image]} />
                {statistics.length > 0 && (
                    <div className="mt-14">
                        <Statistics items={statistics} />
                    </div>
                )}
            </PageIntro>

            {facilities.length > 0 && (
                <Section id="facilities" title="Facilities">
                    <DescribedList items={facilities} />
                </Section>
            )}

            <AdmissionBand classes={classes} />

            {testimonials.length > 0 && (
                <Section title="What parents say">
                    <Testimonials items={testimonials} />
                </Section>
            )}

            {news.length > 0 && (
                <Section title="Latest news">
                    <ul className="divide-y divide-line border-y border-line">
                        {news.map((item) => (
                            <li
                                key={item.title}
                                className="grid gap-1 py-6 sm:grid-cols-[11rem_1fr] sm:gap-6"
                            >
                                <time dateTime={item.date} className="text-sm leading-7 text-muted">
                                    {date.format(new Date(item.date))}
                                </time>
                                <div>
                                    <h3 className="text-lg font-bold">{item.title}</h3>
                                    <p className="mt-1 text-muted">{item.summary}</p>
                                    {item.body && (
                                        <details className="mt-2">
                                            <summary className="inline-block cursor-pointer py-1 font-semibold text-brand-dark underline underline-offset-4">
                                                Read more<span className="sr-only"> about {item.title}</span>
                                            </summary>
                                            <p className="mt-2 text-muted">{item.body}</p>
                                        </details>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>
                </Section>
            )}

            {faqs.length > 0 && (
                <Section title="Common questions">
                    <Accordion
                        name="faq"
                        firstOpen
                        items={faqs.map(({ question, answer }) => ({ title: question, content: answer }))}
                    />
                </Section>
            )}
        </PublicLayout>
    );
}
