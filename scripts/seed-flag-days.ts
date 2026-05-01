// Seed 2026 Icelandic flag days with pre-calculated UTC notification times

import { neon } from '@neondatabase/serverless';
import SunCalc from 'suncalc';
import { easter } from 'date-easter';
import { format, addDays, setHours, setMinutes } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const sql = neon(DATABASE_URL);

// Reykjavík coordinates
const REYKJAVIK_LAT = 64.1466;
const REYKJAVIK_LON = -21.9426;
const ICELAND_TZ = 'Atlantic/Reykjavik';

interface FlagDayData {
  date: Date;
  name_is: string;
}

// Calculate sunrise/sunset for a given date in Reykjavík
function getSunTimes(date: Date) {
  const times = SunCalc.getTimes(date, REYKJAVIK_LAT, REYKJAVIK_LON);
  return {
    sunrise: times.sunrise,
    sunset: times.sunset,
  };
}

// Calculate UTC notification times
function getNotificationTimes(date: Date, sunrise: Date, sunset: Date) {
  // Day before at 19:00 Iceland time (Iceland is GMT+0 year-round, so just use the date)
  const dayBefore = addDays(date, -1);
  const dayBeforeUTC = setHours(setMinutes(dayBefore, 0), 19);

  // Morning at sunrise (already in UTC from SunCalc)
  const morningUTC = sunrise;

  // Evening at sunset (already in UTC from SunCalc)
  const eveningUTC = sunset;

  return {
    dayBeforeUTC,
    morningUTC,
    eveningUTC,
  };
}

// Get 2026 flag days
function get2026FlagDays(): FlagDayData[] {
  const year = 2026;
  const easterDate = easter(year);
  const goodFriday = addDays(
    new Date(year, easterDate.month - 1, easterDate.day),
    -2
  );
  const easterSunday = new Date(year, easterDate.month - 1, easterDate.day);
  const whitSunday = addDays(easterSunday, 49);

  return [
    { date: new Date(2026, 0, 1), name_is: '1. janúar — Nýársdagur' },
    { date: goodFriday, name_is: 'Föstudagurinn langi' },
    { date: easterSunday, name_is: 'Páskadagur' },
    {
      date: new Date(2026, 3, 23),
      name_is: '23. apríl — Sumardagurinn fyrsti',
    },
    { date: new Date(2026, 4, 1), name_is: '1. maí — Verkalýðsdagurinn' },
    {
      date: new Date(2026, 5, 17),
      name_is: '17. júní — Þjóðhátíðardagurinn',
    },
    { date: whitSunday, name_is: 'Hvítasunnudagur' },
    {
      date: new Date(2026, 11, 1),
      name_is: '1. desember — Fullveldisdagurinn',
    },
    { date: new Date(2026, 11, 24), name_is: 'Aðfangadagur' },
    { date: new Date(2026, 11, 25), name_is: 'Jóladagur' },
  ];
}

async function seedFlagDays() {
  console.log('Seeding 2026 flag days...');

  const flagDays = get2026FlagDays();

  for (const { date, name_is } of flagDays) {
    const { sunrise, sunset } = getSunTimes(date);
    const { dayBeforeUTC, morningUTC, eveningUTC } = getNotificationTimes(
      date,
      sunrise,
      sunset
    );

    await sql`
      INSERT INTO flag_days (
        date, name_is, sunrise, sunset,
        day_before_utc, morning_utc, evening_utc
      )
      VALUES (
        ${format(date, 'yyyy-MM-dd')},
        ${name_is},
        ${format(sunrise, 'HH:mm:ss')},
        ${format(sunset, 'HH:mm:ss')},
        ${dayBeforeUTC.toISOString()},
        ${morningUTC.toISOString()},
        ${eveningUTC.toISOString()}
      )
      ON CONFLICT DO NOTHING
    `;

    console.log(`✓ ${format(date, 'yyyy-MM-dd')} — ${name_is}`);
  }

  console.log('\n✅ Seeded', flagDays.length, 'flag days for 2026');
}

seedFlagDays().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
