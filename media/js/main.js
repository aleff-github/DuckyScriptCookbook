//@ts-check

(function () {
    // @ts-ignore
    const vscode = acquireVsCodeApi();

    const search = /** @type {HTMLInputElement} */ (document.getElementById('search'));
    const list = /** @type {HTMLElement} */ (document.getElementById('recipes'));
    const empty = /** @type {HTMLElement} */ (document.getElementById('empty'));
    const versionButtons = /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('[data-version]'));

    /** @type {{ version: string, query: string, open: string | null, collapsed: string[] }} */
    const state = Object.assign({ version: '3.0', query: '', open: null, collapsed: [] }, vscode.getState());

    /** @type {{ id: string, title: string, description: string, category: string, targets: string[], code: Record<string, string> }[]} */
    let recipes = [];

    /**
     * @param {string} tag
     * @param {string} [className]
     * @param {string} [text]
     */
    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) { node.className = className; }
        if (text) { node.textContent = text; }
        return node;
    }

    /**
     * @param {string} text
     * @param {string} label
     * @param {string} className
     * @param {() => void} onClick
     */
    function button(text, label, className, onClick) {
        const node = /** @type {HTMLButtonElement} */ (element('button', className, text));
        node.type = 'button';
        node.title = label;
        node.setAttribute('aria-label', label);
        node.addEventListener('click', onClick);
        return node;
    }

    function update() {
        vscode.setState(state);
        render();
    }

    /** @param {typeof recipes[number]} recipe */
    function renderRecipe(recipe) {
        const isOpen = state.open === recipe.id;
        /** @param {string} type */
        const send = type => vscode.postMessage({ type, id: recipe.id, version: state.version });

        const item = element('li', isOpen ? 'recipe open' : 'recipe');
        const row = element('div', 'row');
        const toggle = button('', `Preview ${recipe.title}`, 'toggle', () => {
            state.open = isOpen ? null : recipe.id;
            update();
            /** @type {HTMLElement | null} */ (list.querySelector(`[data-id="${recipe.id}"]`))?.focus();
        });
        toggle.dataset.id = recipe.id;
        toggle.setAttribute('aria-expanded', String(isOpen));

        const heading = element('span', 'heading');
        heading.append(element('span', 'title', recipe.title));
        recipe.targets.filter(target => target !== 'Any').forEach(target => heading.append(element('span', 'tag', target)));
        toggle.append(heading, element('span', 'description', recipe.description));
        row.append(toggle, button('+', `Insert ${recipe.title}`, 'insert', () => send('insert')));
        item.append(row);

        if (isOpen) {
            const preview = element('div', 'preview');
            const code = element('pre', '', recipe.code[state.version]);
            code.tabIndex = 0;
            const actions = element('div', 'actions');
            actions.append(
                button('Insert', `Insert ${recipe.title}`, 'primary', () => send('insert')),
                button('Copy', `Copy ${recipe.title}`, 'secondary', () => send('copy'))
            );
            preview.append(code, actions);
            item.append(preview);
        }
        return item;
    }

    function render() {
        versionButtons.forEach(node => node.setAttribute('aria-pressed', String(node.dataset.version === state.version)));

        const words = state.query.toLowerCase().split(/\s+/).filter(Boolean);
        const visible = recipes.filter(recipe => {
            const text = [recipe.title, recipe.description, recipe.category, ...recipe.targets].join(' ').toLowerCase();
            return state.version in recipe.code && words.every(word => text.includes(word));
        });

        list.replaceChildren(...[...new Set(visible.map(recipe => recipe.category))].map(category => {
            const group = /** @type {HTMLDetailsElement} */ (element('details'));
            // A search always shows its results.
            group.open = words.length > 0 || !state.collapsed.includes(category);
            const summary = element('summary', '', category);
            summary.addEventListener('click', event => {
                event.preventDefault();
                if (words.length > 0) { return; }
                group.open = !group.open;
                state.collapsed = state.collapsed.filter(name => name !== category);
                if (!group.open) { state.collapsed.push(category); }
                vscode.setState(state);
            });
            const items = element('ul');
            items.append(...visible.filter(recipe => recipe.category === category).map(renderRecipe));
            group.append(summary, items);
            return group;
        }));

        empty.hidden = recipes.length === 0 || visible.length > 0;
        empty.textContent = `No DuckyScript ${state.version} recipe matches “${state.query}”.`;
    }

    search.value = state.query;
    search.addEventListener('input', () => {
        state.query = search.value;
        update();
    });
    versionButtons.forEach(node => node.addEventListener('click', () => {
        state.version = node.dataset.version ?? '3.0';
        update();
    }));
    window.addEventListener('message', event => {
        if (event.data?.type === 'recipes') {
            recipes = event.data.recipes;
            render();
        }
    });

    render();
    vscode.postMessage({ type: 'ready' });
}());
