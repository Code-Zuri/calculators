     /* ===== NAVIGATION (sidebar + pills) ===== */
        const navLinks = document.querySelectorAll('.nav-link');
        const pillBtns = document.querySelectorAll('.pill-btn');
        const sections = document.querySelectorAll('.page-section');
        const pageTitle = document.getElementById('page-title');
        const titles = { p1: 'Calculadora de Edad', p2: 'Convertidor Térmico', p3: 'Gestor de Tareas' };

        function toggleMenu() {
            document.querySelector('.sidebar').classList.toggle('open');
            document.querySelector('.sidebar-overlay').classList.toggle('open');
        }

        function goTo(target) {
            // Update sidebar
            navLinks.forEach(l => l.classList.toggle('active', l.dataset.target === target));
            // Update pills
            pillBtns.forEach(b => b.classList.toggle('active', b.dataset.target === target));
            // Show section
            sections.forEach(s => s.classList.toggle('hidden', s.id !== target));
            // Update title
            pageTitle.textContent = titles[target];
            if (window.innerWidth <= 900) toggleMenu();
        }

        navLinks.forEach(link => {
            link.addEventListener('click', () => goTo(link.dataset.target));
        });

        pillBtns.forEach(btn => {
            btn.addEventListener('click', () => goTo(btn.dataset.target));
        });

        /* ===== AGE CALCULATOR ===== */
        const daySel = document.getElementById('birth-day');
        const monthSel = document.getElementById('birth-month');
        const yearSel = document.getElementById('birth-year');

        for (let d = 1; d <= 31; d++) daySel.add(new Option(d, d));
        const months = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
        months.forEach((m, i) => monthSel.add(new Option(m, i + 1)));
        const cy = new Date().getFullYear();
        for (let y = cy; y >= 1900; y--) yearSel.add(new Option(y, y));

        document.getElementById('age-form').addEventListener('submit', e => {
            e.preventDefault();
            const d = parseInt(daySel.value), m = parseInt(monthSel.value), y = parseInt(yearSel.value);
            const birth = new Date(y, m - 1, d);
            const now = new Date();
            let years = now.getFullYear() - birth.getFullYear();
            let mos = now.getMonth() - birth.getMonth();
            if (mos < 0 || (mos === 0 && now.getDate() < birth.getDate())) { years--; mos += 12; }
            if (now.getDate() < birth.getDate() && mos > 0) mos--;
            const total = years * 12 + mos;
            document.getElementById('age-result').classList.remove('hidden');
            document.getElementById('age-result-content').innerHTML = `
                <div class="result-value">${years} años y ${mos} meses</div>
                <div class="result-label">${total} meses totales · ${d} ${months[m-1]} ${y}</div>`;
        });

        /* ===== TEMP CONVERTER ===== */
        const tv = document.getElementById('temp-value');
        const tf = document.getElementById('temp-from');
        const tt = document.getElementById('temp-to');
        const ts = document.getElementById('temp-submit');

        function checkTemp() { ts.disabled = !(tv.value && tf.value && tt.value); }
        [tv, tf, tt].forEach(el => el.addEventListener('input', checkTemp));

        document.getElementById('temp-form').addEventListener('submit', e => {
            e.preventDefault();
            const val = parseFloat(tv.value), from = tf.value, to = tt.value;
            const units = { C: '°C', F: '°F', K: 'K' };
            if (from === to) { showTemp(val, from, to, val); return; }
            let c; switch(from) { case 'C': c = val; break; case 'F': c = (val-32)*5/9; break; case 'K': c = val-273.15; break; }
            let r; switch(to) { case 'C': r = c; break; case 'F': r = c*9/5+32; break; case 'K': r = c+273.15; break; }
            showTemp(val, from, to, r);
        });

        function showTemp(orig, from, to, res) {
            const u = { C: '°C', F: '°F', K: 'K' };
            document.getElementById('temp-result').classList.remove('hidden');
            document.getElementById('temp-result-content').innerHTML = `
                <div class="result-value">${res.toFixed(2)} ${u[to]}</div>
                <div class="result-label">${orig} ${u[from]} → ${res.toFixed(2)} ${u[to]}</div>`;
        }

        /* ===== TODO MANAGER ===== */
        const todoForm = document.getElementById('todo-form');
        const todoInput = document.getElementById('todo-input');
        const todoList = document.getElementById('todo-list');
        let tasks = JSON.parse(localStorage.getItem('portal_tasks') || '[]');

        function save() { localStorage.setItem('portal_tasks', JSON.stringify(tasks)); }

        function render() {
            todoList.innerHTML = '';
            if (!tasks.length) {
                todoList.innerHTML = `<li class="empty">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
                    <p>No hay tareas. Agrega una nueva.</p>
                </li>`;
                return;
            }
            tasks.forEach((t, i) => {
                const li = document.createElement('li');
                li.className = `task-item ${t.done ? 'done' : ''}`;
                li.innerHTML = `
                    <div class="task-check ${t.done ? 'on' : ''}" data-i="${i}">
                        ${t.done ? '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>' : ''}
                    </div>
                    <span class="task-text">${esc(t.text)}</span>
                    <div class="task-actions">
                        <button class="btn btn-ghost btn-danger" data-d="${i}">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
                        </button>
                    </div>`;
                todoList.appendChild(li);
            });
            todoList.querySelectorAll('.task-check').forEach(c => c.addEventListener('click', () => { tasks[+c.dataset.i].done = !tasks[+c.dataset.i].done; save(); render(); }));
            todoList.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { tasks.splice(+b.dataset.d, 1); save(); render(); }));
        }

        todoForm.addEventListener('submit', e => {
            e.preventDefault();
            const text = todoInput.value.trim();
            if (!text) return;
            tasks.push({ text, done: false });
            todoInput.value = '';
            save(); render();
        });

        function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
        render();