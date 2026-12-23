(() => {
    // Put your pictures in a "photos" folder and list their exact names here
const PHOTOS = [
    "photos/9.jpeg",
    "photos/2.jpeg",
    "photos/8.jpeg",
    "photos/4.jpeg",
    "photos/14.jpeg",
    "photos/3.jpeg",
    "photos/6.jpeg",
    "photos/1.jpeg",
    "photos/5.jpeg",
    "photos/11.jpeg",
    "photos/13.jpeg",
    "photos/12.jpeg",
    "photos/7.jpeg",
    "photos/10.jpeg"
];

    const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);

    document.head.appendChild(make("style", { textContent: `
.gal-open{position:fixed;left:10px;top:50%;transform:translateY(-50%);z-index:7;width:74px;height:74px;padding:3px;border:0;border-radius:50%;background:conic-gradient(#f8d98b,#d42b42,#f8d98b,#2a9d6a,#f8d98b);box-shadow:0 0 18px #f8d98b88;cursor:pointer;animation:galPulse 2s ease-in-out infinite}
.gal-open img{display:block;width:100%;height:100%;border-radius:50%;object-fit:cover;border:2px solid #061612}
.gal-open span{position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);width:76px;font:400 14px/1.15 'Great Vibes',cursive;color:#f8d98b;text-shadow:0 1px 4px #000,0 0 8px #000}
@keyframes galPulse{50%{box-shadow:0 0 30px #f8d98b;transform:translateY(-50%) scale(1.08)}}
@media(max-width:480px){.gal-open{left:6px;width:60px;height:60px}.gal-open span{font-size:12px}}
@media(prefers-reduced-motion:reduce){.gal-open{animation:none}}
.gal{position:fixed;inset:0;z-index:10030;margin:0;width:100%;height:100%;max-width:none;max-height:none;border:0;padding:12px;background:#030c0af5;color:#f8d98b}
.gal[open]{display:flex;flex-direction:column;gap:10px}
.gal-track{flex:1;min-height:0;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.gal-track img{flex:0 0 100%;width:100%;height:100%;object-fit:contain;scroll-snap-align:center}
.gal-bar{display:flex;justify-content:center;align-items:center;gap:16px}
.gal button:not(.gal-thumb){min-width:44px;height:44px;border-radius:30px;border:1px solid #f8d98b80;background:none;color:inherit;font-size:18px;cursor:pointer}
.gal-thumbs{display:flex;gap:6px;overflow-x:auto;flex-shrink:0}
.gal-thumb{flex:0 0 56px;height:56px;padding:0;border:2px solid transparent;border-radius:8px;overflow:hidden;background:none;opacity:.5;cursor:pointer}
.gal-thumb.on{border-color:#f8d98b;opacity:1}
.gal-thumb img{width:100%;height:100%;object-fit:cover}
` }));

    const gal = make("dialog", { className: "gal" });
    const track = make("div", { className: "gal-track" });
    const bar = make("div", { className: "gal-bar" });
    const thumbs = make("div", { className: "gal-thumbs" });
    const counter = make("span");
    let current = 0;

    const go = i => {
        const n = (i + PHOTOS.length) % PHOTOS.length;
        track.scrollTo({ left: n * track.clientWidth, behavior: "smooth" });
    };
    const mark = i => {
        current = i;
        counter.textContent = `${i + 1} / ${PHOTOS.length}`;
        [...thumbs.children].forEach((t, k) => t.classList.toggle("on", k === i));
        thumbs.children[i]?.scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    const btn = (label, name, action) => {
        const b = make("button", { type: "button", textContent: label, onclick: action });
        b.setAttribute("aria-label", name);
        return b;
    };

    PHOTOS.forEach((src, i) => {
        track.appendChild(make("img", { src, alt: `Photo ${i + 1}`, loading: "lazy" }));
        const t = btn("", `Show photo ${i + 1}`, () => go(i));
        t.className = "gal-thumb";
        t.appendChild(make("img", { src, alt: "", loading: "lazy" }));
        thumbs.appendChild(t);
    });

    bar.append(btn("‹", "Previous photo", () => go(current - 1)), counter,
        btn("›", "Next photo", () => go(current + 1)), btn("✕", "Close gallery", () => gal.close()));
    gal.append(track, bar, thumbs);

    // stop taps inside the gallery from triggering the page's background sparkles
    gal.addEventListener("click", e => e.stopPropagation());
    gal.addEventListener("keydown", e => {
        if (e.key === "ArrowLeft") go(current - 1);
        if (e.key === "ArrowRight") go(current + 1);
    });
    track.addEventListener("scroll", () => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (i !== current && PHOTOS[i]) mark(i);
    });

    const open = btn("", "Open photo gallery", e => {
        e.stopPropagation();
        gal.showModal();
        mark(current);
        track.scrollLeft = current * track.clientWidth;
    });
    open.className = "gal-open";
    open.appendChild(make("img", { src: PHOTOS[0], alt: "" }));
    open.appendChild(make("span", { textContent: "Tap for memories" }));
    document.body.append(open, gal);
})();