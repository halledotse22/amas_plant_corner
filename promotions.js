// Seasonal promotions for the offer card on the home and shop pages.
//
// To add a promotion, copy one of the entries below and change the words, dates and picture.
// Write dates as year-month-day, for example "2026-12-01".
// A promotion shows from its start date to its end date, both days included.
// image is optional: one of the photos in images/; without it the card shows the plants photo.
// When no promotion is running, the card stays hidden.
const promotions = [
  {
    title: "Harmattan care bundle",
    text: "A mister, a humidity tray and fresh soil for GH₵ 60, to help your plants through the dry season.",
    start: "2026-11-23",
    end: "2026-12-15",
    image: "images/promo.jpg",
  },
  {
    title: "Christmas special",
    text: "10% off all pots and planters.",
    start: "2026-12-16",
    end: "2026-12-31",
    image: "images/pots.jpg",
  },
];

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

// True only for dates that exist.
// Turns the text into a date and back; if it comes back different, the date doesn't exist.
function isRealDate(value) {
  if (!DATE_FORMAT.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

// Accra is on GMT all year, so today's date in UTC is today's date in Accra.
function todayInAccra() {
  return new Date().toISOString().slice(0, 10);
}

// Returns the promotion running today. Promotions are not meant to overlap;
// if two do, the one higher up the list wins, so put the more important one first.
// Entries with missing words, badly written dates or dates that don't exist are
// skipped, so a typo never shows a broken card.
function findCurrentPromotion(list, today) {
  return list.find(
    (promo) =>
      promo.title &&
      promo.text &&
      isRealDate(promo.start) &&
      isRealDate(promo.end) &&
      promo.start <= today &&
      today <= promo.end,
  );
}

// "2026-12-14" -> "14 Dec". Read in UTC, so the day never shifts.
function shortDate(value) {
  return new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

// Whole days from today to the last day of the offer: 0 on the last day itself
function daysLeft(today, end) {
  const DAY = 24 * 60 * 60 * 1000;
  return Math.round(
    (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY,
  );
}

function showPromotion() {
  const banner = document.getElementById("promo-banner");
  const today = todayInAccra();
  const promo = findCurrentPromotion(promotions, today);

  if (!banner || !promo) {
    return;
  }

  banner.querySelector(".promo-title").textContent = promo.title;
  banner.querySelector(".promo-text").textContent = promo.text;
  if (promo.image) {
    banner.querySelector(".promo-photo").src = promo.image;
  }

  const end = banner.querySelector(".promo-end");
  end.dateTime = promo.end;
  end.textContent = shortDate(promo.end);

  // "6 days left", "1 day left", and on the final day "Last day"
  const left = daysLeft(today, promo.end);
  banner.querySelector(".promo-days").textContent = left > 0 ? left : "Last";
  banner.querySelector(".promo-days-label").textContent =
    left > 1 ? "days left" : left === 1 ? "day left" : "day";

  banner.hidden = false;
}

showPromotion();
