import { useRef } from "react";
import { details, formatDate, formatTime, formatWeekday, googleCalendarUrl, maps } from "../../details";
import { useNow } from "../../useNow";
import { FloralBackground } from "../FloralBackground";
import { Bookmark, Calendar, MapPin, Route } from "../icons";
import { Divider, Section, Title, buttonGhost, buttonPrimary } from "./ui";
import { Timeline } from "./Timeline";

const couple = `${details.groom} & ${details.bride}`;

function Countdown() {
  const ms = details.date.getTime() - useNow(1000).getTime();
  if (ms <= 0) return <p className="font-script text-3xl text-moss">The celebrations have begun!</p>;
  const units = {
    Days: Math.floor(ms / 864e5),
    Hours: Math.floor(ms / 36e5) % 24,
    Minutes: Math.floor(ms / 6e4) % 60,
    Seconds: Math.floor(ms / 1e3) % 60,
  };
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-label="Time until the wedding">
      {Object.entries(units).map(([label, n]) => (
        <div key={label} className={`rounded-2xl border py-3 ${details.display.openSections ? "border-sage/30 bg-paper/45" : "border-line bg-white/60"}`}>
          <div className="font-display text-2xl text-moss tabular-nums sm:text-3xl">{String(n).padStart(2, "0")}</div>
          <div className="mt-1 text-[10px] tracking-[0.2em] text-muted uppercase sm:text-xs">{label}</div>
        </div>
      ))}
    </div>
  );
}

export function Content() {
  const main = useRef<HTMLElement>(null);
  const { note, venue } = details;
  const open = details.display.openSections;
  const closing = (
    <>
      <Divider />
      <p className="mt-8 font-serif text-xl leading-relaxed text-ink/85 md:text-2xl">{details.closing}</p>
      <p className="mt-6 font-names text-5xl text-balance text-olive md:text-6xl">{couple}</p>
    </>
  );

  return (
    <>
      <FloralBackground trigger={main} readingWindow={open} />
      <main ref={main} className="relative z-10 pt-[30vh]">
        {/* Note */}
        <Section>
          {note.bismillah && (
            <p lang="ar" dir="rtl" className="font-arabic text-3xl leading-loose text-moss md:text-4xl">
              {note.bismillah}
            </p>
          )}
          {note.verseArabic && (
            <p lang="ar" dir="rtl" className="mt-6 font-arabic text-xl leading-[2.1] text-olive md:text-2xl">
              {note.verseArabic}
            </p>
          )}
          {note.verseEnglish && (
            <blockquote className="mt-4 font-serif text-lg leading-relaxed text-ink/80 italic md:text-xl">
              “{note.verseEnglish}”
              {note.verseReference && (
                <cite className="mt-2 block font-display text-[11px] tracking-[0.2em] text-sage not-italic uppercase">{note.verseReference}</cite>
              )}
            </blockquote>
          )}
          <div className="my-8">
            <Divider />
          </div>
          <p className="font-serif text-xl leading-relaxed text-ink/85 md:text-2xl">{note.invitation}</p>
          <p className="mt-5 font-names text-5xl leading-tight text-moss md:text-6xl">
            {details.groom}
            <span className="block font-script text-2xl text-olive/70">&amp;</span>
            {details.bride}
          </p>
        </Section>

        {/* Date, countdown, calendar */}
        <Section>
          <Title>Save the date</Title>
          <p className="font-serif text-xl text-sage italic">{formatWeekday(details.date)}</p>
          <p className="mt-1 font-display text-3xl tracking-wide text-ink md:text-4xl">{formatDate(details.date)}</p>
          <p className="mt-1 font-serif text-lg text-muted">{formatTime(details.date)}</p>
          <div className="mt-8">
            <Countdown />
          </div>
          <a className={`${buttonPrimary} mt-8`} href={googleCalendarUrl("Wedding", details.date)} target="_blank" rel="noreferrer">
            <Calendar size={16} /> Add to Google Calendar
          </a>
        </Section>

        {/* Venue + route */}
        <Section>
          <Title>Venue</Title>
          <p className="font-serif text-2xl text-ink">{venue.name}</p>
          <p className="mt-1 inline-flex items-center gap-1.5 font-serif text-base text-ink/70">
            <MapPin size={15} /> {venue.address}
          </p>
          {venue.routeFrom && <p className="mt-4 text-sm text-muted">Route from {venue.routeFrom}</p>}
          <div className="mt-3 overflow-hidden rounded-2xl border border-line shadow-sm">
            <iframe
              title={`Route to ${venue.name}`}
              src={maps.routeEmbed}
              className="block h-80 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          {details.display.directionsFirst ? (
            <div className="mt-6 flex flex-col items-center gap-3">
              <a className={buttonPrimary} href={maps.directions} target="_blank" rel="noreferrer">
                <Route size={16} /> Directions
              </a>
              <a className={buttonGhost} href={maps.place} target="_blank" rel="noreferrer">
                <Bookmark size={16} /> Save in Google Maps
              </a>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a className={buttonPrimary} href={maps.place} target="_blank" rel="noreferrer">
                <Bookmark size={16} /> Save in Google Maps
              </a>
              <a className={buttonGhost} href={maps.directions} target="_blank" rel="noreferrer">
                <Route size={16} /> Directions
              </a>
            </div>
          )}
        </Section>

        {/* Live timeline */}
        <Section>
          <Title>Celebrations</Title>
          <Timeline />
        </Section>

        {/* Closing: the page ends on it. open fills the last screen; cards centres its card in it. */}
        {open ? (
          <Section className="!my-0 flex min-h-svh flex-col justify-center">{closing}</Section>
        ) : (
          <div className="flex min-h-svh items-center">
            <Section className="!my-0">{closing}</Section>
          </div>
        )}
      </main>
    </>
  );
}
