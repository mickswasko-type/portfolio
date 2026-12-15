// The CTA Holiday Train on the home page: RedEye Christmas fronts, 2008–2016.
// Covers live in src/assets/holiday-train/<date>.jpg and come from the
// red-paper-box archive. Order here is the order the cars run in.
//
// Turn the whole train off (or back on next November) in site.config.ts:
// `holidayTrain.on`. It also hides itself outside `holidayTrain.season`.

export interface TrainCar {
  date: string; // YYYY-MM-DD, matches the image file name
  headline: string;
}

export const trainCars: TrainCar[] = [
  { date: '2008-11-22', headline: 'Holiday Jeer' },
  { date: '2008-11-27', headline: 'Flurry of Gifts' },
  { date: '2008-12-12', headline: 'Fred Hot' },
  { date: '2008-12-24', headline: 'Tom Bomb?' },
  { date: '2008-12-25', headline: 'Holiday Zen' },
  { date: '2009-11-26', headline: 'Presents Perfect' },
  { date: '2009-12-16', headline: 'Thanks for Nothing' },
  { date: '2009-12-24', headline: 'No Shirt Sherlock' },
  { date: '2010-11-25', headline: 'Gift Giving for Dummies' },
  { date: '2010-11-27', headline: 'Appy Holidays' },
  { date: '2010-12-04', headline: 'That’s the Spirit' },
  { date: '2010-12-10', headline: 'Cash Crawl' },
  { date: '2010-12-18', headline: 'A Very Chicago X-Mas' },
  { date: '2010-12-24', headline: 'Epic Office Parties' },
  { date: '2010-12-25', headline: 'Holiday Screen Test' },
  { date: '2011-11-04', headline: 'High for the Holidays' },
  { date: '2011-11-25', headline: 'Holiday Gift Guide 2011' },
  { date: '2011-12-13', headline: 'Holiday Travel Sucks' },
  { date: '2011-12-21', headline: 'Happy Horny Days' },
  { date: '2011-12-23', headline: 'We’re Back' },
  { date: '2012-11-27', headline: 'Holiday Junkies' },
  { date: '2012-12-06', headline: '18 Days Till Christmas' },
  { date: '2012-12-24', headline: 'Christmas Revolution' },
  { date: '2013-11-27', headline: 'Gift Guide' },
  { date: '2013-11-29', headline: 'Keep Calm and Merry On' },
  { date: '2013-12-13', headline: 'Is Wrigley Ready?' },
  { date: '2014-07-25', headline: 'Happy Christmas (in July)' },
  { date: '2014-11-26', headline: 'Gift Guide' },
  { date: '2014-12-04', headline: 'Jingle Bell Rock Stars' },
  { date: '2014-12-12', headline: 'Fake and Bake' },
  { date: '2014-12-19', headline: 'Surviving the Holidays' },
  { date: '2015-11-30', headline: 'Gift Guide' },
  { date: '2015-12-07', headline: 'Avoid the Ho Ho Hoax' },
  { date: '2015-12-14', headline: 'Boxing Day' },
  { date: '2015-12-22', headline: 'Merry Moviegoers' },
  { date: '2016-11-23', headline: 'Gift Guide' },
  { date: '2016-12-06', headline: 'Season’s Readings' },
  { date: '2016-12-09', headline: 'They Came to Sleigh' },
];
