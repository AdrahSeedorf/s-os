'use client';

import Image from 'next/image';
import { Badge, GlassPanel } from '@/components/ui';
import { Avatar } from '@/components/brand';
import { getEducation, getProfile, getSkillsGroupedByCategory } from '@/lib/content';
import { AVAILABILITY_LABEL, type JourneyEntry } from '@/types/content';
import { formatMonth } from '@/lib/utils/dates';
import { cn } from '@/lib/utils/cn';
import { AppScreen, AppSection, PropertyList } from './shared/AppLayout';

/**
 * About Seedorf.
 *
 * Styled after a System Properties dialog rather than a conventional About Me
 * page: the profile is presented as the specification of the machine you are
 * using. The framing is playful; every value in it is literally true.
 */
export function AboutApp() {
  const profile = getProfile();
  const education = getEducation();
  const groups = getSkillsGroupedByCategory();

  const primaryLanguages = groups
    .find((group) => group.category === 'languages')
    ?.skills.slice(0, 5)
    .map((skill) => skill.name)
    .join(', ');

  const frameworks = groups
    .find((group) => group.category === 'frontend')
    ?.skills.slice(0, 4)
    .map((skill) => skill.name)
    .join(', ');

  return (
    <AppScreen>
      <header className="flex items-center gap-4">
        <div className="border-accent-400/40 size-16 shrink-0 overflow-hidden rounded-full border">
          <Avatar size={64} />
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] font-semibold">{profile.name}</h2>
          <p className="text-accent-200 text-[13px]">{profile.title}</p>
          <Badge tone="accent" dot>
            {AVAILABILITY_LABEL[profile.availability]}
          </Badge>
        </div>
      </header>

      <AppSection title="User profile">
        <GlassPanel className="p-4">
          <PropertyList
            items={[
              { label: 'User', value: profile.displayName },
              { label: 'Role', value: profile.title },
              { label: 'Location', value: profile.location },
              ...(profile.workRights
                ? [{ label: 'Work rights', value: profile.workRights }]
                : []),
              {
                label: 'Education',
                value: education[0]
                  ? `${education[0].qualification}, ${education[0].institution}`
                  : '—',
              },
              ...(primaryLanguages ? [{ label: 'Languages', value: primaryLanguages }] : []),
              ...(frameworks ? [{ label: 'Frameworks', value: frameworks }] : []),
              { label: 'Status', value: AVAILABILITY_LABEL[profile.availability] },
            ]}
          />
        </GlassPanel>
      </AppSection>

      <AppSection title="Background">
        <div className="flex flex-col gap-3">
          {profile.bio.map((paragraph) => (
            <p
              key={paragraph.slice(0, 40)}
              className="text-secondary text-[13px] leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </AppSection>

      {profile.journey.length > 0 ? (
        <AppSection title="How I got here">
          <ol className="flex flex-col">
            {profile.journey.map((entry, index) => (
              <JourneyRow
                key={entry.id}
                entry={entry}
                last={index === profile.journey.length - 1}
              />
            ))}
          </ol>
        </AppSection>
      ) : null}

      <AppSection title="Current focus">
        <ul className="flex flex-col gap-1.5">
          {profile.focus.map((item) => (
            <li key={item} className="text-secondary flex items-start gap-2.5 text-[12.5px]">
              <span
                aria-hidden="true"
                className="bg-accent-400 mt-1.5 size-1.5 shrink-0 rounded-full"
              />
              {item}
            </li>
          ))}
        </ul>
      </AppSection>
    </AppScreen>
  );
}

/**
 * One step on the timeline.
 *
 * The rail is drawn with a border on the list item rather than an absolutely
 * positioned line, so it cannot drift out of alignment when an entry grows a
 * second line or an image. The last entry drops the border, or the rail would
 * continue past the final marker into nothing.
 *
 * The date is a `<time>` element with a machine-readable attribute, so the
 * order is available to anything parsing the page rather than being carried
 * only by the visual arrangement.
 */
function JourneyRow({ entry, last }: { entry: JourneyEntry; last: boolean }) {
  return (
    <li className={cn('relative flex gap-4 pb-5 pl-5', !last && 'border-glass-border border-l')}>
      <span
        aria-hidden="true"
        className="bg-accent-400 ring-app absolute -left-[4.5px] top-1.5 size-2 rounded-full ring-4"
      />

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <time
          dateTime={entry.date}
          className="text-muted font-mono text-[11px] tracking-[0.06em]"
        >
          {formatMonth(entry.date)}
          {entry.endDate ? ` – ${formatMonth(entry.endDate)}` : ''}
        </time>

        <h4 className="text-[13px] font-medium">{entry.title}</h4>
        <p className="text-secondary text-[12.5px] leading-relaxed">{entry.detail}</p>

        {entry.image ? (
          <Image
            src={entry.image.src}
            alt={entry.image.alt}
            width={entry.image.width}
            height={entry.image.height}
            className="border-glass-border mt-1 rounded-md border"
          />
        ) : null}
      </div>
    </li>
  );
}
