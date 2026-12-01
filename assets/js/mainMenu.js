document.addEventListener('DOMContentLoaded', () => {
    const toggleButtons = document.querySelectorAll('.menu-toggle');
    const subToggleButtons = document.querySelectorAll('.submenu-toggle');

    // Menús principales (Fails, Movidas, Música, Glosario)
    toggleButtons.forEach(button => {
        button.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentItem = button.closest('.menu-item');
        const isOpen = currentItem.classList.contains('active');

        // Cierra otros menús principales y submenús anidados
        document.querySelectorAll('.menu-item.active').forEach(item => {
            item.classList.remove('active');
            item.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
        });
        document.querySelectorAll('.submenu-item.active').forEach(sub => {
            sub.classList.remove('active');
            sub.querySelector('.submenu-toggle').setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
            currentItem.classList.add('active');
            button.setAttribute('aria-expanded', 'true');
        }
        });
    });

    // Submenús anidados (SkateParks)
    subToggleButtons.forEach(subButton => {
        subButton.addEventListener('click', (e) => {
        e.stopPropagation(); // Evita que el clic cierre el menú padre "Movidas"
        const currentSubItem = subButton.closest('.submenu-item');
        const isSubOpen = currentSubItem.classList.contains('active');

        currentSubItem.classList.toggle('active', !isSubOpen);
        subButton.setAttribute('aria-expanded', String(!isSubOpen));
        });
    });

    // Cierra todo al hacer clic fuera de la navegación
    document.addEventListener('click', () => {
        document.querySelectorAll('.menu-item.active').forEach(item => {
        item.classList.remove('active');
        item.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false');
        });
        document.querySelectorAll('.submenu-item.active').forEach(sub => {
        sub.classList.remove('active');
        sub.querySelector('.submenu-toggle').setAttribute('aria-expanded', 'false');
        });
    });
});

const listaExperiencias = document.querySelector(".lista-experiencias");

async function cargarExperiencias() {
    const respuesta = await fetch("./data/experiencias.json");
    if (!respuesta.ok) {
        throw new Error(`No se pueden cargar las experiencias. Código ${respuesta.status}`);
    }
    
    const datos = await respuesta.json();
    listaExperiencias.innerHTML = "";

    const listaCategorias = Array.isArray(datos) ? datos : (datos.experiencias || []);

    for (const experiencia of listaCategorias) {
        let parametro = 0; 

        for (const subcategoria of (experiencia.subcategorias || [])) {
            for (const evento of (subcategoria.eventos || [])) {
                if (parametro < 3) {
                    const card = document.createElement("article");
                    card.className = "skate-card";
                    card.id = evento.id;
                    card.innerHTML = `
                        <a href="./pages/detalle.html?id=${encodeURIComponent(evento.id)}" class="card-link">
                            <header class="card-experiencia">
                                <h3>${experiencia.nombre}</h3>
                            </header>
                            <div class="card-image">
                                <img src="${evento.imagen1}" alt="${evento.titulo}">
                            </div>
                            <div class="card-author">
                                <i class="ph ph-user-circle" aria-hidden="true"></i>
                                <span>${evento.autor}</span>
                            </div>
                            <p class="card-title">
                                ${evento.titulo}
                            </p>
                        </a>
                    `;
                    parametro++;
                    listaExperiencias.append(card);
                }
            }
        }
    }
}

cargarExperiencias().catch(error => {
    listaExperiencias.textContent = error.message;
});