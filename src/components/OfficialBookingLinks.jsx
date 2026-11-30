import React, { useState } from 'react';

/**
 * Provides honest handoff links to official live booking & real-time status portals
 * (IRCTC, ConfirmTkt, RailOne/NTES for trains; APSRTC, TSRTC, AbhiBus for buses)
 * so users can view live seat availability and complete real ticket booking.
 */
export default function OfficialBookingLinks({
  transportType = 'train',
  fromCity = 'Vijayawada',
  toCity = 'Hyderabad',
  fromCode = 'BZA',
  toCode = 'SC',
  travelDate = '',
  selectedTitle = '',
}) {
  const [copied, setCopied] = useState(false);

  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(travelDate)
    ? travelDate
    : new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  // ConfirmTkt accepts DD-MM-YYYY or YYYY-MM-DD route search URLs
  const confirmTktUrl = `https://www.confirmtkt.com/rbooking-d/trains/from/${encodeURIComponent(fromCode || fromCity)}/to/${encodeURIComponent(toCode || toCity)}/${encodeURIComponent(safeDate)}`;
  const irctcUrl = 'https://www.irctc.co.in/nget/train-search';
  const railOneNtesUrl = 'https://enquiry.indianrail.gov.in/mntes/';

  const apsrtcUrl = 'https://www.apsrtconline.in/oprs-web/';
  const tsrtcUrl = 'https://www.tsrtconline.in/oprs-web/';
  const abhiBusUrl = `https://www.abhibus.com/`;

  const links =
    transportType === 'train'
      ? [
          {
            name: 'ConfirmTkt (Live Availability)',
            url: confirmTktUrl,
            badge: `${fromCode || fromCity} → ${toCode || toCity}`,
            primary: true,
          },
          {
            name: 'IRCTC Official Booking',
            url: irctcUrl,
            badge: 'Official Rail Portal',
            primary: false,
          },
          {
            name: 'RailOne / NTES Live Status',
            url: railOneNtesUrl,
            badge: 'Live Train Schedule',
            primary: false,
          },
        ]
      : [
          {
            name: 'APSRTC Official Booking',
            url: apsrtcUrl,
            badge: 'Andhra Pradesh RTC',
            primary: true,
          },
          {
            name: 'AbhiBus (Live Bus Seats)',
            url: abhiBusUrl,
            badge: `${fromCity} → ${toCity}`,
            primary: false,
          },
          {
            name: 'TSRTC Official Booking',
            url: tsrtcUrl,
            badge: 'Telangana RTC',
            primary: false,
          },
        ];

  async function copySummary() {
    const text = `${selectedTitle ? `${selectedTitle} | ` : ''}${fromCity} (${fromCode}) to ${toCity} (${toCode}) on ${safeDate}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      aria-label="Continue on official live booking websites"
      className="w-full rounded-lg border-2 border-light-primary/30 bg-light-surface-container-lowest dark:bg-dark-surface-container p-gutter-md flex flex-col gap-gutter-sm text-left"
    >
      <div className="flex items-start justify-between gap-gutter-sm">
        <div>
          <h3 className="font-headline text-title-md text-light-primary dark:text-dark-primary flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              open_in_new
            </span>
            <span>Check Live Availability &amp; Book on Official Sites</span>
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            Continue directly to official portals for real-time seat availability and ticket payment:
          </p>
        </div>

        <button
          type="button"
          onClick={copySummary}
          className="shrink-0 px-3 py-1.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant font-label text-label-sm inline-flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            {copied ? 'check' : 'content_copy'}
          </span>
          <span>{copied ? 'Copied!' : 'Copy Route'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-xs">
        {links.map((item) => (
          <a
            key={item.name}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className={
              item.primary
                ? 'min-h-[52px] px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-sm flex flex-col justify-center gap-0.5 hover:bg-light-primary-container transition-colors'
                : 'min-h-[52px] px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-sm flex flex-col justify-center gap-0.5 hover:border-light-primary transition-colors'
            }
          >
            <span className="flex items-center justify-between gap-1 font-headline text-title-md">
              <span>{item.name}</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                open_in_new
              </span>
            </span>
            <span className={item.primary ? 'text-light-on-primary-container text-label-sm' : 'text-light-on-surface-variant text-label-sm'}>
              {item.badge}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
