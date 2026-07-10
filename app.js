/* ============================================
   DWI Portal - App Logic
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initAgeCalculator();
    initTempConverter();
    initTodoManager();
});

/* ============================================
   NAVEGACIÓN
   ============================================ */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.content-section');

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.dataset.target;

            // Actualizar nav activo
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Mostrar sección correspondiente
            sections.forEach(section => {
                section.classList.toggle('hidden', section.id !== targetId);
            });
        });
    });
}

/* ============================================
   CALCULADORA DE EDAD
   ============================================ */
function initAgeCalculator() {
    const daySelect = document.getElementById('birth-day');
    const monthSelect = document.getElementById('birth-month');
    const yearSelect = document.getElementById('birth-year');
    const form = document.getElementById('age-form');
    const resultBox = document.getElementById('age-result');

    // Poblar selects
    for (let d = 1; d <= 31; d++) {
        daySelect.add(new Option(d, d));
    }

    const months = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    months.forEach((m, i) => {
        monthSelect.add(new Option(m, i + 1));
    });

    const currentYear = new Date().getFullYear();
    for (let y = currentYear; y >= 1900; y--) {
        yearSelect.add(new Option(y, y));
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const day = parseInt(daySelect.value);
        const month = parseInt(monthSelect.value);
        const year = parseInt(yearSelect.value);

        const birthDate = new Date(year, month - 1, day);
        const now = new Date();

        let years = now.getFullYear() - birthDate.getFullYear();
        let monthsDiff = now.getMonth() - birthDate.getMonth();

        if (monthsDiff < 0 || (monthsDiff === 0 && now.getDate() < birthDate.getDate())) {
            years--;
            monthsDiff += 12;
        }

        if (now.getDate() < birthDate.getDate() && monthsDiff > 0) {
            monthsDiff--;
        }

        const totalMonths = years * 12 + monthsDiff;

        resultBox.classList.remove('hidden');
        resultBox.querySelector('.result-content').innerHTML = `
            <div class="result-value">${years} años y ${monthsDiff} meses</div>
            <div class="result-label">Equivalente a ${totalMonths} meses totales · Nacido el ${day} de ${months[month - 1]} de ${year}</div>
        `;
    });
}

/* ============================================
   CONVERTIDOR TÉRMICO
   ============================================ */
function initTempConverter() {
    const valueInput = document.getElementById('temp-value');
    const fromSelect = document.getElementById('temp-from');
    const toSelect = document.getElementById('temp-to');
    const submitBtn = document.getElementById('temp-submit');
    const form = document.getElementById('temp-form');
    const resultBox = document.getElementById('temp-result');

    function validate() {
        submitBtn.disabled = !(valueInput.value && fromSelect.value && toSelect.value);
    }

    [valueInput, fromSelect, toSelect].forEach(el => {
        el.addEventListener('input', validate);
        el.addEventListener('change', validate);
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = parseFloat(valueInput.value);
        const from = fromSelect.value;
        const to = toSelect.value;

        if (from === to) {
            showTempResult(val, from, to, val);
            return;
        }

        let celsius;
        switch (from) {
            case 'C': celsius = val; break;
            case 'F': celsius = (val - 32) * 5 / 9; break;
            case 'K': celsius = val - 273.15; break;
        }

        let result;
        switch (to) {
            case 'C': result = celsius; break;
            case 'F': result = celsius * 9 / 5 + 32; break;
            case 'K': result = celsius + 273.15; break;
        }

        showTempResult(val, from, to, result);
    });

    function showTempResult(original, from, to, result) {
        const units = { C: '°C', F: '°F', K: 'K' };
        resultBox.classList.remove('hidden');
        resultBox.querySelector('.result-content').innerHTML = `
            <div class="result-value">${result.toFixed(2)} ${units[to]}</div>
            <div class="result-label">${original} ${units[from]} → ${result.toFixed(2)} ${units[to]}</div>
        `;
    }
}

/* ============================================
   GESTOR DE TAREAS
   ============================================ */
function initTodoManager() {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const list = document.getElementById('todo-list');

    let tasks = JSON.parse(localStorage.getItem('dwi_tasks')) || [];

    function saveTasks() {
        localStorage.setItem('dwi_tasks', JSON.stringify(tasks));
    }

    function renderTasks() {
        list.innerHTML = '';

        if (tasks.length === 0) {
            list.innerHTML = `
                <li class="empty-state">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M9 11l3 3L22 4"/>
                        <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
                    </svg>
                    <p>No hay tareas pendientes. ¡Agrega una nueva!</p>
                </li>
            `;
            return;
        }

        tasks.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;

            li.innerHTML = `
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-index="${index}">
                    ${task.completed ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
                </div>
                <span class="task-text">${escapeHtml(task.text)}</span>
                <div class="task-actions">
                    <button class="btn btn-ghost btn-danger" data-delete="${index}" title="Eliminar">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                        </svg>
                    </button>
                </div>
            `;

            list.appendChild(li);
        });

        // Event listeners para checkbox
        list.querySelectorAll('.task-checkbox').forEach(cb => {
            cb.addEventListener('click', () => {
                const idx = parseInt(cb.dataset.index);
                tasks[idx].completed = !tasks[idx].completed;
                saveTasks();
                renderTasks();
            });
        });

        // Event listeners para eliminar
        list.querySelectorAll('[data-delete]').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.delete);
                tasks.splice(idx, 1);
                saveTasks();
                renderTasks();
            });
        });
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;

        tasks.push({ text, completed: false });
        input.value = '';
        saveTasks();
        renderTasks();
    });

    renderTasks();
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}