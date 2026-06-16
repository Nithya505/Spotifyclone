console.log("Lets write JavaScript");

/* ---------------- GLOBALS ---------------- */

let currentSong = new Audio();
let songs = [];
let currFolder = "";
let lastVolume = 1; // for mute toggle

// control buttons (must exist in HTML)
const play = document.getElementById("play");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const mute = document.getElementById("mute");

/* ---------------- TIME FORMAT ---------------- */

function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

/* ---------------- LOAD SONGS ---------------- */

async function getSongs(folder) {
    currFolder = folder;

    const res = await fetch("songs/songs.json");
    const data = await res.json();

    const albumKey = folder.split("/")[1];
    const album = data.albums[albumKey];

    songs = album.songs;

    const songUL = document.querySelector(".songList ul");
    songUL.innerHTML = "";

    for (const song of songs) {
        songUL.innerHTML += `
        <li data-song="${song}">
            <img class="invert" width="34" src="music.svg">
            <div class="info">
                <div>${song}</div>
                <div>${album.title}</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="play.svg">
            </div>
        </li>`;
    }

    Array.from(songUL.getElementsByTagName("li")).forEach(li => {
        li.addEventListener("click", () => {
            playMusic(li.dataset.song);
        });
    });

    return songs;
}

/* ---------------- PLAY MUSIC ---------------- */

function playMusic(track, pause = false) {
    currentSong.src = `songs/${currFolder.split("/")[1]}/${track}`;
    currentSong.load();

    if (!pause) {
        currentSong.play();
        play.src = "pause.svg";
    }

    document.querySelector(".songinfo").innerText = track;
    document.querySelector(".songtime").innerText = "00:00 / 00:00";
}

/* ---------------- DISPLAY ALBUMS ---------------- */

async function displayAlbums() {
    const res = await fetch("songs/songs.json");
    const data = await res.json();

    const cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (let key in data.albums) {
        const album = data.albums[key];

        cardContainer.innerHTML += `
        <div data-folder="${key}" class="card">
            <div class="play">
                <svg width="16" height="16" viewBox="0 0 24 24">
                    <path d="M5 20V4L19 12L5 20Z" fill="#000"/>
                </svg>
            </div>
            <img src="songs/${key}/${album.cover}">
            <h2>${album.title}</h2>
            <p>${album.description}</p>
        </div>`;
    }

    Array.from(document.getElementsByClassName("card")).forEach(card => {
        card.addEventListener("click", async e => {
            const folder = e.currentTarget.dataset.folder;
            await getSongs(`songs/${folder}`);
            playMusic(songs[0], true); // avoid autoplay block
        });
    });
}

/* ---------------- MAIN ---------------- */

async function main() {
    await getSongs("songs/ncs");
    playMusic(songs[0], true);
    await displayAlbums();

    // play / pause
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "pause.svg";
        } else {
            currentSong.pause();
            play.src = "play.svg";
        }
    });

    // time update
    currentSong.addEventListener("timeupdate", () => {
        if (!currentSong.duration) return;

        document.querySelector(".songtime").innerText =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;

        document.querySelector(".circle").style.left =
            (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    // seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        const percent = (e.offsetX / e.target.clientWidth) * 100;
        currentSong.currentTime = (currentSong.duration * percent) / 100;
        document.querySelector(".circle").style.left = percent + "%";
    });

    // previous
    previous.addEventListener("click", () => {
        const index = songs.indexOf(currentSong.src.split("/").pop());
        if (index > 0) playMusic(songs[index - 1]);
    });

    // next
    next.addEventListener("click", () => {
        const index = songs.indexOf(currentSong.src.split("/").pop());
        if (index < songs.length - 1) playMusic(songs[index + 1]);
    });

    // volume slider
    document.querySelector(".range input").addEventListener("input", e => {
        const vol = e.target.value / 100;
        currentSong.volume = vol;
        currentSong.muted = vol === 0;
        mute.src = vol === 0 ? "mute.svg" : "volume.svg";
        lastVolume = vol > 0 ? vol : lastVolume;
    });

    // mute toggle
    mute.addEventListener("click", () => {
        if (!currentSong.muted) {
            lastVolume = currentSong.volume;
            currentSong.muted = true;
            currentSong.volume = 0;
            mute.src = "mute.svg";
        } else {
            currentSong.muted = false;
            currentSong.volume = lastVolume || 1;
            mute.src = "volume.svg";
        }
    });
}

main();