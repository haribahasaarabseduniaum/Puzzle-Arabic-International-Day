const puzzle = document.getElementById("puzzle");

const SIZE = 3;
let draggedPiece = null;
let puzzleFinished = false;

function createPuzzle() {
    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8];

    order.sort(() => Math.random() - 0.5);

    puzzle.innerHTML = "";

    order.forEach((number) => {
        const piece = document.createElement("div");

        piece.className = "piece";
        piece.style.backgroundImage = "url('poster.jpeg')";
        piece.style.backgroundSize = "300% 300%";

        const x = number % SIZE;
        const y = Math.floor(number / SIZE);

        piece.style.backgroundPosition =
            `${x * 50}% ${y * 50}%`;

        piece.dataset.number = number;
        piece.draggable = true;

        piece.addEventListener("dragstart", function () {
            if (puzzleFinished) return;
            draggedPiece = this;
        });

        piece.addEventListener("dragover", function (e) {
            e.preventDefault();
        });

        piece.addEventListener("drop", function (e) {
            e.preventDefault();

            if (
                puzzleFinished ||
                !draggedPiece ||
                draggedPiece === this
            ) return;

            const temp = this.dataset.number;

            this.dataset.number = draggedPiece.dataset.number;
            draggedPiece.dataset.number = temp;

            updatePuzzle();
            checkPuzzle();

            draggedPiece = null;
        });

        puzzle.appendChild(piece);
    });
}

function updatePuzzle() {
    [...puzzle.children].forEach(piece => {
        const number = Number(piece.dataset.number);

        const x = number % SIZE;
        const y = Math.floor(number / SIZE);

        piece.style.backgroundPosition =
            `${x * 50}% ${y * 50}%`;
    });
}

function checkPuzzle() {
    const completed = [...puzzle.children].every(
        (piece, index) =>
            Number(piece.dataset.number) === index
    );

    if (!completed || puzzleFinished) return;

    puzzleFinished = true;

    const videoContainer =
        document.getElementById("video-container");

    const montage =
        document.getElementById("montage");

    // Cantumkan poster sepenuhnya
    puzzle.classList.add("completed");

    // Tunggu poster dipaparkan selama 1 saat
    setTimeout(() => {

        videoContainer.style.display = "flex";
        videoContainer.classList.add("show");

        montage.currentTime = 0;

        montage.play().catch(error => {
            console.log("Video playback failed:", error);
        });

    }, 1000);
}

createPuzzle();