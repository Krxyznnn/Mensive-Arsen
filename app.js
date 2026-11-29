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

  function handleDigit(digit) {
    if (enteredPin.length >= 6) return;
    enteredPin += digit;
    pinFeedback.textContent = "";
    updateDots();

    if (enteredPin.length === 6) {
      setTimeout(verifyPin, 160);
    }
  }

  function verifyPin() {
    if (enteredPin === CORRECT_PIN) {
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
    enteredPin = enteredPin.slice(0, -1);
    updateDots();
  });

  document.getElementById("clearBtn").addEventListener("click", () => {
    enteredPin = "";
    pinFeedback.textContent = "";
    updateDots();
  });

  document.addEventListener("keydown", (e) => {
    if (lockScreen.classList.contains("hidden")) return;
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
  }

  // === 5. UNLOCK & AUTO-PLAY MUSIC + VIDEO ===
  const eqBars = document.getElementById("eqBars");
  const musicToggle = document.getElementById("musicToggle");

  function unlockApp() {
    lockScreen.classList.add("hidden");
    mainScreen.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "instant" });

    initScrollReveal();
    firstDateVideo.play().catch(() => {});

    bgMusic.play()
      .then(() => eqBars.classList.add("playing"))
      .catch(() => eqBars.classList.remove("playing"));
  }

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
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

  // === 7. OUR PLAYLIST ===
  const PLAYLIST_ID = 'PLc-HCRUH86qk';

  // Click song item → buka lagu di YouTube Music
  songItems.forEach((item) => {
    item.addEventListener('click', () => {
      const vid = item.dataset.vid;
      songItems.forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      window.open(`https://music.youtube.com/watch?v=${vid}&list=${PLAYLIST_ID}`, '_blank', 'noopener');
    });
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
});