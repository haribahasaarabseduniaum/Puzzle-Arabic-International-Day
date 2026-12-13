const puzzle = document.getElementById("puzzle");
const leftTray = document.getElementById("left-pieces");
const rightTray = document.getElementById("right-pieces");

const SIZE = 3;
const W = 100;
const H = 133.333;
const TAB = 13;

let draggedPiece = null;
let puzzleFinished = false;

const horizontal = {};
const vertical = {};

function randomEdge(map, key) {
    if (!(key in map)) {
        map[key] = Math.random() < 0.5 ? 1 : -1;
    }
    return map[key];
}

// Satu geometri untuk kepingan dan slot panduan
function makePath(row, col) {
    const top = row === 0 ? 0 : -randomEdge(horizontal, `${row}-${col}`);
    const right = col === 2 ? 0 : randomEdge(vertical, `${row}-${col + 1}`);
    const bottom = row === 2 ? 0 : randomEdge(horizontal, `${row + 1}-${col}`);
    const left = col === 0 ? 0 : -randomEdge(vertical, `${row}-${col}`);

    let d = `M 0 0`;

    // Bahagian atas
    if (top === 0) {
        d += ` L 100 0`;
    } else {
        d += ` L 35 0
        C 35 0 38 ${-top * TAB} 50 ${-top * TAB}
        C 62 ${-top * TAB} 65 0 65 0
        L 100 0`;
    }

    // Bahagian kanan
    if (right === 0) {
        d += ` L 100 ${H}`;
    } else {
        d += ` L 100 45
        C 100 45 ${100 + right * TAB} 49 ${100 + right * TAB} 66.5
        C ${100 + right * TAB} 84 100 88 100 88
        L 100 ${H}`;
    }

    // Bahagian bawah
    if (bottom === 0) {
        d += ` L 0 ${H}`;
    } else {
        d += ` L 65 ${H}
        C 65 ${H} 62 ${H + bottom * TAB} 50 ${H + bottom * TAB}
        C 38 ${H + bottom * TAB} 35 ${H} 35 ${H}
        L 0 ${H}`;
    }

    // Bahagian kiri
    if (left === 0) {
        d += ` L 0 0 Z`;
    } else {
        d += ` L 0 88
        C 0 88 ${-left * TAB} 84 ${-left * TAB} 66.5
        C ${-left * TAB} 49 0 45 0 45
        L 0 0 Z`;
    }

    return d;
}

function makeSVG(number, guide = false) {
    const row = Math.floor(number / SIZE);
    const col = number % SIZE;

    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");

    svg.setAttribute("viewBox", "-13 -13 126 159.333");
    svg.setAttribute("preserveAspectRatio", "none");

    const pathData = makePath(row, col);

    if (guide) {
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", pathData);
        path.setAttribute("fill", "rgba(181,139,65,0.10)");
        path.setAttribute("stroke", "#b58b43");
        path.setAttribute("stroke-width", "1.5");
        path.setAttribute("stroke-dasharray", "3 2");
        svg.appendChild(path);
        return svg;
    }

    const defs = document.createElementNS(ns, "defs");
    const clip = document.createElementNS(ns, "clipPath");
    const id = `piece-clip-${number}`;

    clip.setAttribute("id", id);

    const shape = document.createElementNS(ns, "path");
    shape.setAttribute("d", pathData);

    clip.appendChild(shape);
    defs.appendChild(clip);

    const image = document.createElementNS(ns, "image");
    image.setAttribute("href", "poster.jpeg");
    image.setAttribute("x", -col * W);
    image.setAttribute("y", -row * H);
    image.setAttribute("width", 300);
    image.setAttribute("height", H * 3);
    image.setAttribute("preserveAspectRatio", "none");
    image.setAttribute("clip-path", `url(#${id})`);

    svg.appendChild(defs);
    svg.appendChild(image);

    return svg;
}

function createPuzzle() {
    puzzle.innerHTML = "";
    leftTray.innerHTML = "";
    rightTray.innerHTML = "";

    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8]
        .sort(() => Math.random() - 0.5);

    // Slot panduan
    for (let i = 0; i < 9; i++) {
        const slot = document.createElement("div");
        slot.className = "slot";
        slot.dataset.slot = i;

        const guide = makeSVG(i, true);
        guide.classList.add("guide-shape");

        slot.appendChild(guide);
        puzzle.appendChild(slot);
    }

    // Kepingan dibahagikan kepada kiri dan kanan
order.forEach((number, index) => {
    const piece = document.createElement("div");
    piece.className = "piece loose-piece";
    piece.dataset.number = number;

    piece.appendChild(makeSVG(number));
    piece.addEventListener("pointerdown", startDrag);

    if (index < 5) {
        leftTray.appendChild(piece);
    } else {
        rightTray.appendChild(piece);
    }
});
}

function startDrag(e) {
    if (puzzleFinished) return;

    e.preventDefault();

    const piece = this;
    const rect = piece.getBoundingClientRect();

    piece.dataset.offsetX = e.clientX - rect.left;
    piece.dataset.offsetY = e.clientY - rect.top;

    piece.style.width = `${rect.width}px`;
    piece.style.height = `${rect.height}px`;
    piece.style.position = "fixed";
    piece.style.left = `${rect.left}px`;
    piece.style.top = `${rect.top}px`;
    piece.style.zIndex = "1000";
    piece.style.margin = "0";

    draggedPiece = piece;
    document.body.appendChild(piece);

    piece.setPointerCapture(e.pointerId);
    piece.onpointermove = moveDrag;
    piece.onpointerup = endDrag;
    piece.onpointercancel = endDrag;
}

function moveDrag(e) {
    if (!draggedPiece) return;

    draggedPiece.style.left =
        `${e.clientX - Number(draggedPiece.dataset.offsetX)}px`;

    draggedPiece.style.top =
        `${e.clientY - Number(draggedPiece.dataset.offsetY)}px`;
}

function endDrag() {
    if (!draggedPiece) return;

    const piece = draggedPiece;
    const number = Number(piece.dataset.number);

    const target = puzzle.querySelector(
        `.slot[data-slot="${number}"]`
    );

    const pieceRect = piece.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const x = pieceRect.left + pieceRect.width / 2;
    const y = pieceRect.top + pieceRect.height / 2;

    const correct =
        x >= targetRect.left &&
        x <= targetRect.right &&
        y >= targetRect.top &&
        y <= targetRect.bottom;

    piece.onpointermove = null;
    piece.onpointerup = null;
    piece.onpointercancel = null;

    if (correct) {
        target.appendChild(piece);
        piece.className = "piece placed-piece";
        piece.removeAttribute("style");

        const svg = piece.querySelector("svg");
        svg.style.position = "absolute";
        svg.style.width = "126%";
        svg.style.height = "119%";
        svg.style.left = "-13%";
        svg.style.top = "-8.2%";
        svg.style.overflow = "visible";

        checkPuzzle();
    } else {
    const originalTray = Number(piece.dataset.number) < 5
        ? leftTray
        : rightTray;

    originalTray.appendChild(piece);
    piece.className = "piece loose-piece";
    piece.removeAttribute("style");
}

    draggedPiece = null;
}

function checkPuzzle() {
    const completed = [...puzzle.children].every(slot =>
        slot.querySelector(".placed-piece")
    );

    if (!completed || puzzleFinished) return;

    puzzleFinished = true;
    puzzle.classList.add("completed");

    const videoContainer =
        document.getElementById("video-container");

    const montage =
        document.getElementById("montage");

    setTimeout(async () => {
        videoContainer.style.display = "flex";

        try {
            montage.currentTime = 0;
            await montage.play();
            videoContainer.classList.add("show");
        } catch (error) {
            console.log("Video playback failed:", error);
        }
    }, 1000);
}

createPuzzle();
async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        console.log("Fullscreen tidak tersedia:", error);
    }
}