/* ELEMENTS */

        const music = document.getElementById("music");
        const startScreen = document.getElementById("startScreen");
        const startButton = document.getElementById("startButton");
        const musicButton = document.getElementById("musicButton");
        const musicStatus = document.getElementById("musicStatus");
        const sfxButton = document.getElementById("sfxButton");

        let started = false;
        let santaInterval = null;

        /* ============================================
           PERSONALIZED NAME  (use  page.html?to=Sara)
           ============================================ */

        const params = new URLSearchParams(window.location.search);
        const recipient = (params.get("to") || "").replace(/\s+/g, " ").trim().slice(0, 30);

        (function personalize() {

            if (!recipient) return;

            document.title = "Merry Christmas, " + recipient + " | Majd Maroun";

            document.getElementById("eyebrow").textContent =
                "A SPECIAL CHRISTMAS WISH FOR " + recipient.toUpperCase();

            document.getElementById("signature").textContent =
                "Majd Maroun wishes you a Merry Christmas, " + recipient;

            const desc = document.getElementById("startDescription");
            desc.textContent = "";
            desc.appendChild(document.createTextNode("A LITTLE CHRISTMAS MAGIC"));
            desc.appendChild(document.createElement("br"));
            desc.appendChild(document.createTextNode("MADE WITH LOVE FOR " + recipient.toUpperCase()));

        })();


        /* ============================================
           SOUND EFFECTS  (generated with Web Audio)
           ============================================ */

        const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.5];

        const sfx = {

            ctx: null,
            master: null,
            enabled: true,

            ensure() {

                if (!this.ctx) {
                    const AC = window.AudioContext || window.webkitAudioContext;
                    if (!AC) return false;
                    this.ctx = new AC();
                    this.master = this.ctx.createGain();
                    this.master.gain.value = 0.55;
                    this.master.connect(this.ctx.destination);
                }

                if (this.ctx.state === "suspended") {
                    this.ctx.resume().catch(() => { });
                }

                return true;
            },

            ready() {
                return this.enabled && this.ctx && this.ctx.state === "running";
            },

            /* a soft bell: fundamental plus two inharmonic partials */
            bell(freq, delay = 0, vol = 0.16, len = 1.4) {

                if (!this.ready()) return;

                const t = this.ctx.currentTime + delay;

                [[1, 1], [2.76, 0.35], [5.4, 0.12]].forEach(([mult, amp]) => {

                    const dur = Math.max(0.25, len / mult);
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();

                    osc.type = "sine";
                    osc.frequency.value = freq * mult;

                    gain.gain.setValueAtTime(0.0001, t);
                    gain.gain.exponentialRampToValueAtTime(vol * amp, t + 0.012);
                    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

                    osc.connect(gain);
                    gain.connect(this.master);
                    osc.start(t);
                    osc.stop(t + dur + 0.05);
                });
            },

            tier(i) { this.bell(PENTA[i % PENTA.length], 0, 0.15, 1.3); },

            star() {
                [1046.5, 1318.5, 1568.0, 2093.0].forEach((f, k) => this.bell(f, k * 0.09, 0.12, 2.4));
            },

            lights() {
                for (let k = 0; k < 9; k++) {
                    this.bell(PENTA[k % PENTA.length] * (k > 4 ? 2 : 1), k * 0.07, 0.05, 0.7);
                }
            },

            orn() {
                const f = PENTA[3 + Math.floor(Math.random() * 5)];
                this.bell(f, 0, 0.09, 0.9);
            },

            gift() {
                [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, k) => this.bell(f, k * 0.08, 0.12, 1.2));
            },

            wish() {
                [783.99, 880.0, 1046.5, 1174.66, 1318.5, 1568.0].forEach((f, k) => this.bell(f, k * 0.07, 0.1, 1.6));
                this.bell(2093.0, 0.5, 0.08, 2.4);
            },

            close() { this.bell(659.25, 0, 0.07, 0.5); }

        };

        /* browsers only allow audio after a tap, so unlock it on any interaction */
        ["pointerdown", "keydown"].forEach(ev =>
            document.addEventListener(ev, () => sfx.ensure(), { passive: true })
        );

        sfxButton.addEventListener("click", () => {

            sfx.enabled = !sfx.enabled;
            sfxButton.innerHTML = "✦ &nbsp; SOUND EFFECTS: " + (sfx.enabled ? "ON" : "OFF");

            if (sfx.enabled) {
                sfx.ensure();
                sfx.close();
            }

        });


        /* BACKGROUND STARS */

        const stars = document.getElementById("stars");

        for (let i = 0; i < 100; i++) {
            const star = document.createElement("div");
            star.className = "star-dot";
            const size = Math.random() * 3 + 1;
            star.style.width = size + "px";
            star.style.height = size + "px";
            star.style.left = Math.random() * 100 + "%";
            star.style.top = Math.random() * 100 + "%";
            star.style.animationDelay = Math.random() * 4 + "s";
            stars.appendChild(star);
        }


        /* SNOW */

        function createSnow() {
            const snow = document.createElement("div");
            snow.className = "snowflake";
            snow.textContent = Math.random() > .5 ? "❄" : "✧";
            snow.style.left = Math.random() * 100 + "vw";
            snow.style.fontSize = (Math.random() * 12 + 7) + "px";
            snow.style.animationDuration = (Math.random() * 5 + 5) + "s";
            document.getElementById("snow").appendChild(snow);
            setTimeout(() => snow.remove(), 11000);
        }

        setInterval(createSnow, 180);


        /* SPARKLE BURST */

        function burst(x, y, count = 18) {

            const fx = document.getElementById("fx");

            for (let i = 0; i < count; i++) {

                const s = document.createElement("span");
                const ang = Math.random() * Math.PI * 2;
                const dist = 40 + Math.random() * 100;

                s.className = "spark";
                s.textContent = Math.random() > .5 ? "✦" : "✧";
                s.style.left = x + "px";
                s.style.top = y + "px";
                s.style.fontSize = (8 + Math.random() * 14) + "px";
                s.style.setProperty("--dx", (Math.cos(ang) * dist).toFixed(1) + "px");
                s.style.setProperty("--dy", (Math.sin(ang) * dist).toFixed(1) + "px");

                fx.appendChild(s);
                setTimeout(() => s.remove(), 1300);
            }

        }


        /* ============================================
           BUILD THE TREE
           ============================================ */

        const TIERS = [
            { top: 62, bottom: 140, hw: 54 },
            { top: 104, bottom: 200, hw: 82 },
            { top: 158, bottom: 264, hw: 108 },
            { top: 216, bottom: 330, hw: 134 },
            { top: 280, bottom: 396, hw: 160 }
        ];

        const LIGHT_COLORS = ["#ff4f60", "#ffe08a", "#64d9ff", "#ff9ad0", "#ffffff", "#8dff9a"];

        function tierPath(t, scallops) {

            const left = 200 - t.hw;
            const step = (t.hw * 2) / scallops;
            const midY = t.top + (t.bottom - t.top) * 0.68;

            let d = `M200 ${t.top} Q${200 - t.hw * 0.42} ${midY} ${left} ${t.bottom}`;

            for (let i = 0; i < scallops; i++) {
                const x1 = left + step * i + step / 2;
                const x2 = left + step * (i + 1);
                d += ` Q${x1} ${t.bottom + 13} ${x2} ${t.bottom}`;
            }

            d += ` Q${200 + t.hw * 0.42} ${midY} 200 ${t.top} Z`;

            return d;
        }

        function buildTree() {

            let tiersHTML = "";
            let garlandHTML = "";
            let bulbHTML = "";
            let ornHTML = "";
            let clips = "";
            let bulbIndex = 0;

            TIERS.forEach((t, i) => {

                const scallops = 4 + i;
                const d = tierPath(t, scallops);
                const left = 200 - t.hw;
                const step = (t.hw * 2) / scallops;

                clips += `<clipPath id="clip${i}"><path d="${d}"/></clipPath>`;

                /* snow tips */
                let snow = "";
                for (let k = 1; k < scallops; k++) {
                    snow += `<ellipse cx="${left + step * k}" cy="${t.bottom + 2}" rx="3.2" ry="2" fill="rgba(255,255,255,.85)"/>`;
                }

                tiersHTML += `
            <g class="tier" id="tier${i}">
                <path d="${d}" fill="url(#tierG)"/>
                <rect x="200" y="${t.top}" width="${t.hw + 2}" height="${t.bottom - t.top + 16}"
                      fill="rgba(0,0,0,.22)" clip-path="url(#clip${i})"/>
                <rect x="${left - 2}" y="${t.top}" width="${t.hw * 0.35}" height="${t.bottom - t.top + 16}"
                      fill="rgba(255,255,255,.07)" clip-path="url(#clip${i})"/>
                <path d="${d}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="1"/>
                ${snow}
            </g>`;

                /* garland + lights */
                const b = t.bottom;
                const P0 = { x: 200 - t.hw * 0.5, y: b - 30 };
                const P1 = { x: 200, y: b + 2 };
                const P2 = { x: 200 + t.hw * 0.5, y: b - 30 };

                garlandHTML += `<path class="garland" id="garland${i}" pathLength="1"
                         d="M${P0.x} ${P0.y} Q${P1.x} ${P1.y} ${P2.x} ${P2.y}"/>`;

                [0.08, 0.3, 0.5, 0.7, 0.92].forEach(tt => {
                    const x = (1 - tt) * (1 - tt) * P0.x + 2 * tt * (1 - tt) * P1.x + tt * tt * P2.x;
                    const y = (1 - tt) * (1 - tt) * P0.y + 2 * tt * (1 - tt) * P1.y + tt * tt * P2.y;
                    const c = LIGHT_COLORS[bulbIndex % LIGHT_COLORS.length];
                    bulbHTML += `<circle class="bulb" cx="${x.toFixed(1)}" cy="${(y + 3).toFixed(1)}" r="4.5"
                          fill="${c}" style="color:${c};--d:${(bulbIndex * 0.17).toFixed(2)}s"/>`;
                    bulbIndex++;
                });

                /* ornaments */
                const ornSets = {
                    1: [-0.28, 0.28],
                    2: [-0.4, 0, 0.4],
                    3: [-0.46, -0.16, 0.16, 0.46],
                    4: [-0.5, -0.22, 0.22, 0.5]
                };

                const kinds = ["ballRed", "ballGold", "ballSilver"];

                (ornSets[i] || []).forEach((off, k) => {
                    const x = 200 + t.hw * off;
                    const y = b - 56 + ((k % 2) ? 10 : 0);
                    const r = 6 + (i * 0.8);
                    const kind = kinds[(i + k) % 3];
                    ornHTML += `
                <g class="bulb orn">
                    <rect x="${x - 2}" y="${y - r - 3}" width="4" height="4" fill="#d9b14f"/>
                    <circle cx="${x}" cy="${y}" r="${r}" fill="url(#${kind})"/>
                    <circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.22}" fill="rgba(255,255,255,.8)"/>
                </g>`;
                });

            });

            document.getElementById("defs").insertAdjacentHTML("beforeend", clips);
            document.getElementById("tiers").innerHTML = tiersHTML;
            document.getElementById("garlands").innerHTML = garlandHTML;
            document.getElementById("bulbs").innerHTML = bulbHTML;
            document.getElementById("ornaments").innerHTML = ornHTML;

            /* STAR */

            const cx = 200, cy = 46, R = 26, r = 11;
            let pts = [];

            for (let i = 0; i < 10; i++) {
                const ang = -Math.PI / 2 + i * Math.PI / 5;
                const rad = i % 2 === 0 ? R : r;
                pts.push((cx + Math.cos(ang) * rad).toFixed(1) + "," + (cy + Math.sin(ang) * rad).toFixed(1));
            }

            let rays = "";

            for (let i = 0; i < 8; i++) {
                const ang = i * Math.PI / 4;
                rays += `<line class="star-ray"
                  x1="${(cx + Math.cos(ang) * 30).toFixed(1)}" y1="${(cy + Math.sin(ang) * 30).toFixed(1)}"
                  x2="${(cx + Math.cos(ang) * 40).toFixed(1)}" y2="${(cy + Math.sin(ang) * 40).toFixed(1)}"/>`;
            }

            /* the transparent circle gives the star a finger-sized tap area */
            document.getElementById("treeStar").innerHTML = `
        <circle class="star-hit" cx="${cx}" cy="${cy}" r="38" fill="transparent"/>
        ${rays}
        <polygon points="${pts.join(" ")}" fill="url(#starGold)"
                 stroke="#fff1bb" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="${cx}" cy="${cy}" r="4" fill="white"/>`;
        }

        buildTree();


        /* ============================================
           MAKE A WISH  (tap the star)
           ============================================ */

        const treeStar = document.getElementById("treeStar");
        const wishToast = document.getElementById("wishToast");

        const WISHES = [
            "Your wish has been sent to the North Pole ✨",
            "The elves heard you. Keep it a secret.",
            "Santa just added your wish to his list.",
            "Wish received. The stars will do the rest."
        ];

        let wishIndex = 0;
        let wishTimer = null;

        function makeWish() {

            const rect = treeStar.getBoundingClientRect();
            burst(rect.left + rect.width / 2, rect.top + rect.height / 2, 28);

            sfx.wish();

            treeStar.classList.remove("pop");
            void treeStar.getBoundingClientRect();
            treeStar.classList.add("pop");
            setTimeout(() => treeStar.classList.remove("pop"), 750);

            wishToast.textContent = WISHES[wishIndex % WISHES.length];
            wishIndex++;
            wishToast.classList.add("show");

            clearTimeout(wishTimer);
            wishTimer = setTimeout(() => wishToast.classList.remove("show"), 3600);
        }

        treeStar.addEventListener("click", makeWish);

        treeStar.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                makeWish();
            }
        });


        /* ============================================
           OPEN THE GIFTS  (tap a present)
           ============================================ */

        const giftOverlay = document.getElementById("giftOverlay");
        const giftTitle = document.getElementById("giftTitle");
        const giftBody = document.getElementById("giftBody");
        const giftClose = document.getElementById("giftClose");
        const hint = document.getElementById("hint");

        const opened = new Set();
        let lastGift = null;

        function giftCards() {

            const dear = recipient ? "Dear " + recipient + "," : "Dear friend,";

            return [
                {
                    title: "A little note for you",
                    body: dear + "\n\nAnother year is almost over, and I wanted to say thank you for being part of mine.\n\nI hope this Christmas brings you warmth, laughter, and the people you love close by.\n\nWith love,\nMajd"
                },
                {
                    title: "A Christmas rhyme",
                    body: "Snow is falling soft and slow,\nLights on every branch aglow,\nMay your home be filled with cheer\nAnd your heart with hope this year."
                },
                {
                    title: "A wish for the new year",
                    body: "May 2027 bring you good health, open doors, and more reasons to smile than you can count.\n\nMay the people you love always find their way to your table."
                }
            ];
        }

        function showCard(i) {

            const card = giftCards()[i];

            giftTitle.textContent = card.title;
            giftBody.textContent = card.body;

            giftOverlay.classList.add("show");
            giftOverlay.setAttribute("aria-hidden", "false");

            setTimeout(() => giftClose.focus(), 50);
        }

        function closeCard() {

            if (!giftOverlay.classList.contains("show")) return;

            giftOverlay.classList.remove("show");
            giftOverlay.setAttribute("aria-hidden", "true");
            sfx.close();

            if (lastGift) lastGift.focus({ preventScroll: true });
        }

        function openGift(el) {

            if (el.classList.contains("open")) return;
            const i = Number(el.dataset.gift);

            el.classList.add("open");
            opened.add(i);
            lastGift = el;

            const box = el.getBoundingClientRect();
            burst(box.left + box.width / 2, box.top + box.height * 0.35, 18);

            sfx.gift();

            setTimeout(() => showCard(i), 700);

            if (opened.size === 3) {
                hint.textContent = "ALL THREE GIFTS OPENED. MERRY CHRISTMAS ✨";
            }
        }

        document.querySelectorAll(".gift").forEach(el => {

            el.addEventListener("click", () => openGift(el));

            el.addEventListener("keydown", e => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openGift(el);
                }
            });

        });

        giftClose.addEventListener("click", closeCard);

        giftOverlay.addEventListener("click", e => {
            if (e.target === giftOverlay) closeCard();
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape") closeCard();
        });


        /* ============================================
           ANIMATION TIMELINE (about 8 seconds total)
           ============================================ */

        function schedule(callback, delay) {
            setTimeout(callback, delay);
        }

        function show(id) {
            const el = document.getElementById(id);
            if (el) el.classList.add("show");
        }

        function fade(id) {
            const el = document.getElementById(id);
            if (el) el.classList.add("fade-in");
        }

        /* ==========================================
           SANTA'S MAGICAL FLY-BY
           ========================================== */

        function launchSanta() {

            const santa = document.getElementById("santaFlyby");

            if (!santa) return;

            /* Restart the animation if necessary */
            santa.classList.remove("fly");

            void santa.offsetWidth;

            santa.classList.add("fly");

        }

        function formTree() {

            if (started) return;
            started = true;

            schedule(() => fade("eyebrow"), 200);
            schedule(() => fade("title"), 600);
            schedule(() => fade("intro"), 1200);

            schedule(() => { fade("treeWrapper"); show("glow"); show("trunk"); }, 1500);

            /* tiers grow from top to bottom, each with a rising note */
            TIERS.forEach((t, i) => {
                schedule(() => { show("tier" + i); sfx.tier(i); }, 2000 + i * 420);
            });

            /* the star is placed on top once the tree is built */
            schedule(() => { show("treeStar"); sfx.star(); }, 3850);

            /* garlands */
            TIERS.forEach((t, i) => {
                schedule(() => show("garland" + i), 4000 + i * 150);
            });

            /* lights, one after another */
            schedule(() => {
                sfx.lights();
                document.querySelectorAll("#bulbs .bulb").forEach((bulb, index) => {
                    schedule(() => bulb.classList.add("show"), index * 70);
                });
            }, 4500);

            /* ornaments pop in */
            schedule(() => {
                document.querySelectorAll("#ornaments .bulb").forEach((orn, index) => {
                    schedule(() => { orn.classList.add("show"); sfx.orn(); }, index * 110);
                });
            }, 5200);

            schedule(() => show("gifts"), 5600);

            schedule(() => fade("signature"), 6400);
            schedule(() => fade("footer"), 7200);
            schedule(() => fade("hint"), 7900);

            /* Santa makes his first appearance after the tree is formed */
            schedule(() => {
                launchSanta();

                /* Santa returns every 42 seconds */
                if (!santaInterval) {
                    santaInterval = setInterval(launchSanta, 42000);
                }

            }, 9000);
        }


        /* MUSIC HELPERS */

        function setMusicPlaying() {
            musicButton.innerHTML = "♫ &nbsp; PAUSE MUSIC";
            musicStatus.textContent = "NOW PLAYING · LAST CHRISTMAS";
        }

        function setMusicStopped(message) {
            musicButton.innerHTML = "♫ &nbsp; PLAY MUSIC";
            musicStatus.textContent = message;
        }


        /* START EXPERIENCE */

        async function startExperience() {

            /* animation always starts, even if the music fails */
            startScreen.classList.add("hidden");
            sfx.ensure();
            formTree();

            try {
                music.currentTime = 0;
                await music.play();
                setMusicPlaying();
            } catch (error) {
                console.warn("Music could not be played:", error);
                setMusicStopped("MUSIC UNAVAILABLE · CHECK last-christmas-clip.mp3");
            }

        }

        startButton.addEventListener("click", startExperience);


        /* AUTOMATIC PLAY ATTEMPT */

        window.addEventListener("load", async () => {

            try {
                await music.play();
                startScreen.classList.add("hidden");
                setMusicPlaying();
                sfx.ensure();
                formTree();
            } catch (error) {
                startScreen.classList.remove("hidden");
            }

        });


        /* MUSIC BUTTON */

        musicButton.addEventListener("click", async () => {

            if (music.paused) {
                try {
                    await music.play();
                    setMusicPlaying();
                } catch (error) {
                    musicStatus.textContent = "UNABLE TO PLAY MUSIC";
                }
            } else {
                music.pause();
                setMusicStopped("MUSIC PAUSED");
            }

        });

        music.addEventListener("ended", () => setMusicStopped("MERRY CHRISTMAS ✨"));

        music.addEventListener("error", () => {
            musicStatus.textContent = "PLEASE CHECK YOUR MUSIC FILE";
        }, true);

        /* Christmas extras. Add before </body>, AFTER the page's own <script>. */
        (() => {
            // Paste your Formspree form address here
            const FORM_URL = "https://formspree.io/f/mqpbgkoo";
            const $ = id => document.getElementById(id);
            const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);

            document.head.appendChild(make("style", {
                textContent: `
.sky{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.aurora{position:absolute;top:-20%;left:-20%;width:140%;height:55%;filter:blur(55px);opacity:.45;
 background:radial-gradient(ellipse at 25% 60%,#35d6a0 0,transparent 45%),radial-gradient(ellipse at 68% 45%,#5a7dff 0,transparent 42%),radial-gradient(ellipse at 48% 70%,#b56bd8 0,transparent 30%);
 animation:drift 14s ease-in-out infinite alternate}
@keyframes drift{to{transform:translateX(9%) skewX(-10deg)}}
.moon{position:absolute;top:6%;right:8%;width:64px;height:64px;border-radius:50%;background:#fff4cf;box-shadow:inset -14px -6px 0 #ead9a5,0 0 50px rgba(255,238,180,.55)}
.hills{position:absolute;bottom:0;width:100%;height:22vh;opacity:.3}
h1.fade-in{background:linear-gradient(100deg,#e3b44a 30%,#fff8dc 50%,#e3b44a 70%) 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 0 16px rgba(255,210,120,.4));padding:0 .25em;animation:fadeIn 1.1s ease forwards,shine 7s linear infinite}
@keyframes shine{to{background-position:-250% 0}}
.count{position:fixed;right:10px;top:10px;z-index:6;display:flex;gap:6px;align-items:center;color:var(--gold);letter-spacing:1px}
.count div{width:46px;padding:5px 0;border-radius:24px 24px 8px 8px;border:1px solid rgba(248,217,139,.35);background:rgba(6,22,18,.85)}
.count b{display:block;font-size:14px;font-variant-numeric:tabular-nums}.count span{font-size:7px;color:#b9ccbf}
@media(max-width:480px){.count{flex-direction:column;gap:4px}}
.tools{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-top:20px;max-width:520px}
.tools button,.panel button{padding:11px 18px;border-radius:30px;border:1px solid rgba(248,217,139,.45);background:rgba(255,255,255,.06);color:var(--gold);font:500 11px Montserrat,sans-serif;cursor:pointer}
.tools button:hover,.panel button:hover{background:var(--gold);color:#071b19}
.panel{display:none;gap:8px;margin-top:12px;width:min(420px,100%);flex-wrap:wrap;justify-content:center}
.panel.open{display:flex}
.panel input{flex:1;min-width:200px;padding:11px 16px;border-radius:30px;border:1px solid rgba(248,217,139,.45);background:#0a221c;color:#fff;font:13px Montserrat,sans-serif}
.mine{cursor:pointer}
/* Community wish ornaments */
.wish-ornament{cursor:pointer;transform-box:fill-box;transform-origin:50% 0%;animation:wishSway 3.8s ease-in-out infinite}
.wish-ornament:nth-child(even){animation-delay:-1.7s;animation-duration:4.4s}
.wish-ornament:focus{outline:none;filter:drop-shadow(0 0 5px #fff2b5)}
.wish-name-tag{pointer-events:none}
@keyframes wishSway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.wish-modal{position:fixed;inset:0;z-index:10020;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.72);backdrop-filter:blur(7px)}
.wish-modal.open{display:flex}
.wish-modal-card{width:min(390px,100%);padding:28px 24px;border:1px solid rgba(248,217,139,.55);border-radius:22px;background:linear-gradient(145deg,#123b2d,#071b19);box-shadow:0 20px 70px #0009;text-align:center}
.wish-modal-card .wish-from{color:#f8d98b;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:13px}
.wish-modal-card .wish-message{color:#fff8e8;font:20px/1.55 'Great Vibes',cursive;overflow-wrap:anywhere;margin-bottom:20px}
.wish-modal-card button{margin:4px;padding:10px 17px;border-radius:24px;border:1px solid rgba(248,217,139,.5);background:rgba(255,255,255,.06);color:#f8d98b;font:500 10px Montserrat,sans-serif;cursor:pointer}
.wish-modal-card button.danger{border-color:rgba(255,110,120,.7);color:#ff9ba5}
.admin-status{width:100%;text-align:center;color:#b9ccbf;font-size:9px;letter-spacing:1px;margin-top:13px}
@media(prefers-reduced-motion:reduce){.wish-ornament{animation:none}}
` }));

            /* Night sky */
            const sky = make("div", {
                className: "sky", innerHTML: `
<div class="aurora"></div><div class="moon"></div>
<svg class="hills" viewBox="0 0 1000 200" preserveAspectRatio="none">
<path d="M0 110Q180 30 390 120T760 90T1000 100V200H0Z" fill="#8fb8b0"/>
<path d="M0 160Q250 90 520 160T1000 140V200H0Z" fill="#eef7f4"/></svg>` });
            sky.setAttribute("aria-hidden", "true");
            document.body.prepend(sky);

            /* Countdown */
            const count = make("div", { className: "count" });
            $("intro").after(count);
            function tick() {
                const now = new Date();
                if (now.getMonth() === 11 && now.getDate() === 25) {
                    count.textContent = "Today is Christmas Day 🎄";
                    return;
                }
                let target = new Date(now.getFullYear(), 11, 25);
                if (now > target) target = new Date(now.getFullYear() + 1, 11, 25);
                const s = Math.floor((target - now) / 1000);
                count.innerHTML = [[s / 86400, "days"], [s / 3600 % 24, "hours"], [s / 60 % 60, "min"], [s % 60, "sec"]]
                    .map(([v, l]) => `<div><b>${Math.floor(v)}</b><span>${l}</span></div>`).join("");
            }
            tick();
            setInterval(tick, 1000);

            /* Toolbar */
            const tools = make("div", { className: "tools" });
            const panel = make("div", { className: "panel" });
            $("musicButton").before(tools, panel);
            const button = (parent, label, action) => {
                const b = make("button", { type: "button", textContent: label, onclick: action });
                parent.appendChild(b);
                return b;
            };

            function toast(text) {
                clearTimeout(wishTimer);
                wishToast.textContent = text;
                wishToast.classList.add("show");
                wishTimer = setTimeout(() => wishToast.classList.remove("show"), 3600);
            }

            function openPanel(placeholder, label, submit) {
                panel.innerHTML = "";
                const input = make("input", { placeholder, maxLength: 60 });
                input.setAttribute("aria-label", placeholder);
                const go = () => { const v = input.value.trim(); if (v) submit(v, input); };
                input.onkeydown = e => { if (e.key === "Enter") go(); };
                panel.appendChild(input);
                button(panel, label, go);
                panel.classList.add("open");
                input.focus();
            }

            /* Shared wishes: Supabase stores them for every visitor. */
            const SUPABASE_URL = "https://hljrcyoymzsyhlkkgsdp.supabase.co";
            const SUPABASE_ANON_KEY = "sb_publishable_dnQPOZw5sEOn9gOGHOxStw_79Pn6v2u";
            const supabaseConfigured = SUPABASE_URL.startsWith("https://") &&
                !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
            const db = supabaseConfigured && window.supabase
                ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
                : null;

const SPOTS = [[200, 122], [176, 178], [226, 232], [160, 296], [240, 356], [130, 368], [263, 296]];
let page = 0;
            let wishes = [];
            let adminUser = null;
            let activeWish = null;
            const svgNS = "http://www.w3.org/2000/svg";
            const wishLayer = document.createElementNS(svgNS, "g");
            wishLayer.setAttribute("id", "communityWishLayer");
            $("ornaments").appendChild(wishLayer);

            const wishModal = make("div", { className: "wish-modal" });
            wishModal.innerHTML = `<div class="wish-modal-card" role="dialog" aria-modal="true" aria-labelledby="wishFrom"><div class="wish-from" id="wishFrom"></div><div class="wish-message" id="wishMessage"></div><div class="wish-modal-actions"></div></div>`;
            document.body.appendChild(wishModal);
            const adminStatus = make("div", { className: "admin-status", textContent: "WISHES ARE SHARED WITH EVERYONE" });
            panel.after(adminStatus);

            function showWish(wish) {
                activeWish = wish;
                $("wishFrom").textContent = "A wish from " + (wish.name || "A friend");
                $("wishMessage").textContent = wish.wish || "";
                const actions = wishModal.querySelector(".wish-modal-actions");
                actions.innerHTML = "";
                if (adminUser) {
                    const del = make("button", { className: "danger", textContent: "DELETE WISH" });
                    del.onclick = () => deleteWish(wish);
                    actions.appendChild(del);
                }
                const close = make("button", { textContent: "CLOSE" });
                close.onclick = closeWish;
                actions.appendChild(close);
                wishModal.classList.add("open");
            }
            function closeWish() { wishModal.classList.remove("open"); activeWish = null; }

            function drawWishes() {
    wishLayer.innerHTML = "";
    const pages = Math.max(1, Math.ceil(wishes.length / SPOTS.length));
    page %= pages;
    const colors = ["#b8243c", "#1f7a55", "#2f5f9e", "#8a4a9e"];

    wishes.slice(page * SPOTS.length, (page + 1) * SPOTS.length).forEach((wish, i) => {
        const [x, y] = SPOTS[i];
        const name = String(wish.name || "Friend").trim();
        const initial = Array.from(name)[0] || "✦";
        const group = document.createElementNS(svgNS, "g");
        group.setAttribute("class", "mine wish-ornament");
        group.setAttribute("tabindex", "0");
        group.setAttribute("role", "button");
        group.setAttribute("aria-label", "Read the wish from " + name);
        /* a small gift tag on a gold thread, marked with the sender's initial */
        group.innerHTML = `<title>${escapeSvg(name)}</title>
<path d="M${x} ${y - 24}V${y - 13}" stroke="#f1ce7b" stroke-width="1.2"/>
<path d="M${x - 12} ${y - 6}L${x} ${y - 16}L${x + 12} ${y - 6}V${y + 15}Q${x + 12} ${y + 18} ${x + 9} ${y + 18}H${x - 9}Q${x - 12} ${y + 18} ${x - 12} ${y + 15}Z"
 fill="${colors[(page * SPOTS.length + i) % colors.length]}" stroke="#f8d98b" stroke-width="1.5"/>
<circle cx="${x}" cy="${y - 8}" r="2.2" fill="#061612" stroke="#f8d98b"/>
<text x="${x}" y="${y + 11}" text-anchor="middle" font-family="'Great Vibes',cursive" font-size="17" fill="#fff4cf">${escapeSvg(initial)}</text>`;
        group.addEventListener("click", () => showWish(wish));
        group.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showWish(wish); }
        });
        wishLayer.appendChild(group);
    });
}

/* show the next group of wishes every 8 seconds */
setInterval(() => {
    if (wishes.length <= SPOTS.length || wishModal.classList.contains("open") || wishLayer.matches(":hover, :focus-within")) return;
    page++;
    drawWishes();
}, 8000);

function showAllWishes() {
    if (!wishes.length) return toast("No wishes yet. Hang the first one.");
    showWish(wishes[0]);
    $("wishFrom").textContent = wishes.length + " wishes on the tree";
    const list = $("wishMessage");
    list.textContent = "";
    list.style.cssText = "max-height:50vh;overflow-y:auto";
    wishes.forEach(w => {
        const row = make("button", { type: "button", textContent: (w.name || "A friend") + ": " + w.wish });
        row.style.cssText = "display:block;width:100%;margin:6px 0;text-align:left";
        row.onclick = () => { list.style.cssText = ""; showWish(w); };
        list.appendChild(row);
    });
    const close = make("button", { type: "button", textContent: "CLOSE", onclick: () => { list.style.cssText = ""; closeWish(); } });
    wishModal.querySelector(".wish-modal-actions").replaceChildren(close);
}
            function escapeSvg(value) {
                return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
            }

            async function loadWishes() {
                if (!db) {
                    adminStatus.textContent = "CONNECT SUPABASE TO ENABLE SHARED WISHES";
                    try {
                        const cached = JSON.parse(localStorage.getItem("xmas-wishes-v2") || "[]");
                        if (Array.isArray(cached)) wishes = cached.slice(0, 200);
                    } catch (e) { }
                    drawWishes();
                    return;
                }
                let result;
                try {
                    result = await db.from("christmas_wishes").select("id,name,wish,created_at")
                        .order("created_at", { ascending: false }).limit(200);
                } catch (networkError) {
                    console.error("Could not reach Supabase:", networkError);
                    adminStatus.textContent = "WISHES COULD NOT LOAD — CHECK YOUR CONNECTION";
                    drawWishes();
                    return;
                }
                const { data, error } = result;
                if (error) {
                    console.error("Could not load Christmas wishes:", error);
                    adminStatus.textContent = "COULD NOT LOAD SHARED WISHES — CHECK SUPABASE SETUP";
                    return;
                }
                wishes = data || [];
                drawWishes();
                adminStatus.textContent = adminUser ? "ADMIN MODE ON · YOU CAN DELETE WISHES" : "WISHES ARE SHARED WITH EVERYONE";
            }

            async function syncAdminState() {
                if (!db) return;
                const { data } = await db.auth.getSession();
                const user = data?.session?.user;
                const check = user ? await db.rpc("is_admin") : null;
                adminUser = check?.data === true ? user : null;
                adminButton.textContent = adminUser ? "🔐 Admin: ON (Log out)" : "🔐 Admin login";
                adminStatus.textContent = adminUser ? "ADMIN MODE ON · OPEN A WISH TO DELETE IT" : "WISHES ARE SHARED WITH EVERYONE";
                drawWishes();
            }

            async function deleteWish(wish) {
                if (!db || !adminUser || !wish?.id) return toast("Admin login is required to delete wishes.");
                if (!confirm(`Delete the wish from ${wish.name || "this visitor"}? This removes it for everyone.`)) return;
                const { data, error } = await db.from("christmas_wishes").delete().eq("id", wish.id).select();
                if (error || !data.length) {
                    console.error("Wish deletion failed:", error);
                    return toast("Could not delete this wish. Check the admin policy.");
                }
                closeWish();
                toast("Wish deleted for everyone.");
                await loadWishes();
            }

            const adminButton = button(tools, "🔐 Admin login", async () => {
                if (!db) return toast("Add your Supabase URL and anon key in the code first.");
                if (adminUser) {
                    await db.auth.signOut();
                    adminUser = null;
                    await syncAdminState();
                    return toast("Admin logged out.");
                }
                panel.innerHTML = "";
                const email = make("input", { type: "email", placeholder: "Admin email", autocomplete: "username" });
                const password = make("input", { type: "password", placeholder: "Admin password", autocomplete: "current-password" });
                const loginAction = async () => {
                    const { error } = await db.auth.signInWithPassword({ email: email.value.trim(), password: password.value });
                    if (error) return toast("Login failed: " + error.message);
                    const { data: isAdmin } = await db.rpc("is_admin");
                    if (isAdmin !== true) {
                        await db.auth.signOut();
                        return toast("That account is not the configured admin.");
                    }
                    panel.classList.remove("open");
                    await syncAdminState();
                    toast("Admin mode enabled. Open a wish to delete it.");
                };
                panel.append(email, password);
                const login = button(panel, "Log in", loginAction);
                panel.classList.add("open");
                email.focus();
                password.onkeydown = e => { if (e.key === "Enter") login.click(); };
            });

            wishModal.addEventListener("click", e => { if (e.target === wishModal) closeWish(); });
            document.addEventListener("keydown", e => { if (e.key === "Escape") closeWish(); });

            button(tools, "💌 Hang a wish", async () => {
                if (!db) return toast("The shared wish board is not connected yet. Finish the Supabase setup first.");
                if (wishes.length >= 200) return toast("The tree is full of wishes ✨");
                openPanel("Write your wish", "Hang it on the tree", async text => {
                    const who = nameBox.value.trim().slice(0, 30);
                    text = String(text || "").trim().slice(0, 60);
                    if (!who) { toast("Please enter your name."); return nameBox.focus(); }
                    if (!text) { toast("Please write a wish first."); return; }
                    const submitButton = panel.querySelector("button");
                    if (submitButton) { submitButton.disabled = true; submitButton.textContent = "Sending…"; }
                    const { data, error } = await db.from("christmas_wishes").insert({ name: who, wish: text }).select("id,name,wish,created_at").single();
                    if (error) {
                        console.error("Could not save Christmas wish:", error);
                        if (submitButton) { submitButton.disabled = false; submitButton.textContent = "Hang it on the tree"; }
                        return toast("Your wish could not be saved. Please try again.");
                    }
wishes.unshift(data);
page = 0;
                    drawWishes();
                    panel.classList.remove("open");
                    try { localStorage.setItem("xmas-wishes-v2", JSON.stringify(wishes)); } catch (e) { }
                    sfx.wish();
                    toast("Your wish is now hanging on the tree for everyone to see!");
                    // Keep Formspree email notifications. Supabase is the shared public wish board.
                    if (FORM_URL) fetch(FORM_URL, {
                        method: "POST",
                        headers: { "Content-Type": "application/json", Accept: "application/json" },
                        body: JSON.stringify({ name: who, wish: text, openedLinkFor: recipient })
                    }).then(r => { if (!r.ok) throw new Error(); })
                        .catch(() => toast("Your wish is on the tree, but the email notification could not be sent."));
                });
                const nameBox = make("input", { placeholder: "Your name", value: recipient, maxLength: 30 });
                nameBox.setAttribute("aria-label", "Your name");
                panel.prepend(nameBox);
            });

            loadWishes().then(syncAdminState);
            if (db) db.auth.onAuthStateChange(() => setTimeout(syncAdminState, 0));

            button(tools, "📜 Read all wishes", showAllWishes);

            /* Personal greeting link */
            button(tools, "🎁 Send to a friend", () => {
                openPanel("Friend’s name", "Copy link", async (name, input) => {
                    const url = new URL(location.href);
                    url.searchParams.set("to", name.slice(0, 30));
                    try {
                        await navigator.clipboard.writeText(url.href);
                        toast(url.protocol === "file:" ? "Copied. Upload the page online so friends can open it." : "Link copied ✨");
                    } catch (e) {
                        input.value = url.href;
                        input.removeAttribute("maxlength");
                        input.select();
                        toast("Copy the link from the box");
                    }
                });
            });

            /* Snowstorm and fireworks */
            let storming = false;
            button(tools, "❄️ Snowstorm", () => {
                if (storming) return;
                storming = true;
                const timer = setInterval(createSnow, 25);
                setTimeout(() => { clearInterval(timer); storming = false; }, 6000);
            });

            button(tools, "🎆 Fireworks", () => {
                for (let i = 0; i < 9; i++) {
                    setTimeout(() => {
                        burst(innerWidth * (.1 + Math.random() * .8), innerHeight * (.1 + Math.random() * .5), 34);
                        sfx.orn();
                    }, i * 280);
                }
            });

            button(tools, "🛷 Call Santa", launchSanta);

            /* Sparkle where you tap the background */
            document.addEventListener("click", e => {
                if (!e.target.closest("button,input,.gift,.tree-star,.mine,.gift-overlay,.start-screen")) burst(e.clientX, e.clientY, 7);
            });
        })();

/* ===== Additional original page script ===== */
(() => {
                // Hide admin login from visitors (open your link with ?admin to see it)
                if (!new URLSearchParams(location.search).has("admin")) {
                    document.querySelectorAll(".tools button").forEach(b => {
                        if (b.textContent.includes("Admin")) b.style.display = "none";
                    });
                }

                // Labels
                const label = (parent, x, y, words) => {
                    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
                    Object.entries({ x, y, fill: "#fff4cf", "font-size": 15, "font-weight": 600, "text-anchor": "middle" })
                        .forEach(([k, v]) => t.setAttribute(k, v));
                    t.textContent = words;
                    parent.appendChild(t);
                    return t;
                };
                const gifts = document.getElementById("gifts");
                label(gifts, 93, 450, "Tap me!");
                label(gifts, 307, 450, "Tap me!");
                label(gifts.parentNode, 315, 50, "👈 Make a wish").id = "starLabel";
            })();
