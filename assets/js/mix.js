import { fallbackSongs, fetchPublicSongs } from "../../music/data.js"

// Elementos usados pelo leitor do mix.
const audio = document.querySelector("#mix-audio")
const title = document.querySelector("#mix-title")
const artist = document.querySelector("#mix-artist")
const cover = document.querySelector("#mix-cover")
const list = document.querySelector("#mix-list")
const previousButton = document.querySelector("#mix-previous")
const nextButton = document.querySelector("#mix-next")
const randomButton = document.querySelector("#mix-random")
const volumeDownButton = document.querySelector("#mix-volume-down")
const volumeUpButton = document.querySelector("#mix-volume-up")
const volumeSlider = document.querySelector("#mix-volume")

let currentIndex = 0
let songs = []

// Ajusta os caminhos locais para funcionar a partir da pagina html/mix.html.
const getLocalSongs = () => fallbackSongs.map((song) => ({
    ...song,
    path: `../music/${song.path}`,
    cover: `../music/${song.cover.replace("./", "")}`,
    source: "Local"
}))

// Atualiza o texto, a capa e o audio da musica atual.
const setCurrentSong = (index, play = true) => {
    if (!songs.length) return

    currentIndex = (index + songs.length) % songs.length
    const song = songs[currentIndex]

    title.textContent = song.name
    artist.textContent = `${song.artist} - ${song.source}`
    cover.src = song.cover
    audio.src = song.path
    list.querySelectorAll(".mix-song").forEach((button, buttonIndex) => {
        button.classList.toggle("active", buttonIndex === currentIndex)
    })

    if (play) audio.play().catch(() => {})
}

// tras todas as musicas da API e do repertorio local.
const renderMix = () => {
    list.innerHTML = songs.map((song, index) => `
        <button type="button" class="mix-song" data-index="${index}">
            <img src="${song.cover}" alt="">
            <span>
                ${song.name}
                <small>${song.artist} - ${song.source}</small>
            </span>
        </button>
    `).join("")

    list.querySelectorAll(".mix-song").forEach((button) => {
        button.addEventListener("click", () => {
            setCurrentSong(Number(button.dataset.index))
        })
    })
}

// Combina o conteudo publico da iTunes com as musicas locais.
const loadMix = async () => {
    const localSongs = getLocalSongs()
    let publicSongs = []

    try {
        const apiSongs = await fetchPublicSongs("lofi")
        publicSongs = apiSongs.map((song) => ({ ...song, source: "API publica" }))
    } catch (error) {
        console.error(error)
    }

    songs = [...publicSongs, ...localSongs]
    renderMix()

    const localParameter = new URLSearchParams(window.location.search).get("local")
    const requestedLocal = localParameter === null ? Number.NaN : Number(localParameter)
    const hasValidLocalSelection = localParameter !== null &&
        Number.isInteger(requestedLocal) &&
        requestedLocal >= 0 &&
        requestedLocal < localSongs.length

    setCurrentSong(
        hasValidLocalSelection ? publicSongs.length + requestedLocal : 0,
        hasValidLocalSelection
    )
}

// Controles anterior, proxima e aleatoria.
previousButton.addEventListener("click", () => setCurrentSong(currentIndex - 1))
nextButton.addEventListener("click", () => setCurrentSong(currentIndex + 1))
randomButton.addEventListener("click", () => {
    if (songs.length > 1) {
        let randomIndex = currentIndex
        while (randomIndex === currentIndex) {
            randomIndex = Math.floor(Math.random() * songs.length)
        }
        setCurrentSong(randomIndex)
    }
})

audio.addEventListener("ended", () => setCurrentSong(currentIndex + 1))

// Mantem o volume do audio sincronizado com os botoes e a barra.
const setVolume = (volume) => {
    audio.volume = Math.min(1, Math.max(0, volume))
    volumeSlider.value = audio.volume
}

volumeSlider.addEventListener("input", () => setVolume(Number(volumeSlider.value)))
volumeDownButton.addEventListener("click", () => setVolume(audio.volume - 0.1))
volumeUpButton.addEventListener("click", () => setVolume(audio.volume + 0.1))

loadMix()
