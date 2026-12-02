{
    const contenedor = document.querySelector(".lista-experiencias");
    const subBuscada = new URLSearchParams(window.location.search).get("sub") || "Accidentes";

    const normalizar = txt => (txt || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();

    async function cargarSubcategoria() {
        const res = await fetch("../data/experiencias.json");
        if (!res.ok) throw new Error(`Error ${res.status} al cargar experiencias.json`);

        const datos = await res.json();
        const categorias = Array.isArray(datos) ? datos : (datos.experiencias || []);
        const objetivo = normalizar(subBuscada);

        let subEncontrada = null;
        const catEncontrada = categorias.find(cat => {
            subEncontrada = (cat.subcategorias || []).find(sub =>
                normalizar(sub.nombre) === objetivo || normalizar(sub.id) === objetivo
            );
            return Boolean(subEncontrada);
        });

        if (!subEncontrada) throw new Error(`No se encontró la sección "${subBuscada}".`);

        document.title = `SoulSkate - ${subEncontrada.nombre}`;
        document.getElementById("titulo-subcategoria").textContent = subEncontrada.nombre;
        document.getElementById("descripcion-subcategoria").textContent = subEncontrada.descripcion || "";

        const eventos = subEncontrada.eventos || [];
        if (!eventos.length) {
            contenedor.textContent = "Aún no hay experiencias registradas en esta sección.";
            return;
        }

        contenedor.innerHTML = eventos.map(ev => {
            const img = (ev.imagen1 || ev.imagen || "").replace(/^\.\//, "");
            return `
                <article class="skate-card" id="${ev.id}">
                    <a href="./detalle.html?id=${encodeURIComponent(ev.id)}" class="card-link">
                        <header class="card-experiencia">
                            <h3>${catEncontrada.nombre}</h3>
                        </header>
                        <div class="card-image">
                            <img src="../${img}" alt="${ev.titulo}">
                        </div>
                        <div class="card-author">
                            <i class="ph ph-user-circle" aria-hidden="true"></i>
                            <span>${ev.autor || "SoulSkate"}</span>
                        </div>
                        <p class="card-title">${ev.titulo}</p>
                    </a>
                </article>
            `;
        }).join("");
    }

    cargarSubcategoria().catch(err => {
        contenedor.style.color = "#ffffff";
        contenedor.textContent = err.message;
    });
}