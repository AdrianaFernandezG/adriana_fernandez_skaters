document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.site-header');
    const navPrincipal = document.querySelector('.main-navegation');
    const btnMenu = document.getElementById('btn-menu-movil');
    const btnAbrir = document.getElementById('btn-abrir-discord');
    const modal = document.getElementById('modal-discord');

    const cerrarMenus = () => {
        header?.querySelectorAll('.menu-item.active, .submenu-item.active').forEach(el => {
            el.classList.remove('active');
            el.querySelector('button')?.setAttribute('aria-expanded', 'false');
        });
    };

    header?.addEventListener('click', (e) => {
        // 1. Menú hamburguesa móvil
        if (e.target.closest('#btn-menu-movil')) {
            const abierto = navPrincipal.classList.toggle('abierto');
            btnMenu.setAttribute('aria-expanded', String(abierto));
            return;
        }

        // 2. Menús principales (Fails, Movidas, Música, Glosario)
        const toggle = e.target.closest('.menu-toggle');
        if (toggle) {
            const item = toggle.closest('.menu-item');
            const estabaAbierto = item.classList.contains('active');
            cerrarMenus();
            if (!estabaAbierto) {
                item.classList.add('active');
                toggle.setAttribute('aria-expanded', 'true');
            }
            return;
        }

        // 3. Submenús (SkateParks)
        const subToggle = e.target.closest('.submenu-toggle');
        if (subToggle) {
            const subItem = subToggle.closest('.submenu-item');
            const abierto = subItem.classList.toggle('active');
            subToggle.setAttribute('aria-expanded', String(abierto));
        }
    });

    // Cerrar menús al hacer clic fuera del header
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.site-header')) cerrarMenus();
    });

    // Modal de Discord
    btnAbrir?.addEventListener('click', () => modal?.showModal());
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) modal.close();
    });
});

const listaExperiencias = document.querySelector('.lista-experiencias');

async function cargarExperiencias() {
    if (!listaExperiencias || window.location.pathname.includes('/pages/')) return;

    const respuesta = await fetch('./data/experiencias.json');
    if (!respuesta.ok) throw new Error(`No se pueden cargar las experiencias. Código ${respuesta.status}`);

    const datos = await respuesta.json();
    const categorias = Array.isArray(datos) ? datos : (datos.experiencias || []);

    listaExperiencias.innerHTML = categorias.flatMap(exp =>
        (exp.subcategorias || [])
            .flatMap(sub => sub.eventos || [])
            .slice(0, 3)
            .map(ev => `
                <article class="skate-card" id="${ev.id}">
                    <a href="./pages/detalle.html?id=${encodeURIComponent(ev.id)}" class="card-link">
                        <header class="card-experiencia"><h3>${exp.nombre}</h3></header>
                        <div class="card-image"><img src="${ev.imagen1}" alt="${ev.titulo}"></div>
                        <div class="card-author">
                            <i class="ph ph-user-circle" aria-hidden="true"></i>
                            <span>${ev.autor}</span>
                        </div>
                        <p class="card-title">${ev.titulo}</p>
                    </a>
                </article>
            `)
    ).join('');
}

cargarExperiencias().catch(err => {
    if (listaExperiencias) listaExperiencias.textContent = err.message;
});