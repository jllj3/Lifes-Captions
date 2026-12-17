(() => {
    const root = document.documentElement;

    const modes = ["system", "light", "dark"];

    const labels = {
        en: ["Appearance", "System", "Light", "Dark"],
        es: ["Apariencia", "Sistema", "Claro", "Oscuro"],
        fr: ["Apparence", "Système", "Clair", "Sombre"]
    };

    function read(key) {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    }

    function save(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch {}
    }

    const system = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );

    let mode = read("lc-theme");

    if (!modes.includes(mode)) {
        mode = "system";
    }

    function apply() {
        root.dataset.theme =
            mode === "system"
                ? (system.matches ? "dark" : "light")
                : mode;
    }

    apply();

    system.addEventListener("change", apply);

    const style = document.createElement("style");

    style.textContent = `
        :root {
            color-scheme: light;
            --bg: #f4f9ff;
            --panel: white;
            --text: #11294a;
            --accent: #005da4;
            --field: white;
            --hero: linear-gradient(
                145deg, #e9f6ff, #c5eaff
            );
        }

        :root[data-theme="dark"] {
            color-scheme: dark;
            --bg: #101722;
            --panel: #172232;
            --text: #ffffff;
            --accent: #84e1ff;
            --field: #26384d;
            --hero: linear-gradient(
                145deg, #10233c, #174b65
            );
        }

        body {
            background: var(--bg);
            color: var(--text);
            overflow-wrap: anywhere;
        }

        header,
        footer,
        .card,
        details,
        .contact {
            background: var(--panel);
        }

        .hero {
            background: var(--hero);
        }

        .brand {
            color: var(--text);
        }

        .brand span,
        a,
        h2,
        .card h3,
        summary {
            color: var(--accent);
        }

        .button {
            background: var(--accent);
            color: var(--panel);
            max-width: 100%;
            margin-inline: 0;
        }

        [data-theme="dark"] aside {
            background: #40321c;
            color: #ffe2a4;
        }

        .preferences {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 12px;
            max-width: 100%;
        }

        .preferences select {
            background: var(--field);
            color: var(--text);
            border: 1px solid #788fa5;
            min-height: 44px;
            max-width: 100%;
        }

        :focus-visible {
            outline: 3px solid var(--accent);
            outline-offset: 3px;
        }
    `;

    document.head.append(style);

    document.addEventListener("DOMContentLoaded", () => {

        const lang = document.querySelector(
            "#language, #languageSelector"
        );

        const group = document.createElement("div");

        group.className = "preferences";

        lang.before(group);

        const theme = document.createElement("select");

        group.append(lang, theme);

        function refresh() {
            const [name, ...options] =
                labels[lang.value] || labels.en;

            theme.setAttribute("aria-label", name);

            theme.replaceChildren(
                ...options.map((text, i) =>
                    new Option(
                        name + " · " + text,
                        modes[i]
                    )
                )
            );

            theme.value = mode;
        }

        theme.onchange = () => {
            mode = theme.value;

            save("lc-theme", mode);

            apply();
        };

        if (lang.id === "languageSelector") {
            const preferred = read("lc-language");

            if (
                !location.hash &&
                Object.hasOwn(labels, preferred)
            ) {
                lang.value = preferred;

                lang.dispatchEvent(
                    new Event("change")
                );
            }

            window.addEventListener(
                "hashchange",
                refresh
            );
        }

        lang.addEventListener("change", () => {
            save("lc-language", lang.value);
            refresh();
        });

        refresh();

        window.addEventListener("pageshow", () => {
            mode = read("lc-theme") || mode;

            apply();
            refresh();
        });
    });
})();
