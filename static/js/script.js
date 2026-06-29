const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// ---------------- Canvas Setup ----------------

ctx.fillStyle = "white";
ctx.fillRect(0, 0, canvas.width, canvas.height);

ctx.lineWidth = 12;
ctx.lineCap = "round";
ctx.lineJoin = "round";
ctx.strokeStyle = "black";

let drawing = false;

// ---------------- Mouse Position ----------------

function getMousePosition(e) {

    const rect = canvas.getBoundingClientRect();

    return {

        x: (e.clientX - rect.left) * (canvas.width / rect.width),

        y: (e.clientY - rect.top) * (canvas.height / rect.height)

    };

}

// ---------------- Start Drawing ----------------

canvas.addEventListener("mousedown", (e) => {

    drawing = true;

    const pos = getMousePosition(e);

    ctx.beginPath();

    ctx.moveTo(pos.x, pos.y);

});

// ---------------- Stop Drawing ----------------

canvas.addEventListener("mouseup", () => {

    drawing = false;

    ctx.beginPath();

});

canvas.addEventListener("mouseleave", () => {

    drawing = false;

    ctx.beginPath();

});

// ---------------- Draw ----------------

canvas.addEventListener("mousemove", (e) => {

    if (!drawing) return;

    const pos = getMousePosition(e);

    ctx.lineTo(pos.x, pos.y);

    ctx.stroke();

    ctx.beginPath();

    ctx.moveTo(pos.x, pos.y);

});

// ---------------- Clear Canvas ----------------

document.getElementById("clearBtn").addEventListener("click", () => {

    ctx.fillStyle = "white";

    ctx.fillRect(0, 0, canvas.width, canvas.height);

    document.querySelector(".digit").innerText = "?";

    document.getElementById("confidenceText").innerText = "0%";

    document.querySelector(".progress-fill").style.width = "0%";

    document.getElementById("statusBadge").innerText = "Waiting...";

    document.getElementById("statusBadge").style.background = "#334155";

});

// ---------------- Predict ----------------

document.getElementById("predictBtn").addEventListener("click", async () => {

    const image = canvas.toDataURL("image/png");

    try {

        const response = await fetch("/predict", {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify({

                image: image

            })

        });

        const result = await response.json();

        if (result.error) {

            alert(result.error);

            return;

        }

        // Prediction

        document.querySelector(".digit").innerText = result.digit;

        // Confidence

        document.getElementById("confidenceText").innerText = result.confidence + "%";

        document.querySelector(".progress-fill").style.width = result.confidence + "%";

        // Status

        const badge = document.getElementById("statusBadge");

        if (result.confidence >= 90) {

            badge.innerText = "🟢 High Confidence";

            badge.style.background = "#16a34a";

        }

        else if (result.confidence >= 70) {

            badge.innerText = "🟡 Medium Confidence";

            badge.style.background = "#ca8a04";

        }

        else {

            badge.innerText = "🔴 Low Confidence";

            badge.style.background = "#dc2626";

        }

        // History

        const history = document.getElementById("historyList");

        const item = document.createElement("li");

        item.innerHTML = `Digit <strong>${result.digit}</strong> — ${result.confidence}%`;

        history.prepend(item);

        while (history.children.length > 5) {

            history.removeChild(history.lastChild);

        }

    }

    catch (error) {

        alert("Prediction failed. Make sure the Flask server is running.");

        console.error(error);

    }

});