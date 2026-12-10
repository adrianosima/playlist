import { fallbackSongs, fetchPublicSongs } from "../../music/data.js"

// Elemento que recebera a lista dinamica de novas musicas.
const apiPlaylistList = document.querySelector("#api-playlist-list")

// Monta os links para tocar cada musica publica no leitor.
const renderPublicPlaylist = (songs) => {
    apiPlaylistList.innerHTML = songs.map((song, index) => `
        <li>
            <a href="../music/audio.html?song=${index}">
                ${song.name} - ${song.artist}
            </a>
        </li>
    `).join("")
}

// Exibe as musicas locais como alternativa se a API nao responder.
const renderLocalFallback = () => {
    apiPlaylistList.innerHTML = fallbackSongs.map((song, index) => `
        <li>
            <a href="../music/audio.html?local=${index}">
                ${song.name} - ${song.artist}
            </a>
        </li>
    `).join("")
}

// Busca novas musicas publicas e atualiza a playlist.
const loadPublicPlaylist = async () => {
    try {
        const songs = await fetchPublicSongs("lofi")
        if (songs.length) {
            renderPublicPlaylist(songs)
        } else {
            renderLocalFallback()
        }
    } catch (error) {
        console.error(error)
        renderLocalFallback()
    }
}

loadPublicPlaylist()
