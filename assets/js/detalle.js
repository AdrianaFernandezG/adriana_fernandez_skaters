{
    const idBuscado = new URLSearchParams(window.location.search).get("id");
    const contenedorMain = document.getElementById("detalle-contenido");
    const heroFigure = document.querySelector(".detalle-hero");

    const ajustarRuta = ruta => ruta ? `../${ruta.replace(/^\.\//, "")}` : "";
    const normalizar = txt => (txt || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

    const renderVistaGlosario = (evento, subtitulo, contenidoInferiorHTML) => {
        if (heroFigure) heroFigure.style.display = "none";
        contenedorMain.classList.add("modo-expresion");
        const definicion = evento.parrafo1 || evento.descripcion || "";

        contenedorMain.innerHTML = `
            <section class="expresion-vista">
                <div class="expresion-superior-grid">
                    <div class="expresion-info">
                        <h1 class="expresion-titulo">${evento.titulo}</h1>
                        <ul class="expresion-definicion"><li>${definicion}</li></ul>
                    </div>
                    <figure class="expresion-imagen">
                        <img src="${ajustarRuta(evento.imagen1)}" alt="${evento.titulo}">
                    </figure>
                </div>
                <div class="expresion-relacionadas">
                    <h2 class="expresion-subtitulo">${subtitulo}</h2>
                    <div class="expresion-cards-grid">${contenidoInferiorHTML}</div>
                </div>
            </section>
        `;
    };

    async function cargarDetalle() {
        if (!idBuscado) throw new Error("No se especificó ninguna experiencia para mostrar.");

        const res = await fetch("../data/experiencias.json");
        if (!res.ok) throw new Error(`Error ${res.status} al cargar experiencias.json`);

        const datos = await res.json();
        const categorias = Array.isArray(datos) ? datos : (datos.experiencias || []);

        let evento, subcategoria, categoriaNombre = "";
        for (const cat of categorias) {
            subcategoria = (cat.subcategorias || []).find(sub =>
                (sub.eventos || []).some(ev => (ev.id === idBuscado ? (evento = ev) : false))
            );
            if (subcategoria) {
                categoriaNombre = cat.nombre || "";
                break;
            }
        }

        if (!evento) throw new Error(`No se encontró la experiencia "${idBuscado}".`);

        const subNormalizada = normalizar(subcategoria.nombre);
        document.title = `SoulSkate - ${evento.titulo}`;

        // 1. MODO PLAYLIST DE SPOTIFY
        if (subNormalizada === "playlists de spotify") {
            if (heroFigure) heroFigure.style.display = "none";
            contenedorMain.classList.add("modo-playlist");

            const cancionesHTML = (evento.canciones || []).map(c => {
                const [banda, tema] = c.split(/\s[-—]\s/);
                return `<li>${tema ? `${banda} — "${tema}"` : c}</li>`;
            }).join("");

            contenedorMain.innerHTML = `
                <section class="playlist-vista">
                    <h1 class="playlist-titulo">${evento.titulo}</h1>
                    <div class="playlist-cta-bloque">
                        <p class="playlist-subtitulo">Escuchalo desde aquí:</p>
                        <a href="${evento.spotifyUrl || "https://open.spotify.com/"}" target="_blank" rel="noopener noreferrer" class="btn-spotify-playlist">Ve a la playlist</a>
                    </div>
                    <p class="playlist-descripcion">${evento.parrafo1 || evento.descripcion || ""}</p>
                    <div class="playlist-inferior-grid">
                        <figure class="playlist-cover"><img src="${ajustarRuta(evento.imagen1)}" alt="${evento.titulo}"></figure>
                        <ul class="playlist-tracklist">${cancionesHTML}</ul>
                    </div>
                </section>
            `;
            return;
        }

        // 2. MODO EXPRESIONES
        if (subNormalizada === "expresiones") {
            const tarjetasHTML = (subcategoria.eventos || [])
                .filter(ev => ev.id !== evento.id)
                .slice(0, 3)
                .map(ev => `
                    <article class="skate-card">
                        <a href="./detalle.html?id=${encodeURIComponent(ev.id)}" class="card-link">
                            <header class="card-experiencia"><h3>${categoriaNombre || "Glosario"}</h3></header>
                            <div class="card-image"><img src="${ajustarRuta(ev.imagen1)}" alt="${ev.titulo}"></div>
                            <div class="card-author"><i class="ph ph-user-circle" aria-hidden="true"></i><span>${ev.autor || "SoulSkate"}</span></div>
                            <p class="card-title">${ev.titulo}</p>
                        </a>
                    </article>
                `).join("");

            return renderVistaGlosario(evento, "Más expresiones:", tarjetasHTML);
        }

        // 3. MODO TRUCOS
        if (subNormalizada === "trucos" || subNormalizada === "trucos de skate") {
            const videosHTML = (evento.videos || []).slice(0, 3).map((src, i) => `
                <div class="truco-video-box">
                    ${src.startsWith("http")
                        ? `<iframe src="${src}" title="Demostración ${evento.titulo} ${i + 1}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
                        : `<video src="${ajustarRuta(src)}" controls preload="metadata"></video>`}
                </div>
            `).join("");

            return renderVistaGlosario(evento, "Videos de demostración:", videosHTML);
        }

        // 4. MODO ARTÍCULO ESTÁNDAR
        document.getElementById("detalle-titulo").textContent = evento.titulo;
        document.getElementById("detalle-autor").textContent = `Por ${evento.autor || "SoulSkate"}`;
        document.getElementById("detalle-parrafo1").textContent = evento.parrafo1 || "";
        document.getElementById("detalle-parrafo2").textContent = evento.parrafo2 || "";

        [1, 2, 3, 4, 5].forEach(n => {
            const fallback = n === 4 ? (evento.imagen2 || evento.imagen1) : evento.imagen1;
            document.getElementById(`detalle-imagen${n}`).src = ajustarRuta(evento[`imagen${n}`] || fallback);
        });

        const audio = document.getElementById("audio-experiencia");
        const iconoPlay = document.getElementById("icono-play");
        const barra = document.getElementById("barra-progreso");

        if (evento.audio) audio.src = ajustarRuta(evento.audio);

        document.getElementById("btn-play-audio").addEventListener("click", () => {
            if (!audio.src) return;
            audio.paused ? audio.play() : audio.pause();
            iconoPlay.className = audio.paused ? "ph ph-play-circle" : "ph ph-pause-circle";
        });

        audio.addEventListener("timeupdate", () => {
            if (audio.duration) barra.value = (audio.currentTime / audio.duration) * 100;
        });

        barra.addEventListener("input", () => {
            if (audio.duration) audio.currentTime = (barra.value / 100) * audio.duration;
        });
    }

    cargarDetalle().catch(err => {
        contenedorMain.innerHTML = `<p style="color: #ffffff; text-align: center;">${err.message}</p>`;
    });
}