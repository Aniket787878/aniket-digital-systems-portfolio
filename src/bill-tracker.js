/* The bill tracker case study, in the same shape as every entry in
   `projects` (data.js). The owner is not named and every bill shown is
   made up. The pictures are the real dashboard filled with that made-up
   data. */
export const billTracker = {
  index: '03',
  slug: 'bill-tracker',
  inUse: true,
  title: 'Bill Tracker',
  subtitle: 'Forwarded bills, read and totalled',
  tagline: 'Forward a bill by email. Its details are read, and it joins the month’s total.',
  year: '2026',
  cover: { src: '/work/bill-tracker.webp', alt: 'The bill tracker overview, filled with made-up bills: the month’s total, a row for each part of the business, and what needs attention.' },
  /* The other views, for a page or gallery that shows more than the cover. */
  screens: [
    { src: '/work/bill-tracker-2.webp', alt: 'The list of this month’s made-up bills with amount, category and paid status.', caption: 'Every bill in one list, with what is still unpaid.' },
    { src: '/work/bill-tracker-3.webp', alt: 'A made-up stationery bill waiting to be sorted, with choices for who it is for and what it was for.', caption: 'New bills are sorted one at a time, with a few taps.' },
    { src: '/work/bill-tracker-4.webp', alt: 'Upcoming renewals for made-up monthly and yearly bills.', caption: 'Repeating bills show when the next one is expected.' }
  ],
  summary:
    'A private bill tracker built for a business owner. Bills are forwarded to one email address. Each is kept with its original, its details are read, and a dashboard shows where the money went.',
  highlights: [
    'Forward a bill by email and it appears on the dashboard',
    'See spending by part of the business and by category',
    'Unpaid bills and upcoming renewals are listed for you'
  ],
  metrics: [
    { n: '1', label: 'email address to forward bills to' },
    { n: '4', label: 'screens: overview, sorting, bills and renewals' },
    { n: '0', label: 'outside AI services reading the bills' },
    { n: '1', label: 'click to download the list as a spreadsheet' }
  ],
  role: 'I set it up on top of an open-source document store, then built the dashboard and the part that reads amounts, dates and invoice numbers.',
  flow: ['Forward', 'File', 'Read', 'Sort', 'Total'],
  stack: [
    'Paperless-ngx',
    'Python',
    'JavaScript',
    'PostgreSQL',
    'Redis',
    'Apache Tika',
    'Gotenberg',
    'nginx',
    'Docker Compose'
  ],
  credit: [
    { label: 'Paperless-ngx', href: 'https://github.com/paperless-ngx/paperless-ngx', licence: 'GPL-3.0 licence' }
  ],
  problem:
    'Bills arrive as email attachments, plain emails, card alerts and scans. Adding them up means opening each one and typing the numbers somewhere, so it gets left until later. The aim was simple: forward a bill and be done, then see the month’s spending without building a spreadsheet by hand.',
  system: [
    'One email address for bills: bill emails forwarded there are picked up and filed, with the original kept',
    'A reader that picks out the amount, the bill date and the invoice number, and turns a foreign amount into rupees at the rate on the bill date',
    'An email and its attachment are joined, so one purchase shows as one bill',
    'A sorting screen for new bills: who the bill is for, what it was for, and whether it is paid',
    'A dashboard with the month’s total, a twelve-month chart, top categories and the full list'
  ],
  features: [
    {
      title: 'Needs attention, up front',
      text: 'The first screen counts bills waiting to be sorted, bills with no amount and bills not paid yet, whatever their date.'
    },
    {
      title: 'Sorting in a few taps',
      text: 'One bill at a time with its picture beside it. A note on the forwarded email can pre-select who it is for, and a save can be undone.'
    },
    {
      title: 'Renewals you can see coming',
      text: 'Mark a bill as monthly or yearly and the dashboard shows when the next one is expected.'
    },
    {
      title: 'Works on a phone',
      text: 'The same dashboard fits a phone screen, in light or dark.'
    }
  ],
  decisions: [
    {
      title: 'A person has the last word',
      text: 'When an amount is only guessed from an email, it is shown as a suggestion and saved only after a tap. What a person has typed is not overwritten by the reader.'
    },
    {
      title: 'The original is the record',
      text: 'The email or attachment is kept, and every bill opens from the dashboard so a number can be checked against it.'
    },
    {
      title: 'No outside AI reads the bills',
      text: 'Bills are financial and personal papers, so they are read by the tracker’s own rules and are not sent to an AI company. The dashboard has no tracking.'
    }
  ],
  outcome: [
    'Forwarded bills are filed and show up on the dashboard',
    'The month’s total, what is unpaid and what renews next are on screen without a hand-made spreadsheet',
    'The list still downloads as a spreadsheet when one is wanted'
  ],
  outcomeNote:
    'In use by the business owner it was built for. Every bill, supplier and amount shown here is made up; the pictures are the real dashboard filled with that made-up data.'
}
