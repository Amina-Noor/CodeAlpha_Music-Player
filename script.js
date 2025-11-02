document.addEventListener('DOMContentLoaded', function () {
  const audio = document.getElementById('audio');
  const playBtn = document.getElementById('play');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const title = document.getElementById('title');
  const artist = document.getElementById('artist');
  const cover = document.getElementById('cover');
  const progress = document.getElementById('progress');
  const currentTimeEl = document.getElementById('current-time');
  const durationEl = document.getElementById('duration');
  const volume = document.getElementById('volume');
  const playlist = document.getElementById('playlist').children;

  let currentSong = 0;

  const songs = Array.from(playlist).map(item => ({
    src: item.getAttribute('data-src'),
    title: item.getAttribute('data-title'),
    artist: item.getAttribute('data-artist')
  }));

  /** === Load Selected Song === */
  function loadSong(song) {
    title.textContent = song.title;
    artist.textContent = song.artist;
    audio.src = song.src;
    cover.src = `covers/${song.title.toLowerCase().replace(/\s+/g, '-')}.jpg`;

    Array.from(playlist).forEach(item => item.classList.remove('active'));
    playlist[currentSong].classList.add('active');
  }

  /** === Play / Pause === */
  function togglePlay() {
    if (audio.paused) {
      audio.play();
      playBtn.textContent = '⏸️';
    } else {
      audio.pause();
      playBtn.textContent = '▶️';
    }
  }

  /** === Next / Previous Song === */
  function prevSong() {
    currentSong = (currentSong - 1 + songs.length) % songs.length;
    loadSong(songs[currentSong]);
    audio.play();
  }

  function nextSong() {
    currentSong = (currentSong + 1) % songs.length;
    loadSong(songs[currentSong]);
    audio.play();
  }

  /** === Progress Bar === */
  audio.addEventListener('timeupdate', function (e) {
    const { duration, currentTime } = e.target;
    if (duration) {
      const progressPercent = (currentTime / duration) * 100;
      progress.value = progressPercent;
      currentTimeEl.textContent = formatTime(currentTime);
      durationEl.textContent = formatTime(duration);
    }
  });

  function formatTime(seconds) {
    seconds = Math.floor(seconds);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  progress.addEventListener('input', function () {
    const duration = audio.duration;
    audio.currentTime = (progress.value / 100) * duration;
  });

  /** === Volume === */
  volume.addEventListener('input', function () {
    audio.volume = volume.value;
  });

  /** === Auto-Play Next === */
  audio.addEventListener('ended', nextSong);

  /** === Playlist Click === */
  Array.from(playlist).forEach((item, index) => {
    item.addEventListener('click', function () {
      currentSong = index;
      loadSong(songs[currentSong]);
      audio.play();
    });
  });

  /** === Keyboard Shortcuts === */
  document.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'k') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === 'ArrowLeft') {
      prevSong();
    } else if (e.key === 'ArrowRight') {
      nextSong();
    } else if (e.key === 'm') {
      audio.muted = !audio.muted;
    }
  });

  playBtn.addEventListener('click', togglePlay);
  prevBtn.addEventListener('click', prevSong);
  nextBtn.addEventListener('click', nextSong);

  /** === Auto Theme Based on Background Brightness === */
  function getAverageBrightness(imgUrl, callback) {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imgUrl.replace(/url\(["']?(.+?)["']?\)/, '$1');

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let r = 0, g = 0, b = 0;

      for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
      }

      const pixelCount = data.length / 4;
      r /= pixelCount;
      g /= pixelCount;
      b /= pixelCount;

      const brightness = (r * 299 + g * 587 + b * 114) / 1000;
      callback(brightness);
    };
  }

  const bgStyle = getComputedStyle(document.body).backgroundImage;
  getAverageBrightness(bgStyle, (brightness) => {
    if (brightness > 130) {
      document.documentElement.style.setProperty("--text-color", "#111");
      document.documentElement.style.setProperty("--control-bg", "rgba(0,0,0,0.25)");
      document.documentElement.style.setProperty("--hover-bg", "rgba(0,0,0,0.4)");
    } else {
      document.documentElement.style.setProperty("--text-color", "#fff");
      document.documentElement.style.setProperty("--control-bg", "rgba(255,255,255,0.25)");
      document.documentElement.style.setProperty("--hover-bg", "rgba(255,255,255,0.4)");
    }
  });

  /** === Load First Song on Start === */
  loadSong(songs[currentSong]);
});
