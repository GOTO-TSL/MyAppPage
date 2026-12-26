const STORE_BADGES = {
    "App Store": {
        src: "https://tools.applemediaservices.com/api/badges/download-on-the-app-store/black/ja-jp?size=250x83&releaseDate=1629244800",
        alt: "App Store からダウンロード",
        className: "badge--appstore"
    },
    "Google Play": {
        src: "https://play.google.com/intl/ja/badges/static/images/badges/ja_badge_web_generic.png",
        alt: "Google Play で手に入れよう",
        className: "badge--play"
    }
};

const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);

const renderStoreLinks = (storeLinks = []) => {
    if (storeLinks.length === 0) return `<span class="soon">Coming soon</span>`;
    return storeLinks
        .map((link) => {
            const badge = STORE_BADGES[link.platform];
            if (!badge) return "";
            return `<a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">
                <img class="${badge.className}" src="${badge.src}" alt="${badge.alt}" loading="lazy">
            </a>`;
        })
        .join("");
};

const applyColors = (el, app) => {
    el.style.setProperty("--color", app.color || "#eeeeee");
    el.style.setProperty("--ink", app.ink || "#111111");
};

const renderShelfItem = (app) => {
    const el = document.createElement("a");
    el.href = `#${app.id}`;
    applyColors(el, app);
    el.innerHTML = `<img src="images/${escapeHtml(app.icon)}" alt="" width="300" height="300"><span>${escapeHtml(app.name)}</span>`;
    return el;
};

const renderApp = (app) => {
    const demo = DEMOS[app.id];
    const el = document.createElement("section");
    el.className = "app";
    el.id = app.id;
    applyColors(el, app);
    el.innerHTML = `
        <div class="app-art">${demo ? demo.html : `<img class="icon-large" src="images/${escapeHtml(app.icon)}" alt="" loading="lazy">`}</div>
        <div class="app-text">
            <p class="app-genre">${escapeHtml(app.genre)}</p>
            <h2>${escapeHtml(app.name)}</h2>
            <p class="app-description">${escapeHtml(app.description)}</p>
            <div class="stores">${renderStoreLinks(app.storeLinks)}</div>
            <a class="privacy" href="privacy/${escapeHtml(app.privacyPolicy)}">プライバシーポリシー</a>
        </div>
    `;
    demo?.init?.(el.querySelector(".app-art"));
    return el;
};

document.addEventListener("DOMContentLoaded", async () => {
    const list = document.getElementById("apps");
    const shelf = document.getElementById("shelf");
    document.getElementById("year").textContent = String(new Date().getFullYear());

    try {
        const response = await fetch("data/apps.json");
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        // hidden: true のアプリは一覧に出さない
        const apps = (await response.json()).filter((app) => !app.hidden);

        shelf.replaceChildren(...apps.map(renderShelfItem));
        list.replaceChildren(...apps.map(renderApp));
        // 帯は後から描画されるので、#id 付きで開かれたときはここで移動する
        if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    } catch (error) {
        console.error("Failed to load apps.json", error);
        shelf.hidden = true;
        list.innerHTML = `<p class="load-error">アプリ一覧を読み込めませんでした。時間をおいて再度お試しください。</p>`;
    } finally {
        list.removeAttribute("aria-busy");
    }
});
