// Seasonal promotions for the banner at the top of the page.
//
// To add a promotion, copy one of the entries below and change the words and dates.
// Write dates as year-month-day, for example "2026-12-01".
// A promotion shows from its start date to its end date, both days included.
// When no promotion is running, the banner stays hidden.
const promotions = [
  {
    title: "Harmattan care bundle",
    text: "A mister, a humidity tray and fresh soil for GH₵ 60, to help your plants through the dry season.",
    start: "2026-11-23",
    end: "2026-12-14",
  },
  {
    title: "Christmas special",
    text: "10% off all pots and planters.",
    start: "2026-12-15",
    end: "2026-12-31",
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
// skipped, so a typo never shows a broken banner.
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

function showPromotion() {
  const banner = document.getElementById("promo-banner");
  const promo = findCurrentPromotion(promotions, todayInAccra());

  if (!banner || !promo) {
    return;
  }

  banner.querySelector(".promo-title").textContent = `${promo.title}:`;
  banner.querySelector(".promo-text").textContent = promo.text;
  banner.hidden = false;
}

showPromotion();
