const tracks = [
  { id: 1, title:"Midnight Bloom", artist:"Ava Nova", album:"Blue Hours", genre:"Soul", mood:"Soul", duration:"3:42", seconds:222, color:"linear-gradient(135deg,#be8d72,#4e6a65)" },
  { id: 2, title:"Coastal Lines", artist:"Mila", album:"Drift", genre:"Chill", mood:"Chill", duration:"4:08", seconds:248, color:"linear-gradient(135deg,#5c9e91,#1e4450)" },
  { id: 3, title:"Soft Geometry", artist:"Low Tide", album:"Afterlight", genre:"Electronic", mood:"Electronic", duration:"3:26", seconds:206, color:"linear-gradient(135deg,#8d71a8,#e0b4a4)" },
  { id: 4, title:"Deep Current", artist:"North Atlas", album:"Tidal", genre:"Focus", mood:"Focus", duration:"5:11", seconds:311, color:"linear-gradient(135deg,#2e6272,#a5b6a1)" },
  { id: 5, title:"Amber Sky", artist:"Maya Sol", album:"Sunroom", genre:"Soul", mood:"Soul", duration:"3:58", seconds:238, color:"linear-gradient(135deg,#cb8058,#6b3d53)" },
  { id: 6, title:"Glasswork", artist:"Sunday Static", album:"Patterns", genre:"Electronic", mood:"Electronic", duration:"4:32", seconds:272, color:"linear-gradient(135deg,#6977bd,#c4a5bd)" },
  { id: 7, title:"Slow Sunday", artist:"June Park", album:"Windows", genre:"Chill", mood:"Chill", duration:"3:17", seconds:197, color:"linear-gradient(135deg,#b3a18c,#718d79)" },
  { id: 8, title:"Neon Quiet", artist:"The Pale Hours", album:"Nocturne", genre:"Electronic", mood:"Focus", duration:"4:44", seconds:284, color:"linear-gradient(135deg,#6a668f,#2d3044)" }
];

const state = {
  current: null,
  isPlaying: false,
  progress: 0,
  filter: "All",
  query: "",
  liked: new Set([2]),
  queue: [tracks[1], tracks[3], tracks[6]],
  timer: null
};

const els = {
  trackGrid: document.querySelector("#trackGrid"),
  trackTable: document.querySelector("#trackTable"),
  search: document.querySelector("#searchInput"),
  nowTitle: document.querySelector("#nowTitle"),
  nowArtist: document.querySelector("#nowArtist"),
  nowArt: document.querySelector("#nowArt"),
  mainPlay: document.querySelector("#mainPlay"),
  progress: document.querySelector("#progress"),
  elapsed: document.querySelector("#elapsed"),
  duration: document.querySelector("#duration"),
  toast: document.querySelector("#toast"),
  queuePanel: document.querySelector("#queuePanel"),
  queueList: document.querySelector("#queueList")
};

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2,"0")}`;
}

function visibleTracks() {
  const q = state.query.toLowerCase();
  return tracks.filter(track =>
    (state.filter === "All" || track.mood === state.filter) &&
    (!q || `${track.title} ${track.artist} ${track.album}`.toLowerCase().includes(q))
  );
}

function cardTemplate(track) {
  const active = state.current?.id === track.id && state.isPlaying;
  return `
    <article class="track-card" data-id="${track.id}">
      <div class="cover" style="--cover:${track.color}">
        <button class="cover-play ${active ? "playing" : ""}" data-action="play" aria-label="${active ? "Pause" : "Play"} ${track.title}">
          <span class="play-icon"></span>
        </button>
      </div>
      <div class="card-meta"><strong>${track.title}</strong><span>${track.artist}</span></div>
    </article>`;
}

function rowTemplate(track, index) {
  return `
    <div class="table-row" data-id="${track.id}">
      <span class="row-number">${String(index + 1).padStart(2,"0")}</span>
      <div class="mini-cover" style="--cover:${track.color}"></div>
      <div class="row-title"><strong>${track.title}</strong><span>${track.artist}</span></div>
      <span class="row-genre">${track.album}</span>
      <span class="row-duration">${track.duration}</span>
      <button class="row-download" data-action="download" aria-label="Download ${track.title}">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>
      </button>
    </div>`;
}

function render() {
  const visible = visibleTracks();
  els.trackGrid.innerHTML = visible.length ? visible.slice(0,5).map(cardTemplate).join("") : `<p class="empty-state">No tracks found.</p>`;
  els.trackTable.innerHTML = visible.map(rowTemplate).join("");
  renderQueue();
}

function renderQueue() {
  els.queueList.innerHTML = state.queue.map((track,index) => `
    <div class="queue-row" data-id="${track.id}">
      <div class="mini-cover" style="--cover:${track.color}"></div>
      <div><strong>${track.title}</strong><span>${track.artist}</span></div>
      <button data-action="remove" data-index="${index}" aria-label="Remove ${track.title}">×</button>
    </div>`).join("");
}

function selectTrack(track, autoplay = true) {
  state.current = track;
  state.progress = 0;
  els.nowTitle.textContent = track.title;
  els.nowArtist.textContent = track.artist;
  els.nowArt.style.background = track.color;
  els.duration.textContent = track.duration;
  els.elapsed.textContent = "0:00";
  els.progress.value = 0;
  els.progress.style.background = "linear-gradient(to right,var(--lime) 0%,var(--lime) 0%,#34343a 0%)";
  document.querySelector("#heartButton").classList.toggle("active", state.liked.has(track.id));
  state.isPlaying = autoplay;
  els.mainPlay.classList.toggle("playing", state.isPlaying);
  els.mainPlay.setAttribute("aria-label", state.isPlaying ? "Pause" : "Play");
  render();
  startTimer();
}

function togglePlayback() {
  if (!state.current) {
    selectTrack(tracks[0], true);
    return;
  }
  state.isPlaying = !state.isPlaying;
  els.mainPlay.classList.toggle("playing", state.isPlaying);
  els.mainPlay.setAttribute("aria-label", state.isPlaying ? "Pause" : "Play");
  render();
  startTimer();
}

function startTimer() {
  clearInterval(state.timer);
  if (!state.isPlaying || !state.current) return;
  state.timer = setInterval(() => {
    state.progress += 1;
    if (state.progress >= state.current.seconds) {
      nextTrack();
      return;
    }
    const percent = (state.progress / state.current.seconds) * 100;
    els.progress.value = percent;
    els.progress.style.background = `linear-gradient(to right,var(--lime) 0%,var(--lime) ${percent}%,#34343a ${percent}%)`;
    els.elapsed.textContent = formatTime(state.progress);
  }, 1000);
}

function nextTrack() {
  const index = tracks.findIndex(track => track.id === state.current?.id);
  selectTrack(tracks[(index + 1) % tracks.length], true);
}

function previousTrack() {
  if (!state.current) return selectTrack(tracks[0], true);
  if (state.progress > 3) {
    state.progress = 0;
    els.elapsed.textContent = "0:00";
    els.progress.value = 0;
    return;
  }
  const index = tracks.findIndex(track => track.id === state.current.id);
  selectTrack(tracks[(index - 1 + tracks.length) % tracks.length], state.isPlaying);
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => els.toast.classList.remove("show"), 2200);
}

els.trackGrid.addEventListener("click", event => {
  const card = event.target.closest(".track-card");
  if (!card) return;
  const track = tracks.find(item => item.id === Number(card.dataset.id));
  if (state.current?.id === track.id) togglePlayback();
  else selectTrack(track, true);
});

els.trackTable.addEventListener("click", async event => {
  const row = event.target.closest(".table-row");
  if (!row) return;
  const track = tracks.find(item => item.id === Number(row.dataset.id));
  if (event.target.closest('[data-action="download"]')) {
    const result = await window.leno.downloadTrack(track);
    showToast(result.saved ? "Download manifest saved" : "Download cancelled");
  } else {
    selectTrack(track, true);
  }
});

document.querySelector("#moodFilters").addEventListener("click", event => {
  if (!event.target.matches(".filter")) return;
  document.querySelectorAll(".filter").forEach(button => button.classList.remove("active"));
  event.target.classList.add("active");
  state.filter = event.target.dataset.filter;
  render();
});

els.search.addEventListener("input", event => {
  state.query = event.target.value.trim();
  render();
});

document.querySelector("#heroPlay").addEventListener("click", () => {
  selectTrack(tracks[0], true);
});

document.querySelector("#mainPlay").addEventListener("click", togglePlayback);
document.querySelector("#nextButton").addEventListener("click", nextTrack);
document.querySelector("#prevButton").addEventListener("click", previousTrack);

els.progress.addEventListener("input", event => {
  if (!state.current) return;
  state.progress = Math.round((Number(event.target.value) / 100) * state.current.seconds);
  els.elapsed.textContent = formatTime(state.progress);
  const percent = Number(event.target.value);
  els.progress.style.background = `linear-gradient(to right,var(--lime) 0%,var(--lime) ${percent}%,#34343a ${percent}%)`;
});

document.querySelector("#heartButton").addEventListener("click", event => {
  if (!state.current) return showToast("Select a track first");
  if (state.liked.has(state.current.id)) state.liked.delete(state.current.id);
  else state.liked.add(state.current.id);
  event.currentTarget.classList.toggle("active", state.liked.has(state.current.id));
  showToast(state.liked.has(state.current.id) ? "Added to liked songs" : "Removed from liked songs");
});

document.querySelector("#shuffleButton").addEventListener("click", event => {
  event.currentTarget.classList.toggle("active");
  showToast(event.currentTarget.classList.contains("active") ? "Shuffle on" : "Shuffle off");
});
document.querySelector("#repeatButton").addEventListener("click", event => {
  event.currentTarget.classList.toggle("active");
  showToast(event.currentTarget.classList.contains("active") ? "Repeat on" : "Repeat off");
});

document.querySelector("#downloadButton").addEventListener("click", async () => {
  if (!state.current) return showToast("Select a track first");
  const result = await window.leno.downloadTrack(state.current);
  showToast(result.saved ? "Download manifest saved" : "Download cancelled");
});

document.querySelector("#queueButton").addEventListener("click", () => {
  els.queuePanel.classList.add("open");
  els.queuePanel.setAttribute("aria-hidden","false");
});
document.querySelector("#closeQueue").addEventListener("click", () => {
  els.queuePanel.classList.remove("open");
  els.queuePanel.setAttribute("aria-hidden","true");
});
els.queueList.addEventListener("click", event => {
  const button = event.target.closest('[data-action="remove"]');
  if (!button) return;
  state.queue.splice(Number(button.dataset.index),1);
  renderQueue();
});

document.querySelector("#addPlaylist").addEventListener("click", () => {
  const names = ["Night Drive","Morning Light","Deep Focus"];
  const name = names[Math.floor(Math.random()*names.length)];
  const link = document.createElement("button");
  link.className = "playlist-link";
  link.textContent = name;
  document.querySelector("#playlistList").append(link);
  showToast(`Playlist "${name}" added`);
});

document.querySelectorAll(".nav-item").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach(item => item.classList.remove("active"));
    button.classList.add("active");
    if (button.dataset.view === "library" || button.dataset.view === "liked") {
      state.filter = "All";
      state.query = "";
      els.search.value = "";
      render();
      showToast(button.textContent.trim());
    }
  });
});

document.querySelector("#volume").addEventListener("input", event => {
  const percent = event.target.value;
  event.target.style.background = `linear-gradient(to right,var(--lime) 0%,var(--lime) ${percent}%,#34343a ${percent}%)`;
});

render();
