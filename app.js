document.addEventListener("DOMContentLoaded", () => {
  const CORRECT_PIN = "041126";
  let enteredPin = "";
  let wrongAttempts = 0;
  let lastNoteIndex = -1;

  // === 1. INJECT MEDIA DARI media.js ===
  const bgMusic = document.getElementById("bgMusic");
  const songLabel = document.getElementById("songLabel");
  const firstDateVideo = document.getElementById("firstDateVideo");
  const firstGiftImg = document.getElementById("firstGiftImg");

  if (typeof MEDIA_CONFIG !== "undefined") {
    bgMusic.src = MEDIA_CONFIG.music;
    songLabel.textContent = MEDIA_CONFIG.songTitle || "Honeybee — Olivia Rodrigo";
    firstDateVideo.src = MEDIA_CONFIG.firstDateVideo;
    firstGiftImg.src = MEDIA_CONFIG.firstGiftPhoto;
  }

  // Fallback otomatis kalau file gift bukan .jpg (coba .jpeg / .png)
  firstGiftImg.addEventListener("error", () => {
    if (firstGiftImg.src.endsWith(".jpg")) {
      firstGiftImg.src = firstGiftImg.src.replace(".jpg", ".jpeg");
    } else if (firstGiftImg.src.endsWith(".jpeg")) {
      firstGiftImg.src = firstGiftImg.src.replace(".jpeg", ".png");
    }
  });

  // === 2. BANGUN BACKGROUND PHOTO STRIP ===
  const stripGrid = document.getElementById("stripGrid");
  const photos = (typeof MEDIA_CONFIG !== "undefined" && MEDIA_CONFIG.photoStrips.length)
    ? MEDIA_CONFIG.photoStrips
    : [];

  for (let col = 0; col < 3; col++) {
    const colEl = document.createElement("div");
    colEl.className = `strip-col ${col % 2 === 0 ? "scroll-up" : "scroll-down"}`;

    const sequence = [...photos, ...photos];
    sequence.forEach((src, idx) => {
      const frame = document.createElement("div");
      frame.className = "film-frame";
      const img = document.createElement("img");
      img.src = src;
      img.alt = `Memory ${idx + 1}`;
      img.loading = "lazy";
      frame.appendChild(img);
      colEl.appendChild(frame);
    });

    stripGrid.appendChild(colEl);
  }

  // === 3. PASSCODE LOGIC (041126 + CLUE SETELAH 2X SALAH) ===
  const dots = document.querySelectorAll("#pinDots span");
  const lockCard = document.getElementById("lockCard");
  const pinFeedback = document.getElementById("pinFeedback");
  const clueBox = document.getElementById("clueBox");
  const lockScreen = document.getElementById("lockScreen");
  const mainScreen = document.getElementById("mainScreen");

  function updateDots() {
    dots.forEach((dot, idx) => {
      dot.classList.toggle("filled", idx < enteredPin.length);
    });
  }

  let isUnlocking = false;

  function handleDigit(digit) {
    if (isUnlocking || enteredPin.length >= 6) return;
    enteredPin += digit;
    pinFeedback.textContent = "";
    updateDots();

    if (enteredPin.length === 6) {
      setTimeout(verifyPin, 160);
    }
  }

  function verifyPin() {
    if (enteredPin === CORRECT_PIN) {
      isUnlocking = true;
      unlockApp();
    } else {
      wrongAttempts++;
      lockCard.classList.remove("shake");
      void lockCard.offsetWidth;
      lockCard.classList.add("shake");

      pinFeedback.textContent = "Passcode salah, coba lagi ya";
      if (wrongAttempts >= 2) {
        clueBox.classList.remove("hidden");
      }

      enteredPin = "";
      updateDots();
    }
  }

  document.querySelectorAll(".key-btn[data-num]").forEach((btn) => {
    btn.addEventListener("click", () => handleDigit(btn.dataset.num));
  });

  document.getElementById("delBtn").addEventListener("click", () => {
    if (isUnlocking) return;
    enteredPin = enteredPin.slice(0, -1);
    updateDots();
  });

  document.getElementById("clearBtn").addEventListener("click", () => {
    if (isUnlocking) return;
    enteredPin = "";
    pinFeedback.textContent = "";
    updateDots();
  });

  document.addEventListener("keydown", (e) => {
    if (isUnlocking || lockScreen.classList.contains("hidden")) return;
    if (/^[0-9]$/.test(e.key)) handleDigit(e.key);
    if (e.key === "Backspace") {
      enteredPin = enteredPin.slice(0, -1);
      updateDots();
    }
  });

  // === 4. SCROLL REVEAL ANIMATION ===
  const revealElements = document.querySelectorAll(".reveal-on-scroll");
  const songItems = document.querySelectorAll(".song-item");

  const scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
        }
      });
    },
    { threshold: 0.14 }
  );

  // Animasi tiap lagu setiap masuk/keluar viewport saat playlist di-scroll
  const songScrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("song-visible", entry.isIntersecting);
      });
    },
    { threshold: 0.12 }
  );

  function initScrollReveal() {
    revealElements.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 0.08, 0.24)}s`;
      scrollObserver.observe(el);
    });

    songItems.forEach((item, idx) => {
      item.style.transitionDelay = `${(idx % 3) * 0.045}s`;
      songScrollObserver.observe(item);
    });

    if (typeof startWaConversation === "function" && convoCard) {
      const convoObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !waHasStarted) {
              waHasStarted = true;
              startWaConversation();
            }
          });
        },
        { threshold: 0.25 }
      );
      convoObserver.observe(convoCard);
    }
  }

  // === 5. UNLOCK CINEMATIC DOOR + TEXT INTRO + AUTO-PLAY MUSIC ===
  const eqBars = document.getElementById("eqBars");
  const musicToggle = document.getElementById("musicToggle");
  const introPortal = document.getElementById("introPortal");
  const introLine1 = document.getElementById("introLine1");
  const introLine2 = document.getElementById("introLine2");

  function unlockApp() {
    // Mulai musik latar pas pintu mulai kebuka
    bgMusic.play()
      .then(() => eqBars.classList.add("playing"))
      .catch(() => eqBars.classList.remove("playing"));

    // 1. Pudarkan lock card & tampilkan gerbang pintu tertutup sebentar
    lockScreen.classList.add("unlocking");
    introPortal.classList.remove("hidden");

    // 2. Pintu kebuka pelan + ngebelesat masuk ke background gelap
    setTimeout(() => {
      introPortal.classList.add("doors-open");
    }, 320);

    // 3. Teks 1: "Hi there, Muhammad Ahsan Rizqi..."
    setTimeout(() => {
      lockScreen.classList.add("hidden");
      introLine1.classList.add("is-visible");
    }, 2650);

    setTimeout(() => {
      introLine1.classList.remove("is-visible");
      introLine1.classList.add("is-exiting");
    }, 4850);

    // 4. Teks 2: "This stuff is for you.."
    setTimeout(() => {
      introLine2.classList.add("is-visible");
    }, 5450);

    setTimeout(() => {
      introLine2.classList.remove("is-visible");
      introLine2.classList.add("is-exiting");
    }, 7350);

    // 5. Masuk ke halaman utama
    setTimeout(() => {
      mainScreen.classList.remove("hidden");
      mainScreen.classList.add("entering");
      window.scrollTo({ top: 0, behavior: "instant" });

      initScrollReveal();
      firstDateVideo.play().catch(() => {});
      introPortal.classList.add("portal-done");
    }, 7950);

    setTimeout(() => {
      introPortal.classList.add("hidden");
      mainScreen.classList.remove("entering");
    }, 8900);
  }

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      if (typeof pausePlaylistPreview === "function") {
        pausePlaylistPreview(false);
      }
      bgMusic.play().then(() => eqBars.classList.add("playing")).catch(() => {});
    } else {
      bgMusic.pause();
      eqBars.classList.remove("playing");
    }
  });

  const peekToggle = document.getElementById("peekToggle");
  peekToggle.addEventListener("click", () => {
    const isPeek = document.body.classList.toggle("peek-mode");
    peekToggle.textContent = isPeek ? "Kembali" : "Lihat Foto";
  });

  // === 6. LIVE COUNTER SEJAK 04 NOVEMBER 2026 JAM 23:00 WIB ===
  const startDate = new Date("2026-11-04T23:00:00+07:00").getTime();
  const daysVal = document.getElementById("daysVal");
  const hoursVal = document.getElementById("hoursVal");
  const minsVal = document.getElementById("minsVal");
  const secsVal = document.getElementById("secsVal");

  function updateCounter() {
    const diff = Math.max(0, Date.now() - startDate);
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysVal.textContent = days;
    hoursVal.textContent = String(hours).padStart(2, "0");
    minsVal.textContent = String(mins).padStart(2, "0");
    secsVal.textContent = String(secs).padStart(2, "0");
  }

  updateCounter();
  setInterval(updateCounter, 1000);

  // === 6B. ROADMAP MENUJU MENSIVE KE-2 ===
  const roadmapProgress = document.getElementById("roadmapProgress");
  const roadmapCountdown = document.getElementById("roadmapCountdown");
  const roadmapSteps = document.querySelectorAll(".roadmap-step");
  const mensive2Date = new Date("2027-01-04T23:00:00+07:00").getTime();

  function updateRoadmap() {
    if (!roadmapProgress || !roadmapSteps.length) return;
    const now = Date.now();
    const totalSpan = mensive2Date - startDate;
    const pct = Math.max(0, Math.min(100, ((now - startDate) / totalSpan) * 100));
    roadmapProgress.style.width = `${pct.toFixed(1)}%`;

    let foundCurrent = false;
    roadmapSteps.forEach((step) => {
      const targetTime = new Date(step.dataset.date).getTime();
      step.classList.remove("reached", "current");
      if (now >= targetTime) {
        step.classList.add("reached");
      } else if (!foundCurrent) {
        step.classList.add("current");
        foundCurrent = true;
      }
    });

    if (roadmapCountdown) {
      const daysLeft = Math.ceil((mensive2Date - now) / (1000 * 60 * 60 * 24));
      roadmapCountdown.textContent = daysLeft > 0
        ? `${daysLeft} hari lagi menuju Mensive ke-2 ✨`
        : "Happy 2nd Mensiversary! 💙";
    }
  }

  updateRoadmap();
  setInterval(updateRoadmap, 60000);

  // === 7. OUR PLAYLIST (30s AUDIO PREVIEW + YOUTUBE MUSIC LINK) ===
  const previewAudio = document.getElementById("previewAudio");
  let activeSongItem = null;
  let resumeBgAfterPreview = false;

  function setItemPlayingState(item, playing) {
    if (!item) return;
    item.classList.toggle("is-playing", playing);
    const btn = item.querySelector(".preview-btn");
    if (btn) btn.textContent = playing ? "❚❚" : "▶";
  }

  function pausePlaylistPreview(shouldResumeBg = true) {
    if (!previewAudio.paused) {
      previewAudio.pause();
    }
    if (activeSongItem) {
      setItemPlayingState(activeSongItem, false);
    }
    if (shouldResumeBg && resumeBgAfterPreview) {
      resumeBgAfterPreview = false;
      bgMusic.play().then(() => eqBars.classList.add("playing")).catch(() => {});
    }
  }

  function resetAllSongUI() {
    songItems.forEach((el) => {
      el.classList.remove("active", "is-playing");
      const btn = el.querySelector(".preview-btn");
      if (btn) btn.textContent = "▶";
      const bar = el.querySelector(".song-progress");
      if (bar) bar.style.width = "0%";
    });
  }

  songItems.forEach((item) => {
    const ytLink = item.querySelector(".song-yt-link");
    if (ytLink) {
      ytLink.addEventListener("click", (e) => e.stopPropagation());
    }

    item.addEventListener("click", () => {
      const previewUrl = item.dataset.preview;
      if (!previewUrl) return;

      // Toggle pause jika klik lagu yang sedang diputar
      if (activeSongItem === item && !previewAudio.paused) {
        pausePlaylistPreview(true);
        return;
      }

      // Pause lagu latar supaya tidak tabrakan dengan preview
      if (!bgMusic.paused) {
        resumeBgAfterPreview = true;
        bgMusic.pause();
        eqBars.classList.remove("playing");
      }

      // Ganti lagu jika beda dari yang sedang dimuat
      if (activeSongItem !== item) {
        resetAllSongUI();
        activeSongItem = item;
        item.classList.add("active");
        previewAudio.src = previewUrl;
      }

      previewAudio.play()
        .then(() => setItemPlayingState(item, true))
        .catch(() => setItemPlayingState(item, false));
    });
  });

  previewAudio.addEventListener("timeupdate", () => {
    if (!activeSongItem || !previewAudio.duration) return;
    const bar = activeSongItem.querySelector(".song-progress");
    if (bar) {
      const pct = Math.min(100, (previewAudio.currentTime / previewAudio.duration) * 100);
      bar.style.width = `${pct}%`;
    }
  });

  previewAudio.addEventListener("ended", () => {
    if (activeSongItem) {
      const bar = activeSongItem.querySelector(".song-progress");
      if (bar) bar.style.width = "0%";
    }
    pausePlaylistPreview(true);
  });

  // === 7. JAR OF ENCOURAGEMENT ===
  const jarBtn = document.getElementById("jarBtn");
  const noteReveal = document.getElementById("noteReveal");
  const noteCounter = document.getElementById("noteCounter");
  const noteContent = document.getElementById("noteContent");
  const notes = (typeof MEDIA_CONFIG !== "undefined" && MEDIA_CONFIG.jarNotes.length)
    ? MEDIA_CONFIG.jarNotes
    : ["Semangat terus ya sayang, aku selalu ada buat kamu!"];

  jarBtn.addEventListener("click", () => {
    jarBtn.classList.remove("wobble");
    void jarBtn.offsetWidth;
    jarBtn.classList.add("wobble");

    let nextIdx;
    do {
      nextIdx = Math.floor(Math.random() * notes.length);
    } while (nextIdx === lastNoteIndex && notes.length > 1);

    lastNoteIndex = nextIdx;
    noteCounter.textContent = `Note #${nextIdx + 1} dari ${notes.length}`;
    noteContent.textContent = `"${notes[nextIdx]}"`;
    noteReveal.classList.remove("hidden");
  });

  // === 8. FINALE: PETASAN -> BUNGA PENUH LAYAR -> GALERI FOTO BERSUSUN ===
  const finaleBtn = document.getElementById("finaleBtn");
  const finaleLayer = document.getElementById("finaleLayer");
  const finaleCanvas = document.getElementById("finaleCanvas");
  const finaleGallery = document.getElementById("finaleGallery");
  const framedGrid = document.getElementById("framedGrid");
  const finaleBackBtn = document.getElementById("finaleBackBtn");
  const finaleNextBtn = document.getElementById("finaleNextBtn");
  const outroOverlay = document.getElementById("outroOverlay");
  const outroFlowerCanvas = document.getElementById("outroFlowerCanvas");
  const outroTextWrap = document.getElementById("outroTextWrap");
  const outroTyped = document.getElementById("outroTyped");

  const FRAME_CAPTIONS = [
    { label: "01", title: "Always My Favorite" },
    { label: "02", title: "Sweetest Smile" },
    { label: "03", title: "Us Together" },
    { label: "04", title: "Peaceful Place" },
    { label: "05", title: "Little Moments" },
    { label: "06", title: "Forever Yours" }
  ];
  const FRAME_TILTS = ["-2.4deg", "2.1deg", "-1.6deg", "2.4deg", "-2deg", "1.7deg"];

  function buildFramedGallery() {
    if (!framedGrid || framedGrid.children.length > 0) return;
    const galleryPhotos = photos.length ? photos : [];

    galleryPhotos.forEach((src, idx) => {
      const cap = FRAME_CAPTIONS[idx] || { label: `0${idx + 1}`, title: "Us ♡" };
      const card = document.createElement("figure");
      card.className = "aesthetic-frame";
      card.style.setProperty("--tilt", FRAME_TILTS[idx % FRAME_TILTS.length]);
      card.style.setProperty("--tape-tilt", idx % 2 === 0 ? "-3deg" : "3deg");
      card.style.transitionDelay = `${idx * 0.12}s`;

      const tape = document.createElement("div");
      tape.className = "frame-tape";

      const inner = document.createElement("div");
      inner.className = "frame-inner";

      const img = document.createElement("img");
      img.src = src;
      img.alt = cap.title;
      img.addEventListener("error", () => {
        if (img.src.endsWith(".jpg")) {
          img.src = img.src.replace(".jpg", ".JPG");
        }
      }, { once: true });

      const caption = document.createElement("figcaption");
      caption.className = "frame-caption";
      caption.innerHTML = `${cap.title} <span>#${cap.label}</span>`;

      inner.appendChild(img);
      card.appendChild(tape);
      card.appendChild(inner);
      card.appendChild(caption);
      framedGrid.appendChild(card);
    });
  }

  let finaleAnimId = null;
  let finaleTimeouts = [];

  function clearFinaleTimers() {
    finaleTimeouts.forEach((id) => clearTimeout(id));
    finaleTimeouts = [];
    if (finaleAnimId) {
      cancelAnimationFrame(finaleAnimId);
      finaleAnimId = null;
    }
  }

  function startFinaleShow() {
    clearFinaleTimers();
    buildFramedGallery();

    document.body.classList.add("finale-mode");
    finaleLayer.classList.remove("hidden");
    finaleLayer.scrollTop = 0;
    finaleGallery.classList.add("hidden");
    finaleGallery.classList.remove("is-visible");
    document.querySelectorAll(".aesthetic-frame").forEach((f) => f.classList.remove("frame-in"));

    const ctx = finaleCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = window.innerWidth;
    let H = window.innerHeight;
    finaleCanvas.width = W * dpr;
    finaleCanvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rocket = {
      x: W / 2,
      y: H + 12,
      targetY: H * 0.42,
      vy: -Math.max(10, H * 0.015),
      exploded: false
    };

    const sparks = [];
    const trail = [];
    const rings = [];
    const flowers = [];
    let flowerFadeOut = false;

    const SPARK_COLORS = ["#fef08a", "#93c5fd", "#fbcfe8", "#ffffff", "#ddd6fe", "#60a5fa"];
    const FLOWER_PALETTES = [
      { petal: "#fbcfe8", center: "#fef08a" }, // blush pink
      { petal: "#bfdbfe", center: "#fde68a" }, // baby blue
      { petal: "#f8fafc", center: "#fcd34d" }, // ivory white
      { petal: "#ddd6fe", center: "#fef08a" }, // lavender
      { petal: "#fecdd3", center: "#fde047" }, // rose pastel
      { petal: "#bae6fd", center: "#ffffff" }  // sky pastel
    ];

    function spawnBurst(cx, cy, count) {
      rings.push({ x: cx, y: cy, r: 8, maxR: Math.min(W, H) * 0.36, alpha: 0.9 });
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 2.5 + Math.random() * 8.5;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.8 + Math.random() * 2.8,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)]
        });
      }
    }

    // Pre-render sprite bunga ke offscreen canvas biar ratusan bunga tetep 60fps mulus
    const flowerSprites = FLOWER_PALETTES.map((pal) => {
      const sprite = document.createElement("canvas");
      const sSize = 160;
      const half = sSize / 2;
      sprite.width = sSize;
      sprite.height = sSize;
      const sctx = sprite.getContext("2d");

      sctx.translate(half, half);
      const petals = 5;
      const r = 64;
      sctx.shadowColor = "rgba(4, 13, 36, 0.35)";
      sctx.shadowBlur = 10;
      sctx.fillStyle = pal.petal;
      for (let p = 0; p < petals; p++) {
        sctx.save();
        sctx.rotate((Math.PI * 2 * p) / petals);
        sctx.beginPath();
        sctx.ellipse(0, -r * 0.52, r * 0.38, r * 0.56, 0, 0, Math.PI * 2);
        sctx.fill();
        sctx.restore();
      }
      sctx.shadowBlur = 0;
      sctx.beginPath();
      sctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
      sctx.fillStyle = pal.center;
      sctx.fill();
      return sprite;
    });

    function spawnFlowersFill() {
      // 1. Ledakan bunga dari tengah
      for (let i = 0; i < 80; i++) {
        const sprite = flowerSprites[Math.floor(Math.random() * flowerSprites.length)];
        const angle = Math.random() * Math.PI * 2;
        const dist = Math.random() * 45;
        flowers.push({
          x: W / 2 + Math.cos(angle) * dist,
          y: H * 0.42 + Math.sin(angle) * dist,
          vx: Math.cos(angle) * (3 + Math.random() * 8),
          vy: Math.sin(angle) * (3 + Math.random() * 8),
          size: 0.1,
          targetSize: 34 + Math.random() * 34,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.04,
          alpha: 0,
          maxAlpha: 0.98,
          sprite,
          delay: Math.random() * 10
        });
      }

      // 2. Hamparan penuh 2 lapis biar nutup 100% seluruh layar tanpa celah
      const cell = Math.max(46, Math.min(68, Math.round(Math.min(W, H) / 11)));
      const cols = Math.ceil(W / cell) + 2;
      const rows = Math.ceil(H / cell) + 2;

      for (let layer = 0; layer < 2; layer++) {
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const sprite = flowerSprites[Math.floor(Math.random() * flowerSprites.length)];
            const offsetX = layer === 1 ? cell * 0.5 : 0;
            const offsetY = layer === 1 ? cell * 0.5 : 0;
            const x = (c - 0.5) * cell + offsetX + (Math.random() - 0.5) * cell * 0.75;
            const y = (r - 0.5) * cell + offsetY + (Math.random() - 0.5) * cell * 0.75;
            const distFromCenter = Math.hypot(x - W / 2, y - H * 0.45);
            const maxDist = Math.hypot(W / 2, H / 2) || 1;
            const waveDelay = layer * 10 + (distFromCenter / maxDist) * 28 + Math.random() * 10;

            flowers.push({
              x,
              y,
              vx: (Math.random() - 0.5) * 0.7,
              vy: 0.25 + Math.random() * 0.7,
              size: 0.1,
              targetSize: (layer === 0 ? 44 : 36) + Math.random() * 34,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 0.028,
              alpha: 0,
              maxAlpha: 0.96 + Math.random() * 0.04,
              sprite,
              delay: waveDelay
            });
          }
        }
      }
    }

    function drawFlower(f) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.globalAlpha = Math.max(0, f.alpha);
      const drawDim = f.size * 2;
      ctx.drawImage(f.sprite, -f.size, -f.size, drawDim, drawDim);
      ctx.restore();
    }

    let frame = 0;
    let lastTs = performance.now();
    function tick(nowTs) {
      const dt = Math.min(2.2, Math.max(0.4, (nowTs - lastTs) / 16.67));
      lastTs = nowTs;
      frame += dt;
      ctx.clearRect(0, 0, W, H);

      // 1. Rocket launch from bottom to center
      if (!rocket.exploded) {
        rocket.y += rocket.vy * dt;
        rocket.x += Math.sin(frame * 0.35) * 0.7 * dt;

        for (let t = 0; t < 3; t++) {
          trail.push({
            x: rocket.x + (Math.random() - 0.5) * 5,
            y: rocket.y + 6,
            vx: (Math.random() - 0.5) * 1.2,
            vy: 1.5 + Math.random() * 2.5,
            size: 2 + Math.random() * 2.2,
            alpha: 1,
            color: Math.random() > 0.4 ? "#fef08a" : "#93c5fd"
          });
        }

        // Rocket head glow
        ctx.save();
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#fef08a";
        ctx.shadowBlur = 22;
        ctx.fill();
        ctx.restore();

        if (rocket.y <= rocket.targetY) {
          rocket.exploded = true;
          spawnBurst(rocket.x, rocket.y, 130);
          finaleTimeouts.push(setTimeout(() => {
            spawnBurst(W * 0.32, H * 0.34, 55);
            spawnBurst(W * 0.68, H * 0.36, 55);
          }, 260));
          finaleTimeouts.push(setTimeout(() => {
            spawnFlowersFill();
          }, 420));
        }
      }

      // Rocket trail
      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= 0.035 * dt;
        if (p.alpha <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Shockwave rings
      for (let i = rings.length - 1; i >= 0; i--) {
        const rg = rings[i];
        rg.r += (rg.maxR - rg.r) * 0.12 * dt;
        rg.alpha -= 0.025 * dt;
        if (rg.alpha <= 0) {
          rings.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = rg.alpha;
        ctx.strokeStyle = "#bfdbfe";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Firework sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        const drag = Math.pow(0.985, dt);
        s.vx *= drag;
        s.vy = s.vy * drag + 0.08 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.alpha -= s.decay * dt;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Flowers animation
      for (let i = flowers.length - 1; i >= 0; i--) {
        const f = flowers[i];
        if (f.delay > 0) {
          f.delay -= dt;
          continue;
        }
        const fDrag = Math.pow(0.97, dt);
        f.vx *= fDrag;
        f.vy = f.vy * fDrag + (flowerFadeOut ? 0.06 : 0.015) * dt;
        f.x += (f.vx + Math.sin(frame * 0.03 + i) * 0.35) * dt;
        f.y += f.vy * dt;
        f.rot += f.vRot * dt;
        f.size += (f.targetSize - f.size) * Math.min(1, 0.11 * dt);

        if (flowerFadeOut) {
          f.alpha -= 0.022 * dt;
        } else if (f.alpha < f.maxAlpha) {
          f.alpha = Math.min(f.maxAlpha, f.alpha + 0.055 * dt);
        }

        if (f.alpha <= 0 && flowerFadeOut) {
          flowers.splice(i, 1);
          continue;
        }
        drawFlower(f);
      }

      const stillRunning = !rocket.exploded || trail.length || rings.length || sparks.length || flowers.length;
      if (stillRunning) {
        finaleAnimId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, W, H);
        finaleAnimId = null;
      }
    }

    finaleAnimId = requestAnimationFrame(tick);

    // Setelah bunga memenuhi seluruh layar, perlahan hilangkan bunga & tampilkan galeri bingkai foto
    finaleTimeouts.push(setTimeout(() => {
      flowerFadeOut = true;
      finaleGallery.classList.remove("hidden");
      requestAnimationFrame(() => {
        finaleGallery.classList.add("is-visible");
        document.querySelectorAll(".aesthetic-frame").forEach((el) => {
          el.classList.add("frame-in");
        });
      });
    }, 4300));
  }

  if (finaleBtn) {
    finaleBtn.addEventListener("click", startFinaleShow);
  }

  if (finaleBackBtn) {
    finaleBackBtn.addEventListener("click", () => {
      clearFinaleTimers();
      document.body.classList.remove("finale-mode");
      finaleGallery.classList.remove("is-visible");
      finaleGallery.classList.add("hidden");
      finaleLayer.classList.add("hidden");
      const ctx = finaleCanvas.getContext("2d");
      ctx.clearRect(0, 0, finaleCanvas.width, finaleCanvas.height);
    });
  }

  // === 9. NEXT BUTTON -> BLACK TYPING OUTRO -> KEMBALI KE HALAMAN AWAL SETELAH PIN ===
  const OUTRO_LINES = [
    { text: "Thank u sou much for being born in this world", hold: 1350 },
    { text: "Thank u soo much for choosing me", hold: 1350 },
    { text: "Thank u soo much for always there for me", hold: 1350 },
    { text: "once again..", hold: 1100 },
    { text: "Thankk u soo much for everything, Ahsan..", hold: 1700 },
    { text: "let's go back to our first page", hold: 1400 }
  ];

  let outroTimers = [];
  let outroAnimId = null;
  let outroTargetBloom = 0;

  function clearOutroTimers() {
    outroTimers.forEach((id) => clearTimeout(id));
    outroTimers = [];
    if (outroAnimId) {
      cancelAnimationFrame(outroAnimId);
      outroAnimId = null;
    }
  }

  function startOutroBouquet() {
    if (!outroFlowerCanvas) return;
    const ctx = outroFlowerCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    outroFlowerCanvas.width = W * dpr;
    outroFlowerCanvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const scale = Math.min(W, H) / 760;
    const baseX = W / 2;
    const baseY = H * 0.92;
    const knotY = H * 0.78;
    let outroCurrentBloom = 0;

    // Susunan buket bunga: tumbuh dari tangkai/kuncup di kalimat awal -> mekar penuh di kalimat terakhir
    const bouquetSpec = [
      { dx: 0, dy: -290, r: 58, bloomStart: 0.24, outer: "#fbcfe8", inner: "#fdf2f8", core: "#fef08a" },
      { dx: -95, dy: -265, r: 50, bloomStart: 0.30, outer: "#bfdbfe", inner: "#eff6ff", core: "#fde68a" },
      { dx: 95, dy: -265, r: 50, bloomStart: 0.33, outer: "#ddd6fe", inner: "#f5f3ff", core: "#fef08a" },
      { dx: -175, dy: -215, r: 44, bloomStart: 0.40, outer: "#fecdd3", inner: "#fff1f2", core: "#fde68a" },
      { dx: 175, dy: -215, r: 44, bloomStart: 0.43, outer: "#bae6fd", inner: "#f0f9ff", core: "#fef08a" },
      { dx: -52, dy: -205, r: 52, bloomStart: 0.35, outer: "#f8fafc", inner: "#ffffff", core: "#fcd34d" },
      { dx: 54, dy: -205, r: 52, bloomStart: 0.38, outer: "#fbcfe8", inner: "#fff1f2", core: "#fde68a" },
      { dx: -128, dy: -155, r: 46, bloomStart: 0.46, outer: "#bfdbfe", inner: "#eff6ff", core: "#fef08a" },
      { dx: 128, dy: -155, r: 46, bloomStart: 0.49, outer: "#fecdd3", inner: "#fff1f2", core: "#fde68a" },
      { dx: 0, dy: -145, r: 52, bloomStart: 0.44, outer: "#ddd6fe", inner: "#f5f3ff", core: "#fef08a" },
      { dx: -68, dy: -105, r: 42, bloomStart: 0.52, outer: "#bae6fd", inner: "#f0f9ff", core: "#fde68a" },
      { dx: 68, dy: -105, r: 42, bloomStart: 0.55, outer: "#fbcfe8", inner: "#fdf2f8", core: "#fef08a" }
    ];

    const leaves = [
      { angle: -0.95, len: 165 },
      { angle: -0.58, len: 215 },
      { angle: -0.22, len: 245 },
      { angle: 0.24, len: 245 },
      { angle: 0.6, len: 215 },
      { angle: 0.96, len: 165 }
    ];

    const motes = Array.from({ length: 24 }, () => ({
      x: baseX + (Math.random() - 0.5) * 360 * Math.max(0.7, scale),
      y: H * (0.45 + Math.random() * 0.45),
      vy: 0.22 + Math.random() * 0.45,
      r: 1.4 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.08 + Math.random() * 0.16
    }));

    const startTime = performance.now();

    function drawBloom(cx, cy, r, bloom, rot, outerCol, innerCol, coreCol) {
      if (bloom <= 0.01) return;
      const ease = 1 - Math.pow(1 - bloom, 2.4);
      const openScale = 0.2 + 0.8 * ease;
      const spread = 0.24 + 0.76 * ease;
      const alpha = (0.12 + 0.18 * ease) * Math.min(1, bloom * 2.2);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.scale(openScale, openScale);

      // Kelopak luar transparan mekar bertahap
      ctx.globalAlpha = alpha;
      ctx.fillStyle = outerCol;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 6);
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.56 * spread, r * (0.2 + 0.18 * ease), r * (0.34 + 0.26 * ease), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Kelopak dalam muncul dan terbuka makin lebar menjelang kalimat terakhir
      if (ease > 0.15) {
        const innerEase = Math.min(1, (ease - 0.15) / 0.85);
        ctx.globalAlpha = alpha * 0.88 * innerEase;
        ctx.fillStyle = innerCol;
        for (let i = 0; i < 6; i++) {
          ctx.save();
          ctx.rotate((Math.PI * 2 * i) / 6 + Math.PI / 6);
          ctx.beginPath();
          ctx.ellipse(0, -r * 0.38 * spread, r * 0.24 * innerEase, r * 0.42 * innerEase, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Inti bunga makin bersinar saat mekar penuh
      ctx.globalAlpha = alpha * (0.7 + 0.65 * ease);
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.1 + 0.1 * ease), 0, Math.PI * 2);
      ctx.fillStyle = coreCol;
      ctx.fill();
      ctx.restore();
    }

    function renderBouquet(nowTs) {
      const sec = (nowTs - startTime) / 1000;
      outroCurrentBloom += (outroTargetBloom - outroCurrentBloom) * 0.045;
      const bProg = outroCurrentBloom;

      ctx.clearRect(0, 0, W, H);

      const s = Math.max(0.68, Math.min(1.15, scale * 1.12));
      const sway = Math.sin(sec * 0.75) * 6;

      // 1. Daun & tangkai buket tumbuh perlahan di 2 kalimat pertama (bProg 0 -> 0.35)
      ctx.save();
      leaves.forEach((lf, idx) => {
        const leafProg = Math.max(0, Math.min(1, (bProg - idx * 0.025) / 0.28));
        const ease = 1 - Math.pow(1 - leafProg, 3);
        if (ease <= 0.01) return;
        const lx = baseX + Math.sin(lf.angle) * lf.len * s * ease + sway * 0.4;
        const ly = knotY - Math.cos(lf.angle) * lf.len * s * ease;

        ctx.save();
        ctx.globalAlpha = 0.15 * ease;
        ctx.strokeStyle = "#93c5fd";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(baseX, baseY + 18);
        ctx.quadraticCurveTo(baseX + Math.sin(lf.angle) * 20, knotY, lx, ly);
        ctx.stroke();

        ctx.translate(lx, ly);
        ctx.rotate(lf.angle);
        ctx.fillStyle = "#86efac";
        ctx.globalAlpha = 0.13 * ease;
        ctx.beginPath();
        ctx.ellipse(0, -14 * s, 10 * s, 26 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Tangkai tiap bunga tumbuh memanjang sebelum kuncupnya mekar
      bouquetSpec.forEach((b, idx) => {
        const stemProg = Math.max(0, Math.min(1, (bProg - idx * 0.012) / 0.34));
        const ease = 1 - Math.pow(1 - stemProg, 3);
        if (ease <= 0.01) return;
        const fx = baseX + b.dx * s * ease + sway * (0.5 + (idx % 3) * 0.15);
        const fy = baseY + (knotY + b.dy * s - baseY) * ease;

        ctx.save();
        ctx.globalAlpha = 0.16 * ease;
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(baseX, baseY + 24);
        ctx.quadraticCurveTo(baseX + b.dx * s * 0.25 * ease, knotY, fx, fy);
        ctx.stroke();
        ctx.restore();
      });

      // Pita ikatan buket halus
      const ribbonProg = Math.max(0, Math.min(1, (bProg - 0.12) / 0.22));
      if (ribbonProg > 0.01) {
        ctx.save();
        ctx.globalAlpha = 0.2 * ribbonProg;
        ctx.fillStyle = "#bfdbfe";
        ctx.beginPath();
        ctx.ellipse(baseX, knotY + 26 * s, 28 * s * ribbonProg, 8 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 2. Kuntum bunga mulai muncul bertahap lalu MEKAR PENUH saat kalimat terakhir
      bouquetSpec.forEach((b, idx) => {
        const stemProg = Math.max(0, Math.min(1, (bProg - idx * 0.012) / 0.34));
        const stemEase = 1 - Math.pow(1 - stemProg, 3);
        const fx = baseX + b.dx * s * stemEase + sway * (0.5 + (idx % 3) * 0.15);
        const fy = baseY + (knotY + b.dy * s - baseY) * stemEase + Math.cos(sec * 0.8 + idx) * 2.5;

        const flowerBloom = Math.max(0, Math.min(1, (bProg - b.bloomStart) / (0.94 - b.bloomStart)));
        const rot = Math.sin(sec * 0.45 + idx) * 0.12 + idx * 0.35 + (1 - flowerBloom) * 0.4;
        drawBloom(fx, fy, b.r * s, flowerBloom, rot, b.outer, b.inner, b.core);
      });

      // 3. Partikel cahaya lembut makin banyak saat bunga mekar penuh
      motes.forEach((m) => {
        m.y -= m.vy;
        m.x += Math.sin(sec * 1.1 + m.phase) * 0.35;
        if (m.y < H * 0.15) {
          m.y = H * 0.9;
          m.x = baseX + (Math.random() - 0.5) * 380 * s;
        }
        ctx.save();
        ctx.globalAlpha = m.alpha * Math.min(1, bProg * 1.6);
        ctx.fillStyle = "#dbeafe";
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.restore();

      outroAnimId = requestAnimationFrame(renderBouquet);
    }

    outroAnimId = requestAnimationFrame(renderBouquet);
  }

  function startOutroTyping() {
    if (!outroOverlay || !outroTyped || !outroTextWrap) return;
    clearOutroTimers();
    clearFinaleTimers();

    outroTargetBloom = 0.02;
    outroTyped.textContent = "";
    outroTextWrap.classList.remove("is-fading");
    outroOverlay.classList.remove("hidden");
    startOutroBouquet();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        outroOverlay.classList.add("is-open");
      });
    });

    // Target mekar per baris kalimat (0..5) -> mekar sempurna di kalimat terakhir!
    const LINE_BLOOM_BANDS = [
      [0.04, 0.18], // Thank u sou much for being born in this world
      [0.18, 0.34], // Thank u soo much for choosing me
      [0.34, 0.52], // Thank u soo much for always there for me
      [0.52, 0.66], // once again..
      [0.66, 0.96], // Thankk u soo much for everything, Ahsan.. (Mekar besar!)
      [0.96, 1.00]  // let's go back to our first page (Mekar penuh!)
    ];

    function typeLine(lineIdx) {
      if (lineIdx >= OUTRO_LINES.length) {
        // Kembali ke halaman awal setelah masukin PIN
        outroTargetBloom = 1;
        document.body.classList.remove("finale-mode");
        finaleGallery.classList.remove("is-visible");
        finaleGallery.classList.add("hidden");
        finaleLayer.classList.add("hidden");
        const ctx = finaleCanvas.getContext("2d");
        ctx.clearRect(0, 0, finaleCanvas.width, finaleCanvas.height);

        window.scrollTo({ top: 0, behavior: "instant" });
        mainScreen.classList.add("entering");
        outroOverlay.classList.remove("is-open");

        outroTimers.push(setTimeout(() => {
          clearOutroTimers();
          outroOverlay.classList.add("hidden");
          mainScreen.classList.remove("entering");
        }, 900));
        return;
      }

      const { text, hold } = OUTRO_LINES[lineIdx];
      const [bandStart, bandEnd] = LINE_BLOOM_BANDS[lineIdx] || [0.9, 1];
      outroTyped.textContent = "";
      outroTextWrap.classList.remove("is-fading");

      let charIdx = 0;
      function typeNextChar() {
        if (charIdx < text.length) {
          const ch = text[charIdx];
          outroTyped.textContent += ch;
          charIdx++;
          outroTargetBloom = bandStart + (bandEnd - bandStart) * (charIdx / text.length);
          const delay = (ch === "." || ch === ",") ? 115 : 46;
          outroTimers.push(setTimeout(typeNextChar, delay));
        } else {
          outroTargetBloom = bandEnd;
          outroTimers.push(setTimeout(() => {
            outroTextWrap.classList.add("is-fading");
            outroTimers.push(setTimeout(() => {
              typeLine(lineIdx + 1);
            }, 520));
          }, hold));
        }
      }

      typeNextChar();
    }

    // Mulai ketik setelah background hitam selesai fade-in
    outroTimers.push(setTimeout(() => {
      typeLine(0);
    }, 800));
  }

  if (finaleNextBtn) {
    finaleNextBtn.addEventListener("click", startOutroTyping);
  }

  // === 10. OUR FIRST CONVERSATION (WHATSAPP AUTO-BUBBLE ANIMATION) ===
  const convoCard = document.getElementById("convoCard");
  const waBody = document.getElementById("waBody");
  const waMessages = document.getElementById("waMessages");
  const waTyping = document.getElementById("waTyping");
  const waStatus = document.getElementById("waStatus");
  const waReplayBtn = document.getElementById("waReplayBtn");

  const WA_SCRIPT = [
    { side: "out", text: "san", time: "20.32", delay: 650 },
    { side: "out", text: "ini mau tonjok tonjokan online kah mereka?", time: "20.32", delay: 1100 },
    { side: "out", img: "img/chat/patrick.jpg", time: "20.32", delay: 1200 },
    { side: "in", text: "WKWKWKWKWKW", time: "20.32", typing: 950, delay: 1450 },
    { side: "in", text: "ga ngertiii lagii", time: "20.32", typing: 750, delay: 1150 },
    { side: "out", text: "gua puas juga nyemprot lala secara langsung jujur", time: "20.32", delay: 1450 },
    {
      side: "in",
      quoteAuthor: "Anda",
      quoteText: "gua puas juga nyemprot lala secara langsung jujur",
      text: "Aduhh iya lagi",
      time: "20.32",
      typing: 1050,
      delay: 1500
    }
  ];

  let waTimers = [];
  let waHasStarted = false;

  function clearWaTimers() {
    waTimers.forEach((id) => clearTimeout(id));
    waTimers = [];
  }

  function createWaRow(msg) {
    const row = document.createElement("div");
    row.className = `wa-row ${msg.side}${msg.img ? " img-row" : ""}`;

    if (msg.img) {
      const fwd = document.createElement("span");
      fwd.className = "wa-forward-icon";
      fwd.textContent = "↪";
      row.appendChild(fwd);
    }

    const bubble = document.createElement("div");
    bubble.className = `wa-bubble${msg.img ? " img-bubble" : ""}`;

    if (msg.quoteText) {
      const quote = document.createElement("div");
      quote.className = "wa-quote";
      const author = document.createElement("span");
      author.className = "wa-quote-author";
      author.textContent = msg.quoteAuthor || "Anda";
      const qText = document.createElement("span");
      qText.className = "wa-quote-text";
      qText.textContent = msg.quoteText;
      quote.appendChild(author);
      quote.appendChild(qText);
      bubble.appendChild(quote);
    }

    if (msg.img) {
      const img = document.createElement("img");
      img.src = msg.img;
      img.alt = "Patrick Star sticker";
      bubble.appendChild(img);
    } else if (msg.text) {
      const txt = document.createElement("span");
      txt.className = "wa-text-line";
      txt.textContent = msg.text;
      bubble.appendChild(txt);
    }

    const meta = document.createElement("span");
    meta.className = "wa-meta";
    meta.textContent = msg.time;
    if (msg.side === "out") {
      const ticks = document.createElement("span");
      ticks.className = "wa-ticks";
      ticks.textContent = "✓✓";
      meta.appendChild(ticks);
    }
    bubble.appendChild(meta);
    row.appendChild(bubble);
    return row;
  }

  function setTypingState(isTyping) {
    if (waTyping) waTyping.classList.toggle("hidden", !isTyping);
    if (waStatus) {
      waStatus.textContent = isTyping ? "mengetik..." : "online";
      waStatus.classList.toggle("is-typing", isTyping);
    }
    if (waBody) {
      waBody.scrollTop = waBody.scrollHeight;
    }
  }

  function startWaConversation() {
    if (!waMessages || !waBody) return;
    clearWaTimers();
    waMessages.innerHTML = "";
    setTypingState(false);
    waBody.scrollTop = 0;

    let elapsed = 250;
    WA_SCRIPT.forEach((msg) => {
      if (msg.typing) {
        waTimers.push(setTimeout(() => {
          setTypingState(true);
        }, elapsed));
        elapsed += msg.typing;
      } else {
        elapsed += msg.delay;
      }

      waTimers.push(setTimeout(() => {
        setTypingState(false);
        const row = createWaRow(msg);
        waMessages.appendChild(row);
        requestAnimationFrame(() => {
          row.classList.add("show");
          waBody.scrollTop = waBody.scrollHeight;
        });
      }, elapsed));

      if (msg.typing) {
        elapsed += Math.max(450, msg.delay - msg.typing);
      }
    });

    // Auto loop halus setelah semua bubble selesai muncul
    waTimers.push(setTimeout(() => {
      startWaConversation();
    }, elapsed + 4800));
  }

  if (waReplayBtn) {
    waReplayBtn.addEventListener("click", () => {
      waHasStarted = true;
      startWaConversation();
    });
  }
});