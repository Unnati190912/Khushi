
document.addEventListener("DOMContentLoaded", () => {

  /* ======================================
     1. ELEMENTS
  ====================================== */

  const cover = document.getElementById("cover");
  const openButton = document.getElementById("openInvitation");

  const gateScreen = document.getElementById("gateScreen");
  const mainInvitation = document.getElementById("mainInvitation");

  const music = document.getElementById("weddingMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicIcon = document.getElementById("musicIcon");
  const musicLabel = document.getElementById("musicLabel");

  const scratchCanvas = document.getElementById("scratchCanvas");
  const scratchHint = document.getElementById("scratchHint");

  const venueFullscreen = document.getElementById("venueFullscreen");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;


  /* ======================================
     2. STATE
  ====================================== */

  let isOpening = false;
  let isScratching = false;
  let scratchRevealed = false;
  let isPlaying = false;

  let scratchContext = null;
  let scratchWidth = 0;
  let scratchHeight = 0;

  let scratchCheckCounter = 0;
  let fullscreenTimer = null;
  let resizeTimer = null;


  /* ======================================
     3. BACKGROUND MUSIC
  ====================================== */

  function updateMusicButton() {

    if (!musicIcon || !musicLabel) return;

    musicIcon.textContent = isPlaying ? "♫" : "♪";

    musicLabel.textContent = isPlaying
      ? "Pause Music"
      : "Play Music";

  }


  async function playMusic() {

    if (!music) {
      console.error("Music element not found.");
      return;
    }

    try {

      music.loop = true;
      music.volume = 0.65;

      await music.play();

      isPlaying = true;
      updateMusicButton();

      console.log("Wedding music playing.");

    } catch (error) {

      isPlaying = false;
      updateMusicButton();

      console.error("Music playback failed:", error);

      if (musicLabel) {
        musicLabel.textContent = "Tap to Play Music";
      }

    }

  }


  function pauseMusic() {

    if (!music) return;

    music.pause();

    isPlaying = false;
    updateMusicButton();

  }


  if (musicToggle) {

    musicToggle.addEventListener("click", () => {

      if (!music) return;

      if (music.paused) {
        playMusic();
      } else {
        pauseMusic();
      }

    });

  }


  if (music) {

    music.addEventListener("play", () => {
      isPlaying = true;
      updateMusicButton();
    });

    music.addEventListener("pause", () => {
      isPlaying = false;
      updateMusicButton();
    });

    music.addEventListener("error", () => {

      isPlaying = false;
      updateMusicButton();

      console.error(
        "Could not load assets/wedding-music.mp3"
      );

      if (musicLabel) {
        musicLabel.textContent = "Music unavailable";
      }

    });

  }

  updateMusicButton();


  /* ======================================
     4. OPENING GATE
  ====================================== */

  function finishOpening() {

    if (gateScreen) {

      gateScreen.classList.remove("active");
      gateScreen.setAttribute("aria-hidden", "true");

    }

    if (mainInvitation) {
      mainInvitation.hidden = false;
    }

    document.body.classList.remove("locked");

    // Scratch canvas is initialised only after
    // the invitation becomes visible.
    initialiseScratchCard();

    startPageAnimations();

    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }

  }


  function openGate() {

    if (isOpening) return;

    isOpening = true;

    if (!gateScreen) {
      finishOpening();
      return;
    }

    gateScreen.classList.add("active");
    gateScreen.setAttribute("aria-hidden", "false");

    const leftDoor = gateScreen.querySelector(".gate-left");
    const rightDoor = gateScreen.querySelector(".gate-right");
    const gateText = gateScreen.querySelector(".gate-center-text");


    if (
      window.gsap &&
      leftDoor &&
      rightDoor &&
      !reducedMotion
    ) {

      const timeline = window.gsap.timeline({
        onComplete: finishOpening
      });

      if (gateText) {

        timeline.to(gateText, {
          opacity: 0,
          duration: 0.5,
          ease: "power2.out"
        });

      }

      timeline.to(leftDoor, {
        xPercent: -105,
        duration: 1.8,
        ease: "power3.inOut"
      }, "-=0.1");

      timeline.to(rightDoor, {
        xPercent: 105,
        duration: 1.8,
        ease: "power3.inOut"
      }, "<");

    } else if (reducedMotion) {

      finishOpening();

    } else {

      leftDoor.style.transition =
        "transform 1.8s cubic-bezier(.76,0,.24,1)";

      rightDoor.style.transition =
        "transform 1.8s cubic-bezier(.76,0,.24,1)";

      requestAnimationFrame(() => {

        leftDoor.style.transform = "translateX(-105%)";
        rightDoor.style.transform = "translateX(105%)";

        if (gateText) {
          gateText.style.opacity = "0";
        }

      });

      window.setTimeout(finishOpening, 1900);

    }

  }


  if (openButton) {

    openButton.addEventListener("click", () => {

      if (isOpening) return;

      // Start music directly from the user's tap.
      playMusic();

      document.body.classList.add("locked");

      if (cover) {

        cover.style.transition = "opacity .6s ease";
        cover.style.opacity = "0";

      }

      window.setTimeout(() => {

        if (cover) {
          cover.style.display = "none";
        }

        openGate();

      }, reducedMotion ? 0 : 600);

    });

  }


  /* ======================================
     5. SCRATCH CARD SETUP
  ====================================== */

  function initialiseScratchCard() {

    if (!scratchCanvas || scratchRevealed) return;

    const rect = scratchCanvas.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    scratchWidth = rect.width;
    scratchHeight = rect.height;

    const ratio = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    scratchCanvas.width = Math.round(
      scratchWidth * ratio
    );

    scratchCanvas.height = Math.round(
      scratchHeight * ratio
    );

    scratchContext = scratchCanvas.getContext("2d", {
      willReadFrequently: true
    });

    if (!scratchContext) return;

    scratchContext.setTransform(
      ratio, 0, 0, ratio, 0, 0
    );

    // Gold scratch coating.
    const gradient = scratchContext.createLinearGradient(
      0, 0, scratchWidth, scratchHeight
    );

    gradient.addColorStop(0, "#a77b3e");
    gradient.addColorStop(.45, "#e2c58c");
    gradient.addColorStop(1, "#b28a4c");

    scratchContext.globalCompositeOperation = "source-over";
    scratchContext.fillStyle = gradient;

    scratchContext.fillRect(
      0, 0, scratchWidth, scratchHeight
    );

    // Decorative inner border.
    scratchContext.strokeStyle = "rgba(90,55,25,.5)";
    scratchContext.lineWidth = 1;

    scratchContext.strokeRect(
      12,
      12,
      scratchWidth - 24,
      scratchHeight - 24
    );

    // Text on gold surface.
    scratchContext.textAlign = "center";
    scratchContext.textBaseline = "middle";
    scratchContext.fillStyle = "#50321e";

    scratchContext.font = "600 11px Montserrat, sans-serif";

    scratchContext.fillText(
      "A SPECIAL DAY AWAITS",
      scratchWidth / 2,
      scratchHeight / 2 - 28
    );

    scratchContext.font = "25px Georgia, serif";

    scratchContext.fillText(
      "Scratch to Reveal",
      scratchWidth / 2,
      scratchHeight / 2 + 5
    );

    scratchContext.font = "18px Georgia, serif";

    scratchContext.fillText(
      "✧  ✦  ✧",
      scratchWidth / 2,
      scratchHeight / 2 + 42
    );

    // Erase mode.
    scratchContext.globalCompositeOperation = "destination-out";
    scratchContext.lineCap = "round";
    scratchContext.lineJoin = "round";
    scratchContext.lineWidth = 42;

  }


  /* ======================================
     6. SCRATCH MOVEMENT
  ====================================== */

  function getPosition(event) {

    const rect = scratchCanvas.getBoundingClientRect();

    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };

  }


  function scratchAt(event) {

    if (!scratchContext || scratchRevealed) return;

    const position = getPosition(event);

    scratchContext.lineTo(position.x, position.y);
    scratchContext.stroke();

    scratchContext.beginPath();

    scratchContext.arc(
      position.x,
      position.y,
      21,
      0,
      Math.PI * 2
    );

    scratchContext.fill();

    scratchCheckCounter++;

    // Check periodically for better performance.
    if (scratchCheckCounter % 5 === 0) {
      checkScratchProgress();
    }

  }


  /* ======================================
     7. SCRATCH PROGRESS
  ====================================== */

  function checkScratchProgress() {

    if (!scratchContext || scratchRevealed) return;

    try {

      const ratio = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      const pixelWidth = scratchCanvas.width;
      const pixelHeight = scratchCanvas.height;

      const pixels = scratchContext.getImageData(
        0,
        0,
        pixelWidth,
        pixelHeight
      ).data;

      let transparent = 0;
      let sampled = 0;

      // Sample alpha channel of canvas pixels.
      for (let i = 3; i < pixels.length; i += 128) {

        sampled++;

        if (pixels[i] < 100) {
          transparent++;
        }

      }

      const progress = transparent / sampled;

      if (progress >= 0.38) {
        revealScratchCard();
      }

    } catch (error) {

      console.error("Scratch progress check failed:", error);

    }

  }


  /* ======================================
     8. FULL SCREEN VENUE REVEAL
  ====================================== */

  function showFullscreenVenue() {

    if (!venueFullscreen) return;

    venueFullscreen.classList.add("show");
    venueFullscreen.setAttribute("aria-hidden", "false");

    document.body.classList.add("locked");

    // Keep it visible for exactly 2 seconds,
    // then fade it away.
    window.clearTimeout(fullscreenTimer);

    fullscreenTimer = window.setTimeout(() => {

      venueFullscreen.classList.remove("show");
      venueFullscreen.setAttribute("aria-hidden", "true");

      window.setTimeout(() => {

        document.body.classList.remove("locked");

      }, 500);

    }, 2000);

  }


  function revealScratchCard() {

    if (scratchRevealed) return;

    scratchRevealed = true;
    isScratching = false;

    if (scratchCanvas) {

      scratchCanvas.style.transition = "opacity .35s ease";
      scratchCanvas.style.opacity = "0";
      scratchCanvas.style.pointerEvents = "none";

    }

    if (scratchHint) {

      scratchHint.textContent =
        "✧ 18 January 2027 · Samardha Jungle Resort ✧";

    }

    window.setTimeout(() => {

      if (scratchCanvas) {
        scratchCanvas.style.display = "none";
      }

      // Full-screen photo takes over after scratch.
      showFullscreenVenue();

    }, 350);

  }


  /* ======================================
     9. MOUSE + MOBILE TOUCH EVENTS
  ====================================== */

  if (scratchCanvas) {

    scratchCanvas.addEventListener("pointerdown", (event) => {

      if (!scratchContext || scratchRevealed) return;

      isScratching = true;

      scratchCanvas.setPointerCapture(event.pointerId);

      const position = getPosition(event);

      scratchContext.beginPath();

      scratchContext.moveTo(
        position.x,
        position.y
      );

      scratchAt(event);

    });


    scratchCanvas.addEventListener("pointermove", (event) => {

      if (!isScratching || scratchRevealed) return;

      scratchAt(event);

    });


    function stopScratching() {

      if (!isScratching) return;

      isScratching = false;

      if (scratchContext) {
        scratchContext.beginPath();
      }

      checkScratchProgress();

    }


    scratchCanvas.addEventListener("pointerup", stopScratching);
    scratchCanvas.addEventListener("pointercancel", stopScratching);
    scratchCanvas.addEventListener("lostpointercapture", stopScratching);

  }


  /* ======================================
     10. SCROLL ANIMATIONS
  ====================================== */

  function startPageAnimations() {

    if (!window.gsap || reducedMotion) return;

    const gsap = window.gsap;

    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    const heroElements = document.querySelectorAll(
      ".hero .eyebrow, " +
      ".hero .blessing, " +
      ".hero-heading, " +
      ".hero-subtitle, " +
      ".couple-photo, " +
      ".couple-names, " +
      ".hero-date"
    );

    gsap.fromTo(
      heroElements,
      {
        opacity: 0,
        y: 30
      },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: .13,
        ease: "power3.out",
        delay: .2
      }
    );


    const sections = document.querySelectorAll(
      ".scratch-section .eyebrow, " +
      ".scratch-section .section-heading, " +
      ".scratch-section .section-description, " +
      ".scratch-wrapper, " +
      ".scratch-hint, " +
      ".portrait-card, " +
      ".family-card, " +
      ".event-card, " +
      ".welcome-names, " +
      ".rsvp-names, " +
      ".contact-details, " +
      ".with-love-label, " +
      ".with-love-names, " +
      ".footer h2, " +
      ".footer > p"
    );


    sections.forEach((element) => {

      const settings = {
        opacity: 1,
        y: 0,
        duration: .9,
        ease: "power2.out"
      };

      if (window.ScrollTrigger) {

        settings.scrollTrigger = {
          trigger: element,
          start: "top 88%",
          once: true
        };

      }

      gsap.fromTo(
        element,
        {
          opacity: 0,
          y: 30
        },
        settings
      );

    });


    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }

  }


  /* ======================================
     11. RESIZE SUPPORT
  ====================================== */

  window.addEventListener("resize", () => {

    window.clearTimeout(resizeTimer);

    resizeTimer = window.setTimeout(() => {

      if (
        !scratchRevealed &&
        scratchCanvas &&
        mainInvitation &&
        !mainInvitation.hidden
      ) {

        // Rebuild scratch layer for new dimensions.
        initialiseScratchCard();

      }

      if (window.ScrollTrigger) {
        window.ScrollTrigger.refresh();
      }

    }, 250);

  });


  /* ======================================
     12. IMAGE ERROR CHECK
  ====================================== */

  document.querySelectorAll("img").forEach((image) => {

    image.addEventListener("error", () => {

      console.error(
        "Image not found:",
        image.getAttribute("src")
      );

    });

  });


  /* ======================================
     13. INITIAL PAGE STATE
  ====================================== */

  if (mainInvitation) {
    mainInvitation.hidden = true;
  }

  if (gateScreen) {

    gateScreen.classList.remove("active");
    gateScreen.setAttribute("aria-hidden", "true");

  }

  if (venueFullscreen) {

    venueFullscreen.classList.remove("show");
    venueFullscreen.setAttribute("aria-hidden", "true");

  }

  document.body.classList.add("locked");

});
