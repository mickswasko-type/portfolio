// Where the site lives. If it moves to a custom domain or a
// username.github.io repo, change `site` and set `base` to '/'.
/**
 * Hard off switch for the /local services pages. While true it beats the LOCAL_MODE repo
 * variable: the pages, the nav link and the Slop Test are all left out of the build
 * (scripts/local-prune.sh reads this exact line). Taken down 2026-12-14.
 * Set to false to hand control back to LOCAL_MODE.
 */
const localTakenDown = true;
const localMode = localTakenDown ? 'off' : (typeof process !== 'undefined' && process.env.LOCAL_MODE) || 'off';
const slopTestOn = !localTakenDown && typeof process !== 'undefined' && process.env.LOCAL_SLOP_TEST === 'on';

export const siteConfig = {
  site: 'https://mickswasko-type.github.io',
  base: '/portfolio',
  name: 'Mick Swasko',
  title: 'Mick Swasko — Make it make sense.',
  description:
    'Reporter by training. Strategist by trade. Writer by instinct. Healthcare, B2B tech, and the occasional Blue Line joke.',
  /** Link-preview card, rendered by `npm run og`. */
  ogImage: 'og.png',
  ogImageAlt: 'Make it make sense. Mick Swasko, former Chicago Tribune and RedEye reporter.',
  email: 'mickswasko@gmail.com',
  resumePdf: 'mick-swasko-resume.pdf',
  location: 'Lombard, Illinois',
  linkedin: 'https://www.linkedin.com/in/mick-swasko-95342512/',
  /** Traffic counting. Paste the Umami "Website ID" here to switch it on; empty = no tracking at all. */
  umamiId: 'b878e095-ab69-43ef-a1e5-67ab50b968e5',

  /**
   * The CTA Holiday Train of RedEye Christmas covers on the home page (src/components/HolidayTrain.astro).
   * `on: false` leaves it out of the build entirely. While on, it still hides itself in the
   * browser outside `season` (month-day, inclusive, wrapping over New Year's), so it retires
   * on its own in January and needs no push to come down.
   */
  holidayTrain: {
    on: true,
    season: { from: '11-20', to: '01-07' },
  },

  /** The /local services pages. See docs/local-site.md. */
  local: {
    /**
     * Set by the LOCAL_MODE repo variable at build time (npm run local -- off|preview|live):
     *   off      the pages aren't built at all (the default)
     *   preview  built and reachable by URL, but every page carries noindex
     *   live     built and indexable
     */
    mode: localMode,
    launched: localMode === 'live',
    /**
     * The Slop Test page and every mention of it (hero button, library strip, footer link, thanks page).
     * Off for now. Set by the LOCAL_SLOP_TEST repo variable: `npm run local -- slop-test on|off`.
     */
    slopTest: slopTestOn,
    /** Static-form provider endpoint (Formspree, Web3Forms or similar). Empty = the form is replaced by an email link. */
    formEndpoint: '',
    /** Extra hidden fields a provider needs, e.g. { access_key: '...' } for Web3Forms. The inbox is set in the provider's dashboard, never here. */
    formFields: {} as Record<string, string>,
    /** FAQ answer for "How fast?". Empty hides that question. */
    turnaround:
      'It depends — on my current bandwidth, on the scope, and on the complexity of the project. If you have a sharp deadline, let’s talk about it. I’ll be upfront about whether I can help.',
    /** Published slides from the Helen Plum program. Empty hides the slides links. */
    slidesUrl: '',
    /** Date of the library talk, e.g. 'October 14'. Empty leaves it off the handout. */
    talkDate: '',
  },
};
