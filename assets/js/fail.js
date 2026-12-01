const estado = document.querySelector("#estado");
const detalle = document.querySelector("#detalle-experiencia");

async function cargarDetalle() {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) {
        estado.textContent = "Elige una experiencia desde la sección principal.";
        return;
    }

    const respuesta = await fetch("../data/experiencias.json");
    if (!respuesta.ok) {
        throw new Error(`No se pudieron cargar las experiencias. Código ${respuesta.status}`);
    }

    const datos = await respuesta.json();

    // Buscamos el evento dentro de cada experiencia y subcategoría
    for (const experiencia of datos.experiencias) {
        for (const subcategoria of experiencia.subcategorias) {
            const evento = subcategoria.eventos.find(item => item.id === id);

            if (evento) {
                document.title = `${evento.titulo} | Experiencias Skate`;

                document.querySelector("#categoria").textContent =
                    `${experiencia.nombre} · ${subcategoria.nombre}`;

                document.querySelector("#titulo").textContent = evento.titulo;
                document.querySelector("#autor").textContent = evento.autor;

                document.querySelector("#parrafo1").textContent = evento.parrafo1;
                document.querySelector("#parrafo2").textContent = evento.parrafo2;

                // Asignación de las 4 imágenes (ajustando ruta relativa si estás dentro de /pages/)
                const img1 = document.querySelector("#imagen1");
                img1.src = evento.imagen1.replace("./", "../");
                img1.alt = `${evento.titulo} - imagen 1`;

                const img2 = document.querySelector("#imagen2");
                img2.src = evento.imagen2.replace("./", "../");
                img2.alt = `${evento.titulo} - imagen 2`;

                const img3 = document.querySelector("#imagen3");
                img3.src = evento.imagen3.replace("./", "../");
                img3.alt = `${evento.titulo} - imagen 3`;

                const img4 = document.querySelector("#imagen4");
                img4.src = evento.imagen4.replace("./", "../");
                img4.alt = `${evento.titulo} - imagen 4`;

                estado.textContent = "";
                detalle.hidden = false;
                return;
            }
        }
    }

    estado.textContent = "No se encontró la experiencia solicitada.";
}

cargarDetalle().catch(error => {
    estado.textContent = error.message;
});