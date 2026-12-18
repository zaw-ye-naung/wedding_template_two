const weddingDate = new Date("2027-05-22T17:00:00+06:30");
const countdownCaption = document.querySelector("#countdown-caption");

function toMyanmarDigits(value) {
  return String(value).replace(/[0-9]/g, (digit) => "၀၁၂၃၄၅၆၇၈၉"[digit]);
}

function updateCountdown() {
  const difference = weddingDate.getTime() - Date.now();
  if (difference <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach((id) => {
      document.querySelector(`#${id}`).textContent = "၀";
    });
    countdownCaption.textContent = "ယနေ့ မင်္ဂလာနေ့လေး — ပျော်ရွှင်စွာ ဆင်နွှဲကြပါစို့။";
    return;
  }

  const values = {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference % 86400000) / 3600000),
    minutes: Math.floor((difference % 3600000) / 60000),
    seconds: Math.floor((difference % 60000) / 1000),
  };

  Object.entries(values).forEach(([id, value]) => {
    document.querySelector(`#${id}`).textContent = toMyanmarDigits(String(value).padStart(2, "0"));
  });
}

updateCountdown();
window.setInterval(updateCountdown, 1000);

const invitationFolio = document.querySelector("#invitation-folio");
const folioInterior = invitationFolio.querySelector(".folio-interior");
const openInvitationButton = document.querySelector("#open-invitation");
const invitationStatus = document.querySelector("#invitation-status");
const invitationIntro = document.querySelector(".invitation-intro");
const weddingSong = document.querySelector("#wedding-song");
const weddingSongVolume = 0.8;
const weddingSongFadeInDuration = 10;
const weddingSongFadeOutDuration = 10;
let weddingSongFadeTimer;
weddingSong.volume = 0;

function updateWeddingSongVolume() {
  const fadeIn = Math.min(weddingSong.currentTime / weddingSongFadeInDuration, 1);
  const remaining = weddingSong.duration - weddingSong.currentTime;
  const fadeOut = Number.isFinite(remaining) ? Math.min(remaining / weddingSongFadeOutDuration, 1) : 1;
  weddingSong.volume = weddingSongVolume * Math.max(0, Math.min(fadeIn, fadeOut));
}

weddingSong.addEventListener("ended", () => window.clearInterval(weddingSongFadeTimer));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function startScrollReveals() {
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) return;

  const revealTargets = document.querySelectorAll(
    ".welcome > *, .countdown-item, .story-image, .story-copy > *, .section-heading > *, .detail-card, .quote-band > *, .travel-copy > *, .travel-note, .travel-image, .rsvp-inner > *, #rsvp-form > .form-row, #rsvp-form > .button, .gift-section > *, .gift-slide, .gift-carousel-controls, .gift-carousel-dots, .site-footer > *",
  );

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  const revealIndexes = new Map();
  revealTargets.forEach((target) => {
    const parent = target.parentElement;
    const index = revealIndexes.get(parent) ?? 0;
    revealIndexes.set(parent, index + 1);
    target.style.setProperty("--reveal-delay", `${Math.min(index, 4) * 90}ms`);
    if (target.matches(".story-image")) target.dataset.revealDirection = "left";
    if (target.matches(".travel-image")) target.dataset.revealDirection = "right";
    target.classList.add("will-reveal");
    revealObserver.observe(target);
  });
}

openInvitationButton.addEventListener("click", () => {
  if (invitationFolio.classList.contains("is-opening")) return;

  openInvitationButton.disabled = true;
  invitationStatus.textContent = "ဖဲကြိုးကို ဖြည်ပြီး ဖိတ်စာကို ဖွင့်နေပါသည်";
  folioInterior.setAttribute("aria-hidden", "false");
  invitationFolio.classList.add("is-opening");
  weddingSong.play().then(() => {
    updateWeddingSongVolume();
    weddingSongFadeTimer = window.setInterval(updateWeddingSongVolume, 50);
  }).catch(() => {});

  window.setTimeout(() => {
    invitationIntro.classList.add("is-exiting");

    window.setTimeout(() => {
      invitationIntro.hidden = true;
      document.body.classList.remove("invitation-closed");
      document.body.classList.add("invitation-open");
      startScrollReveals();
      const heroTitle = document.querySelector("#hero-title");
      heroTitle.focus({ preventScroll: true });
      document.querySelector("#home").scrollIntoView({
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });
    }, prefersReducedMotion.matches ? 0 : 650);
  }, prefersReducedMotion.matches ? 0 : 1450);
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

function setMenuOpen(isOpen) {
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "လမ်းညွှန်မီနူး ပိတ်ရန်" : "လမ်းညွှန်မီနူး ဖွင့်ရန်");
  mainNav.classList.toggle("is-open", isOpen);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

document.addEventListener("click", (event) => {
  if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

const rsvpForm = document.querySelector("#rsvp-form");
const guestCount = document.querySelector("#guest-count");
const rsvpThankYou = document.querySelector("#rsvp-thank-you");
const giftCarousel = document.querySelector("#gift-carousel");

if (giftCarousel) {
  const giftSlides = [...giftCarousel.querySelectorAll("[data-gift-slide]")];
  const giftDots = [...giftCarousel.querySelectorAll("[data-gift-dot]")];
  const giftStatus = giftCarousel.querySelector("#gift-slide-status");
  let currentGiftSlide = 0;
  let swipeStart;

  function showGiftSlide(index) {
    currentGiftSlide = (index + giftSlides.length) % giftSlides.length;
    giftSlides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== currentGiftSlide;
      slide.setAttribute("aria-label", `${toMyanmarDigits(slideIndex + 1)} / ${toMyanmarDigits(giftSlides.length)}`);
    });
    giftDots.forEach((dot, dotIndex) => {
      dot.setAttribute("aria-current", String(dotIndex === currentGiftSlide));
    });
    giftStatus.textContent = `${toMyanmarDigits(currentGiftSlide + 1)} / ${toMyanmarDigits(giftSlides.length)}`;
  }

  giftCarousel.querySelector("[data-gift-previous]").addEventListener("click", () => {
    showGiftSlide(currentGiftSlide - 1);
  });
  giftCarousel.querySelector("[data-gift-next]").addEventListener("click", () => {
    showGiftSlide(currentGiftSlide + 1);
  });
  giftDots.forEach((dot, index) => {
    dot.addEventListener("click", () => showGiftSlide(index));
  });

  giftCarousel.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    swipeStart = { x: event.clientX, y: event.clientY };
  });
  giftCarousel.addEventListener("pointerup", (event) => {
    if (!swipeStart) return;
    const deltaX = event.clientX - swipeStart.x;
    const deltaY = event.clientY - swipeStart.y;
    swipeStart = undefined;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    showGiftSlide(currentGiftSlide + (deltaX < 0 ? 1 : -1));
  });
  giftCarousel.addEventListener("pointercancel", () => {
    swipeStart = undefined;
  });

  showGiftSlide(0);
}

const storyCarousel = document.querySelector("#story-carousel");

if (storyCarousel) {
  const storySlides = [...storyCarousel.querySelectorAll("[data-story-slide]")];
  let currentStorySlide = 0;
  let storySwipeStart;

  function showStorySlide(index) {
    currentStorySlide = (index + storySlides.length) % storySlides.length;
    storySlides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== currentStorySlide;
      slide.setAttribute("aria-label", `${toMyanmarDigits(slideIndex + 1)} / ${toMyanmarDigits(storySlides.length)}`);
    });
  }

  storyCarousel.addEventListener("pointerdown", (event) => {
    storySwipeStart = { x: event.clientX, y: event.clientY };
  });
  storyCarousel.addEventListener("pointerup", (event) => {
    if (!storySwipeStart) return;
    const deltaX = event.clientX - storySwipeStart.x;
    const deltaY = event.clientY - storySwipeStart.y;
    storySwipeStart = undefined;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    showStorySlide(currentStorySlide + (deltaX < 0 ? 1 : -1));
  });
  storyCarousel.addEventListener("pointercancel", () => {
    storySwipeStart = undefined;
  });

  showStorySlide(0);
  window.setInterval(() => showStorySlide(currentStorySlide + 1), 5000);
}

rsvpForm.elements.attendance.forEach((choice) => {
  choice.addEventListener("change", () => {
    const attending = rsvpForm.elements.attendance.value === "attending";
    guestCount.disabled = !attending;
    if (!attending) guestCount.value = "guest-1";
  });
});

rsvpForm.addEventListener("submit", () => {
  const attending = rsvpForm.elements.attendance.value === "attending";
  const guestValues = {
    "guest-1": "1",
    "guest-2": "2",
    "guest-3": "3",
    "guest-4": "4",
  };

  document.querySelector("#google-name").value = document.querySelector("#guest-name").value.trim();
  document.querySelector("#google-phone").value = document.querySelector("#guest-phone").value.trim();
  document.querySelector("#google-attendance").value = attending ? "yes" : "no";
  document.querySelector("#google-guests").value = attending ? guestValues[guestCount.value] : "1";
  document.querySelector("#google-wishes").value = document.querySelector("#guest-wishes").value.trim();
  rsvpForm.hidden = true;
  rsvpThankYou.hidden = false;
  rsvpThankYou.focus();
});