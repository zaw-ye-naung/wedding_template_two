const weddingDate = new Date("2027-10-16T16:00:00+06:30");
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
const pageTrack = document.querySelector("#page-track");
const bookPages = [...pageTrack.querySelectorAll(":scope > section:not(.invitation-intro), :scope > .site-footer")];
const giftsPageIndex = bookPages.findIndex((page) => page.id === "gifts");
const pageContents = bookPages.map((page) => page.querySelector(":scope > .page-content"));
const previousPageButton = document.querySelector("[data-page-previous]");
const nextPageButton = document.querySelector("[data-page-next]");
const pageCount = document.querySelector("[data-page-count]");
let currentPageIndex = 0;
let wheelReady = true;
let swipeStart;
let pendingNavigation;

function fitBookPages() {
  const page = bookPages[currentPageIndex];
  const content = pageContents[currentPageIndex];
  if (!page || !content || document.body.classList.contains("invitation-closed")) return;

  const fitTarget = content.querySelector(".page-panel-fit-content") || content;
  content.style.setProperty("--page-offset-y", "0px");
  content.style.setProperty("--page-scale", "1");
  fitTarget.style.setProperty("--fit-offset-y", "0px");
  fitTarget.style.setProperty("--fit-scale", "1");

  const pageBounds = pageTrack.getBoundingClientRect();
  const controlsBounds = document.querySelector(".page-turn-controls").getBoundingClientRect();
  const safeBounds = {
    left: pageBounds.left + 22,
    right: pageBounds.right - 22,
    top: pageBounds.top + 22,
    bottom: Math.min(pageBounds.bottom - 22, controlsBounds.top - 12),
  };
  const fitBounds = fitTarget.getBoundingClientRect();
  const centerX = (fitBounds.left + fitBounds.right) / 2;
  const centerY = (fitBounds.top + fitBounds.bottom) / 2;
  const safeCenterY = (safeBounds.top + safeBounds.bottom) / 2;
  const visibleElements = [...fitTarget.querySelectorAll("*")].filter((element) => {
    const style = window.getComputedStyle(element);
    if (element.hidden || style.display === "none" || style.visibility === "hidden") return false;

    const hasVisibleChildren = [...element.children].some((child) => {
      const childStyle = window.getComputedStyle(child);
      return !child.hidden && childStyle.display !== "none" && childStyle.visibility !== "hidden";
    });
    const hasSurface = style.backgroundColor !== "rgba(0, 0, 0, 0)"
      || style.backgroundImage !== "none"
      || [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth]
        .some((width) => Number.parseFloat(width) > 0);
    const containsTextOrControl = element.matches("h1, h2, h3, h4, p, a, button, label, legend, input, select, textarea, img, svg");

    return !hasVisibleChildren || hasSurface || containsTextOrControl;
  });
  const visibleBounds = visibleElements
    .map((element) => element.getBoundingClientRect())
    .filter((bounds) => bounds.width || bounds.height);
  if (!visibleBounds.length) return;

  const contentBounds = {
    left: Math.min(...visibleBounds.map((bounds) => bounds.left)),
    right: Math.max(...visibleBounds.map((bounds) => bounds.right)),
    top: Math.min(...visibleBounds.map((bounds) => bounds.top)),
    bottom: Math.max(...visibleBounds.map((bounds) => bounds.bottom)),
  };
  const contentCenterY = (contentBounds.top + contentBounds.bottom) / 2;
  const fitScale = (available, extent) => (extent > 0 ? available / extent : 1);
  const maxScale = window.matchMedia("(max-width: 760px), (max-height: 520px)").matches ? Infinity : 1;
  const scale = Math.min(
    maxScale,
    fitScale(centerX - safeBounds.left, centerX - contentBounds.left),
    fitScale(safeBounds.right - centerX, contentBounds.right - centerX),
    fitScale(safeCenterY - safeBounds.top, contentCenterY - contentBounds.top),
    fitScale(safeBounds.bottom - safeCenterY, contentBounds.bottom - contentCenterY),
  );
  const offsetY = safeCenterY - centerY - scale * (contentCenterY - centerY);
  if (fitTarget === content) {
    content.style.setProperty("--page-offset-y", `${offsetY}px`);
    content.style.setProperty("--page-scale", String(scale));
  } else {
    fitTarget.style.setProperty("--fit-offset-y", `${offsetY}px`);
    fitTarget.style.setProperty("--fit-scale", String(scale));
  }
}

bookPages[0].addEventListener("animationend", (event) => {
  if (event.animationName === "invitation-reveal") fitBookPages();
});

window.addEventListener("resize", fitBookPages, { passive: true });
window.visualViewport?.addEventListener("resize", fitBookPages, { passive: true });
document.fonts?.ready.then(fitBookPages);
window.requestAnimationFrame(fitBookPages);

bookPages.forEach((page, index) => {
  page.style.zIndex = String(bookPages.length - index);
  page.tabIndex = -1;
  page.setAttribute("aria-hidden", "true");
  page.inert = true;
});

function updatePageControls() {
  previousPageButton.disabled = currentPageIndex === 0;
  nextPageButton.disabled = currentPageIndex === bookPages.length - 1;
  pageCount.textContent = `${toMyanmarDigits(currentPageIndex + 1)} / ${toMyanmarDigits(bookPages.length)}`;
}

function revealPage(page) {
  page.querySelectorAll(".will-reveal").forEach((target) => target.classList.add("is-revealed"));
}

function syncPageState() {
  bookPages.forEach((page, index) => {
    page.classList.toggle("is-flipped", index < currentPageIndex);
    page.setAttribute("aria-hidden", String(index !== currentPageIndex));
    page.inert = index !== currentPageIndex;
  });
}

function turnToPage(nextIndex, focusTarget) {
  const boundedIndex = Math.max(0, Math.min(nextIndex, bookPages.length - 1));

  if (boundedIndex === currentPageIndex) {
    if (focusTarget instanceof HTMLElement) focusTarget.focus({ preventScroll: true });
    return;
  }

  const isTurningBack = boundedIndex < currentPageIndex;
  const turningPage = bookPages[isTurningBack ? boundedIndex : currentPageIndex];
  const baseZIndex = turningPage.style.zIndex;

  if (isTurningBack) turningPage.style.zIndex = String(bookPages.length + 1);

  currentPageIndex = boundedIndex;
  syncPageState();
  revealPage(bookPages[currentPageIndex]);
  updatePageControls();
  if (!isTurningBack) fitBookPages();

  if (focusTarget instanceof HTMLElement) focusTarget.focus({ preventScroll: true });

  window.setTimeout(() => {
    turningPage.style.zIndex = baseZIndex;
    fitBookPages();
  }, prefersReducedMotion.matches ? 0 : 900);
}

function turnPage(direction) {
  turnToPage(currentPageIndex + direction);
}

previousPageButton.addEventListener("click", () => turnPage(-1));
nextPageButton.addEventListener("click", () => turnPage(1));

pageTrack.addEventListener("wheel", (event) => {
  if (event.ctrlKey || (event.target instanceof Element && event.target.closest("input, select, textarea, [contenteditable='true'], button, a, .story-carousel, .gift-carousel"))) return;

  const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
  if (Math.abs(delta) < 18) return;

  event.preventDefault();
  if (!wheelReady) return;

  wheelReady = false;
  turnPage(delta > 0 ? 1 : -1);

  window.setTimeout(() => {
    wheelReady = true;
  }, prefersReducedMotion.matches ? 250 : 850);
}, { passive: false });

pageTrack.addEventListener("pointerdown", (event) => {
  if (event.target instanceof Element && event.target.closest("button, a, input, select, textarea, [contenteditable='true'], .story-carousel, .gift-carousel")) return;
  swipeStart = { x: event.clientX, y: event.clientY };
});

pageTrack.addEventListener("pointerup", (event) => {
  if (!swipeStart) return;

  const deltaX = event.clientX - swipeStart.x;
  const deltaY = event.clientY - swipeStart.y;
  swipeStart = undefined;

  if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
  turnPage(deltaX < 0 ? 1 : -1);
});

pageTrack.addEventListener("pointercancel", () => {
  swipeStart = undefined;
});

document.addEventListener("keydown", (event) => {
  if (!document.body.classList.contains("invitation-open") || (event.key !== "ArrowRight" && event.key !== "ArrowLeft")) return;
  if (event.target instanceof Element && event.target.closest("input, select, textarea, button, a, [contenteditable='true']")) return;

  event.preventDefault();
  turnPage(event.key === "ArrowRight" ? 1 : -1);
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;

  const link = event.target.closest("a[href^='#']");
  if (!link) return;

  const target = document.querySelector(link.hash);
  if (!target) return;

  const targetPageIndex = bookPages.findIndex((page) => page === target || page.contains(target));
  if (targetPageIndex < 0) return;

  if (document.body.classList.contains("invitation-closed")) {
    event.preventDefault();
    pendingNavigation = { target, targetPageIndex };
    window.history.replaceState(null, "", link.hash);
    openInvitationButton.click();
    return;
  }

  if (!document.body.classList.contains("invitation-open")) return;

  event.preventDefault();
  turnToPage(targetPageIndex, target);
  window.history.replaceState(null, "", link.hash);
});

function preparePageReveals() {
  if (prefersReducedMotion.matches) return;

  const revealTargets = document.querySelectorAll(
    ".hero-content > *:not(br), .page-content-welcome > *, .countdown-item, .story-image, .story-copy > *, .section-heading > *, .detail-card, .page-content-quote > *, .travel-copy > *, .travel-note, .travel-image, .rsvp-inner > *, #rsvp-form > .form-row, #rsvp-form > .button, .gift-section > *, .gift-slide, .gift-carousel-controls, .gift-carousel-dots, .page-content-footer > *",
  );

  const revealIndexes = new Map();

  revealTargets.forEach((target) => {
    const parent = target.parentElement;
    const index = revealIndexes.get(parent) ?? 0;

    revealIndexes.set(parent, index + 1);
    target.style.setProperty("--reveal-delay", `${Math.min(index, 4) * 90}ms`);

    if (target.matches(".story-image")) target.dataset.revealDirection = "left";
    if (target.matches(".travel-image")) target.dataset.revealDirection = "right";

    target.classList.add("will-reveal");
  });
}

updatePageControls();

openInvitationButton.addEventListener("click", () => {
  if (invitationFolio.classList.contains("is-opening")) return;

  openInvitationButton.disabled = true;
  invitationStatus.textContent = "ဖဲကြိုးကို ဖြည်ပြီး ဖိတ်စာကို ဖွင့်နေပါသည်";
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

      preparePageReveals();
      syncPageState();

      const requestedPage = pendingNavigation;
      pendingNavigation = undefined;

      if (requestedPage) {
        turnToPage(requestedPage.targetPageIndex, requestedPage.target);
      } else {
        document.querySelector("#hero-title").focus({ preventScroll: true });
      }

      revealPage(bookPages[currentPageIndex]);
      fitBookPages();
      window.setTimeout(fitBookPages, 80);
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
  turnToPage(giftsPageIndex, bookPages[giftsPageIndex]);
});