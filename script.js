/* ==========================================================================
   HANEEN — MY FAVORITE MEMORY
   Interactive Gallery, Audio Atmosphere & Animations
   ========================================================================== */

/* Easily add or replace photos here!
   Any extra images/photo9.jpg, photo10.jpg, etc. are also auto-detected when hosted. */
const GALLERY_PHOTOS = [
  { src: "images/photo1.jpg", caption: "Sunlit waves & quiet grace" },
  { src: "images/photo2.jpg", caption: "Peaceful beside the turquoise sea" },
  { src: "images/photo3.jpg", caption: "Where the tide meets your smile" },
  { src: "images/photo4.jpg", caption: "Golden shadows & effortless beauty" },
  { src: "images/photo5.jpg", caption: "Resting in the warmth of the sun" },
  { src: "images/photo6.jpg", caption: "Sunlight dancing across your eyes" },
  { src: "images/photo7.jpg", caption: "The little golden heart & ocean light" },
  { src: "images/photo8.jpg", caption: "Sun-kissed, candid & carefree" }
];

const SECRET_NOTES = [
  "Every time I look at your photos, I catch myself smiling without even realizing it.",
  "You have a way of making ordinary days feel like my favorite memories.",
  "No sunset, no ocean, and no view in this world compares to the warmth in your eyes.",
  "If I could choose one person to share every quiet moment with, it would always be you, Haneen.",
  "You are not just someone I admire—you are the softest, brightest part of my heart."
];

document.addEventListener("DOMContentLoaded", () => {
  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  // DOM Elements
  const introScreen = document.getElementById("intro-screen");
  const enterBtn = document.getElementById("enter-btn");
  const mainExp = document.getElementById("main-experience");
  const audioBar = document.getElementById("audio-bar");
  const musicToggleBtn = document.getElementById("music-toggle-btn");
  const musicStatusText = document.getElementById("music-status-text");
  const eqBars = document.getElementById("eq-bars");
  const sfxMuteBtn = document.getElementById("sfx-mute-btn");
  const sfxIcon = document.getElementById("sfx-icon");

  const sliderTrack = document.getElementById("slider-track");
  const sliderDots = document.getElementById("slider-dots");
  const sliderPrev = document.getElementById("slider-prev");
  const sliderNext = document.getElementById("slider-next");
  const sliderAutoplayBtn = document.getElementById("slider-autoplay-btn");
  const exhibitionGrid = document.getElementById("exhibition-grid");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");

  const noteModal = document.getElementById("note-modal");
  const noteEyebrow = document.getElementById("note-eyebrow");
  const noteMessage = document.getElementById("note-message");
  const secretCountEl = document.getElementById("secret-count");
  const secretProgressBtn = document.getElementById("secret-progress-btn");
  const oneMoreBtn = document.getElementById("one-more-btn");
  const letterModal = document.getElementById("letter-modal");

  // State
  let currentSlide = 0;
  let autoplayTimer = null;
  let isAutoplay = true;
  let currentLightboxIndex = 0;
  const foundNotes = new Set();

  // ========================================================================
  // Audio Engine: Uses music.mp3 if available, else lush Web Audio piano/pad
  // ========================================================================
  let audioCtx = null;
  let isMusicPlaying = false;
  let isSfxMuted = false;
  let synthLoopTimer = null;
  let mp3Audio = null;
  let useMp3 = false;

  function initAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playSfx(type = "chime") {
    if (isSfxMuted) return;
    initAudioContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    if (type === "heart") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    } else if (type === "enter") {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "triangle";
        o.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(0.06, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.9);
        o.connect(g).connect(audioCtx.destination);
        o.start(now + i * 0.08);
        o.stop(now + i * 0.08 + 0.92);
      });
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(659.25, now);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    }
  }

  function startRomanticSynth() {
    initAudioContext();
    if (!audioCtx) return;
    const progression = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0]   // G6
    ];
    let step = 0;

    const playBar = () => {
      if (!isMusicPlaying || useMp3) return;
      const chord = progression[step % progression.length];
      const now = audioCtx.currentTime;
      chord.forEach((freq, idx) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.35);
        gain.gain.setValueAtTime(0.001, now + idx * 0.35);
        gain.gain.linearRampToValueAtTime(0.032, now + idx * 0.35 + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.35 + 2.4);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(now + idx * 0.35);
        osc.stop(now + idx * 0.35 + 2.45);
      });
      step++;
    };

    playBar();
    synthLoopTimer = setInterval(playBar, 2600);
  }

  function updateMusicUI() {
    musicStatusText.textContent = isMusicPlaying ? "Pause Music" : "Play Music";
    eqBars.classList.toggle("is-playing", isMusicPlaying);
  }

  function startMusic() {
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    updateMusicUI();

    if (!mp3Audio) {
      mp3Audio = new Audio("music.mp3");
      mp3Audio.loop = true;
      mp3Audio.volume = 0.55;
      mp3Audio.addEventListener("canplaythrough", () => {
        useMp3 = true;
        if (synthLoopTimer) {
          clearInterval(synthLoopTimer);
          synthLoopTimer = null;
        }
        if (isMusicPlaying) mp3Audio.play().catch(() => {});
      }, { once: true });
      mp3Audio.addEventListener("error", () => {
        useMp3 = false;
      }, { once: true });
    }

    if (useMp3) {
      mp3Audio.play().catch(() => startRomanticSynth());
    } else {
      startRomanticSynth();
    }
  }

  function pauseMusic() {
    isMusicPlaying = false;
    updateMusicUI();
    if (mp3Audio && !mp3Audio.paused) mp3Audio.pause();
    if (synthLoopTimer) {
      clearInterval(synthLoopTimer);
      synthLoopTimer = null;
    }
  }

  musicToggleBtn.addEventListener("click", () => {
    if (isMusicPlaying) pauseMusic();
    else startMusic();
  });

  sfxMuteBtn.addEventListener("click", () => {
    isSfxMuted = !isSfxMuted;
    sfxIcon.innerHTML = isSfxMuted ? "&#128263;" : "&#128266;";
  });

  // ========================================================================
  // 1. Opening Experience Transition
  // ========================================================================
  enterBtn.addEventListener("click", () => {
    playSfx("enter");
    startMusic();
    introScreen.classList.add("is-leaving");
    mainExp.classList.remove("is-hidden");
    audioBar.classList.remove("is-hidden");
    setTimeout(() => {
      introScreen.style.display = "none";
      observeReveals();
    }, 420);
  });

  // ========================================================================
  // Gallery, Slider & Auto-Discovery of Extra Photos
  // ========================================================================
  function renderGallery() {
    sliderTrack.innerHTML = "";
    sliderDots.innerHTML = "";
    exhibitionGrid.innerHTML = "";

    GALLERY_PHOTOS.forEach((photo, idx) => {
      // Slider slide
      const slide = document.createElement("div");
      slide.className = "slide-item";
      slide.innerHTML = `
        <div class="slide-blur-bg" style="background-image:url('${photo.src}')"></div>
        <img src="${photo.src}" alt="Haneen memory ${idx + 1}" loading="lazy" decoding="async" />
        <div class="slide-caption">${photo.caption}</div>
      `;
      slide.addEventListener("click", () => openLightbox(idx));
      sliderTrack.appendChild(slide);

      // Slider dot
      const dot = document.createElement("button");
      dot.className = `slider-dot ${idx === currentSlide ? "active" : ""}`;
      dot.type = "button";
      dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      dot.addEventListener("click", () => {
        playSfx("chime");
        goToSlide(idx);
      });
      sliderDots.appendChild(dot);

      // Exhibition grid card
      const card = document.createElement("div");
      card.className = "luxury-frame exhibition-item tilt-card";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Open memory ${idx + 1}`);
      card.innerHTML = `
        <img src="${photo.src}" alt="${photo.caption}" loading="lazy" decoding="async" />
        <div class="frame-caption">
          <span>${String(idx + 1).padStart(2, "0")}</span>
          <p>${photo.caption}</p>
        </div>
      `;
      card.addEventListener("click", () => openLightbox(idx));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });
      exhibitionGrid.appendChild(card);
    });

    attachTiltEffects();
  }

  function goToSlide(index) {
    currentSlide = (index + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    sliderTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    Array.from(sliderDots.children).forEach((d, i) => {
      d.classList.toggle("active", i === currentSlide);
    });
  }

  function startAutoplay() {
    stopAutoplay();
    if (!isAutoplay) return;
    autoplayTimer = setInterval(() => goToSlide(currentSlide + 1), 2600);
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  sliderPrev.addEventListener("click", () => {
    playSfx("chime");
    goToSlide(currentSlide - 1);
    startAutoplay();
  });

  sliderNext.addEventListener("click", () => {
    playSfx("chime");
    goToSlide(currentSlide + 1);
    startAutoplay();
  });

  sliderAutoplayBtn.addEventListener("click", () => {
    isAutoplay = !isAutoplay;
    sliderAutoplayBtn.textContent = isAutoplay ? "Pause Slideshow" : "Resume Slideshow";
    if (isAutoplay) startAutoplay();
    else stopAutoplay();
  });

  // Probe for extra user-added photos (photo9.jpg .. photo20.jpg) when hosted in a folder
  function probeExtraPhotos(startIndex = 9) {
    if (window.location.protocol === "about:" || window.location.protocol === "blob:") return;
    const probe = new Image();
    const candidateSrc = `images/photo${startIndex}.jpg`;
    probe.onload = () => {
      GALLERY_PHOTOS.push({
        src: candidateSrc,
        caption: `Favorite memory #${startIndex}`
      });
      renderGallery();
      if (startIndex < 24) probeExtraPhotos(startIndex + 1);
    };
    probe.src = candidateSrc;
  }

  // ========================================================================
  // Full-Screen Cinematic Lightbox
  // ========================================================================
  function openLightbox(index) {
    playSfx("chime");
    currentLightboxIndex = (index + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    updateLightboxContent();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function updateLightboxContent() {
    const item = GALLERY_PHOTOS[currentLightboxIndex];
    lightboxImg.src = item.src;
    lightboxCaption.textContent = item.caption;
    lightboxCounter.textContent = `${String(currentLightboxIndex + 1).padStart(2, "0")} / ${String(GALLERY_PHOTOS.length).padStart(2, "0")}`;
  }

  document.querySelectorAll(".gallery-trigger").forEach((el) => {
    el.addEventListener("click", () => {
      const idx = parseInt(el.dataset.index || "0", 10);
      openLightbox(idx);
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(parseInt(el.dataset.index || "0", 10));
      }
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => {
    playSfx("chime");
    currentLightboxIndex = (currentLightboxIndex - 1 + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    updateLightboxContent();
  });
  lightboxNext.addEventListener("click", () => {
    playSfx("chime");
    currentLightboxIndex = (currentLightboxIndex + 1) % GALLERY_PHOTOS.length;
    updateLightboxContent();
  });

  // Touch swipe for lightbox & slider
  let touchStartX = 0;
  lightbox.addEventListener("touchstart", (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(dx) > 45) {
      if (dx > 0) lightboxPrev.click();
      else lightboxNext.click();
    }
  }, { passive: true });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.hidden) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") lightboxPrev.click();
      if (e.key === "ArrowRight") lightboxNext.click();
    } else if (!noteModal.hidden && e.key === "Escape") {
      noteModal.hidden = true;
    } else if (!letterModal.hidden && e.key === "Escape") {
      letterModal.hidden = true;
    }
  });

  // ========================================================================
  // Secret Heart Notes & "One More Thing..." Letter
  // ========================================================================
  document.querySelectorAll(".secret-heart-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      playSfx("heart");
      const id = parseInt(btn.dataset.noteId || "0", 10);
      foundNotes.add(id);
      btn.classList.add("is-found");
      secretCountEl.textContent = String(foundNotes.size);
      noteEyebrow.textContent = `Secret Note ${id + 1} of ${SECRET_NOTES.length}`;
      noteMessage.textContent = SECRET_NOTES[id % SECRET_NOTES.length];
      noteModal.hidden = false;
    });
  });

  secretProgressBtn.addEventListener("click", () => {
    playSfx("heart");
    const nextIdx = foundNotes.size < SECRET_NOTES.length ? foundNotes.size : 0;
    noteEyebrow.textContent = `${foundNotes.size} of ${SECRET_NOTES.length} Notes Discovered`;
    noteMessage.textContent = "Tap the small glowing hearts tucked across each chapter to unlock every hidden message for Haneen.";
    if (foundNotes.size === SECRET_NOTES.length) {
      noteMessage.textContent = "You found every single secret note—just like you always find your way to my heart.";
    }
    noteModal.hidden = false;
  });

  oneMoreBtn.addEventListener("click", () => {
    playSfx("enter");
    letterModal.hidden = false;
  });

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      const target = document.getElementById(el.dataset.closeModal);
      if (target) target.hidden = true;
    });
  });

  // ========================================================================
  // 3D Tilt, Scroll Reveals, Particles, Petals, Hearts & Cursor Sparkles
  // ========================================================================
  function attachTiltEffects() {
    if (!hasFinePointer) return;
    document.querySelectorAll(".tilt-card").forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = "1";
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  function observeReveals() {
    const els = document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right, .reveal-scale");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    els.forEach((el) => io.observe(el));
  }

  // Golden Particles Canvas
  const canvas = document.getElementById("particles-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function initParticles() {
    resizeCanvas();
    const count = isMobile ? 28 : 55;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.6,
      vy: -(Math.random() * 0.25 + 0.08),
      vx: (Math.random() - 0.5) * 0.15,
      a: Math.random() * 0.65 + 0.2
    }));
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) p.y = canvas.height + 10;
      if (p.x < -10) p.x = canvas.width + 10;
      if (p.x > canvas.width + 10) p.x = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 220, 150, ${p.a})`;
      ctx.fill();
    });
    requestAnimationFrame(animateParticles);
  }

  window.addEventListener("resize", resizeCanvas);
  initParticles();
  animateParticles();

  // Falling Rose Petals & Floating Background Hearts
  const petalsLayer = document.getElementById("petals-layer");
  const heartsLayer = document.getElementById("floating-hearts-layer");

  setInterval(() => {
    if (petalsLayer.childElementCount > (isMobile ? 8 : 16)) return;
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}vw`;
    petal.style.setProperty("--drift", `${(Math.random() - 0.5) * 160}px`);
    petal.style.animationDuration = `${8 + Math.random() * 6}s`;
    petal.style.transform = `scale(${0.7 + Math.random() * 0.6})`;
    petalsLayer.appendChild(petal);
    petal.addEventListener("animationend", () => petal.remove());
  }, isMobile ? 1400 : 850);

  setInterval(() => {
    if (heartsLayer.childElementCount > (isMobile ? 6 : 12)) return;
    const h = document.createElement("span");
    h.className = "bg-heart";
    h.innerHTML = "&#10084;";
    h.style.left = `${Math.random() * 100}vw`;
    h.style.fontSize = `${10 + Math.random() * 12}px`;
    h.style.animationDuration = `${10 + Math.random() * 6}s`;
    heartsLayer.appendChild(h);
    h.addEventListener("animationend", () => h.remove());
  }, isMobile ? 2000 : 1200);

  // Desktop Cursor Sparkles
  if (hasFinePointer) {
    const sparkleLayer = document.getElementById("sparkle-layer");
    let lastSparkle = 0;
    window.addEventListener("mousemove", (e) => {
      const now = performance.now();
      if (now - lastSparkle < 42) return;
      lastSparkle = now;
      const s = document.createElement("span");
      s.className = "cursor-sparkle";
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      sparkleLayer.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    });
  }

  // Initialize
  renderGallery();
  startAutoplay();
  probeExtraPhotos(9);
});
