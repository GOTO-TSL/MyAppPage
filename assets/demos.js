// アプリごとの小さなデモ。キーは data/apps.json の id。
// ここに無いアプリは、アイコンの大きな表示になる。
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const DEMOS = {
    "shiritori": {
        html: `
            <img class="slime" src="images/shiritori.jpg" alt="" width="460" height="460">
            <ol class="chain" aria-label="しりとりの例">
                <li>appl<b>e</b></li><li><b>e</b>g<b>g</b></li><li><b>g</b>ree<b>n</b></li><li><b>n</b>igh<b>t</b></li><li><b>t</b>iger</li>
            </ol>`
    },

    "zukan-quiz": {
        html: `
            <svg class="lens" viewBox="0 0 440 380" aria-hidden="true">
                <path d="M-3000 350H300L425 225V-3000" fill="none" stroke="#9c0000" stroke-width="9" stroke-linejoin="round"/>
                <circle cx="160" cy="170" r="122" fill="#0b4085" stroke="#fff" stroke-width="36"/>
                <path d="M212 222l62 62" stroke="#fff" stroke-width="38" stroke-linecap="round"/>
                <path d="M82 150a82 82 0 0 1 52-54" fill="none" stroke="#6fa4e4" stroke-width="14" stroke-linecap="round"/>
                <circle cx="296" cy="42" r="15" fill="#c90000"/>
                <circle cx="336" cy="42" r="15" fill="#ffdd57"/>
                <circle cx="376" cy="42" r="15" fill="#12a583"/>
            </svg>`
    },

    "wallpaper": {
        html: `
            <div class="phone" data-pattern="tile" role="img" aria-label="壁紙のプレビュー"></div>
            <div class="controls">
                <button type="button" data-set="tile" aria-pressed="true">タイル</button>
                <button type="button" data-set="border" aria-pressed="false">ボーダー</button>
                <button type="button" data-set="stripe" aria-pressed="false">ストライプ</button>
                <button type="button" data-recolor>色を変える</button>
            </div>`,
        init(root) {
            const palettes = [
                ["#fffec2", "#a3d8ff", "#98ffd9", "#ff77cc"],
                ["#ff6b57", "#ffd166", "#fff4dc", "#2a9d8f"],
                ["#23395d", "#5b8def", "#dbe9ff", "#ffffff"],
                ["#ffd6e0", "#ff8fab", "#fff0f3", "#c9184a"]
            ];
            const phone = root.querySelector(".phone");
            const buttons = root.querySelectorAll("[data-set]");
            let index = 0;
            const paint = () => palettes[index].forEach((c, i) => phone.style.setProperty(`--c${i + 1}`, c));
            paint();
            buttons.forEach((button) => button.addEventListener("click", () => {
                phone.dataset.pattern = button.dataset.set;
                buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
            }));
            root.querySelector("[data-recolor]").addEventListener("click", () => {
                index = (index + 1) % palettes.length;
                paint();
            });
        }
    },

    "lemon-music": {
        html: `
            <p class="song" aria-live="polite">きらきら星</p>
            <img class="icon-large" src="images/lemon_music.png" alt="" width="1254" height="1254" loading="lazy">
            <div class="controls">
                <button type="button" data-speak>曲名を読み上げる</button>
                <button type="button" data-next>次の曲</button>
            </div>`,
        init(root) {
            const songs = ["きらきら星", "エリーゼのために", "歓喜の歌"];
            const title = root.querySelector(".song");
            const speakButton = root.querySelector("[data-speak]");
            const canSpeak = "speechSynthesis" in window;
            let index = 0;
            const speak = () => {
                if (!canSpeak) return;
                speechSynthesis.cancel();
                const utterance = new SpeechSynthesisUtterance(songs[index]);
                utterance.lang = "ja-JP";
                speechSynthesis.speak(utterance);
            };
            speakButton.hidden = !canSpeak;
            speakButton.addEventListener("click", speak);
            root.querySelector("[data-next]").addEventListener("click", () => {
                index = (index + 1) % songs.length;
                title.textContent = songs[index];
                speak();
            });
        }
    },

    "spin-canvas": {
        html: `
            <canvas class="disc" width="880" height="880" role="img" aria-label="回転する円盤に色を乗せるデモ"></canvas>
            <p class="hint">円盤を長押しすると、色が乗ります</p>
            <div class="controls"><button type="button" data-clear>まっさらにする</button></div>`,
        init(root) {
            const colors = ["#ff2d55", "#ff9128", "#ffcc00", "#00c8b3", "#008cff", "#6155f5"];
            const canvas = root.querySelector("canvas");
            const view = canvas.getContext("2d");
            const size = canvas.width;
            const center = size / 2;
            const art = document.createElement("canvas");
            art.width = art.height = size;
            const ink = art.getContext("2d");
            ink.lineCap = "round";
            ink.lineWidth = 58;

            // 最初の絵: アプリアイコンと同じ渦
            colors.forEach((color, i) => {
                ink.strokeStyle = color;
                ink.beginPath();
                for (let t = 0; t <= 1; t += 0.02) {
                    const a = (i / colors.length) * Math.PI * 2 + t * 2.6;
                    const r = t * center * 0.86;
                    ink.lineTo(center + Math.cos(a) * r, center + Math.sin(a) * r);
                }
                ink.stroke();
            });

            let angle = 0;
            let pointer = null;
            let last = null;
            let colorIndex = 0;
            let visible = false;
            let frame = 0;
            let time = 0;

            const render = () => {
                view.clearRect(0, 0, size, size);
                view.save();
                view.translate(center, center);
                view.rotate(angle);
                view.drawImage(art, -center, -center);
                view.restore();
            };
            // 画面上の指の位置を、回転している円盤上の位置に直して線を引く
            const stroke = () => {
                const x = pointer.x - center;
                const y = pointer.y - center;
                const point = {
                    x: center + x * Math.cos(angle) + y * Math.sin(angle),
                    y: center - x * Math.sin(angle) + y * Math.cos(angle)
                };
                const from = last || point;
                ink.strokeStyle = colors[colorIndex];
                ink.beginPath();
                ink.moveTo(from.x, from.y);
                ink.lineTo(point.x, point.y);
                ink.stroke();
                last = point;
            };
            const tick = (now) => {
                frame = 0;
                const delta = Math.min(now - time, 50) / 1000;
                time = now;
                angle += delta * (pointer ? 3 : 0.5);
                if (pointer) stroke();
                render();
                run();
            };
            const run = () => {
                const active = visible && (pointer || !reducedMotion.matches);
                if (active && !frame) frame = requestAnimationFrame(tick);
            };
            const locate = (event) => {
                const box = canvas.getBoundingClientRect();
                return {
                    x: ((event.clientX - box.left) / box.width) * size,
                    y: ((event.clientY - box.top) / box.height) * size
                };
            };
            const release = () => {
                if (!pointer) return;
                pointer = last = null;
                colorIndex = (colorIndex + 1) % colors.length;
            };

            canvas.addEventListener("pointerdown", (event) => {
                canvas.setPointerCapture(event.pointerId);
                pointer = locate(event);
                stroke();
                run();
            });
            canvas.addEventListener("pointermove", (event) => {
                if (pointer) pointer = locate(event);
            });
            canvas.addEventListener("pointerup", release);
            canvas.addEventListener("pointercancel", release);
            canvas.addEventListener("contextmenu", (event) => event.preventDefault());
            root.querySelector("[data-clear]").addEventListener("click", () => {
                ink.clearRect(0, 0, size, size);
                render();
            });
            reducedMotion.addEventListener("change", run);
            new IntersectionObserver(([entry]) => {
                visible = entry.isIntersecting;
                run();
            }).observe(canvas);
            render();
        }
    }
};
