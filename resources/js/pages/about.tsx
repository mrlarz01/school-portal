import { usePage } from '@inertiajs/react';
import { ButtonLink } from '@/components/button';
import { AdmissionBand, Photo, StrengthCards, Testimonials, Ticked } from '@/components/content';
import { Icon } from '@/components/icon';
import { Hero, PublicLayout, Section } from '@/components/public-layout';
import { Eyebrow } from '@/components/school';
import type { Described, GalleryImage, Highlight, Statistic, Testimonial } from '@/types';

type Props = {
    image: string | null;
    story: string | null;
    storyImage: string | null;
    yearsOpen: string | null;
    achievement: string | null;
    statistics: Statistic[];
    highlights: Highlight[];
    strengths: Described[];
    gallery: GalleryImage[];
    testimonials: Testimonial[];
};

export default function About(props: Props) {
    const { image, story, achievement, statistics, strengths, gallery, testimonials } = props;
    const { school } = usePage().props;

    return (
        <PublicLayout
            title="About"
            description={story ?? `About ${school.school_name}.`}
            images={[image, props.storyImage, ...gallery.map((entry) => entry.image)]}
        >
            <Hero
                here="About us"
                badge={['About', school.tagline]}
                title={`About ${school.school_name}`}
                text="Who we are, how we teach and what you can expect from us."
                image={image}
                alt={`${school.school_name} from the outside`}
                statistics={statistics}
            >
                <ButtonLink href="/admission">Apply for a place</ButtonLink>
                <ButtonLink href="/contact" variant="secondary">
                    Arrange a visit
                </ButtonLink>
            </Hero>

            {story && <Story {...props} story={story} />}

            {achievement && (
                <section className="bg-canvas">
                    <div className="wrap py-12 sm:py-16">
                        <div className="grid items-center gap-x-8 gap-y-5 rounded-panel border border-line bg-surface p-6 shadow-card sm:grid-cols-[auto_1fr] sm:p-9">
                            <span className="grid size-16.5 place-content-center rounded-card bg-brand-tint text-brand-dark">
                                <Icon name="trophy" className="size-7.5" />
                            </span>
                            <div>
                                <h2 className="text-xs font-bold tracking-wider text-brand-dark uppercase">
                                    Proud achievement
                                </h2>
                                <p className="mt-1.5 max-w-3xl text-xl font-bold tracking-tight">
                                    {achievement}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {strengths.length > 0 && (
                <Section title="What you can expect" intro="What we would like you to hold us to.">
                    <StrengthCards items={strengths} />
                </Section>
            )}

            {gallery.length > 0 && (
                <Section shaded title="Around the school" intro="The places where the day happens.">
                    <ul className="grid gap-3.5 sm:grid-cols-2">
                        {gallery.map((entry) => (
                            <li key={entry.image}>
                                <Photo
                                    src={entry.image}
                                    alt={entry.caption}
                                    className="aspect-4/3 rounded-panel shadow-card"
                                />
                            </li>
                        ))}
                    </ul>
                </Section>
            )}

            <Testimonials items={testimonials} />
            <AdmissionBand />
        </PublicLayout>
    );
}

function Story({ story, storyImage, yearsOpen, highlights, gallery }: Props & { story: string }) {
    const inset = gallery[0];

    return (
        <section className="wrap grid items-center gap-x-20 gap-y-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_1fr]">
            <div>
                <Eyebrow>Our story</Eyebrow>
                <h2 className="text-3xl font-bold tracking-tight text-balance">How we got here</h2>
                <p className="mt-4 leading-7 text-muted">{story}</p>
                {highlights.length > 0 && (
                    <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                        {highlights.map(({ text }) => (
                            <Ticked key={text}>{text}</Ticked>
                        ))}
                    </ul>
                )}
            </div>
            {storyImage && (
                <div className="relative mb-6 lg:mr-4">
                    <Photo src={storyImage} alt="" className="aspect-4/3 rounded-panel shadow-card" />
                    {yearsOpen && (
                        <p className="absolute bottom-8 left-3 rounded-card bg-brand px-5 py-3 text-center text-white shadow-brand lg:-left-6">
                            <span className="block text-2xl font-extrabold">{yearsOpen}+</span>
                            <span className="text-xs tracking-wider uppercase">years open</span>
                        </p>
                    )}
                    {inset && (
                        <div className="absolute right-0 -bottom-6 w-2/5 rounded-panel bg-surface p-1.5 shadow-float lg:-right-4">
                            <Photo src={inset.image} alt="" className="aspect-square rounded-card" />
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}
