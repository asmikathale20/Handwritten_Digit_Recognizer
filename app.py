from flask import Flask, render_template, request, jsonify
from predict import predict_digit

import base64
import io
import numpy as np
from PIL import Image

app = Flask(__name__)


# ---------------- Home Page ---------------- #

@app.route("/")
def home():
    return render_template("index.html")


# ---------------- Prediction API ---------------- #

@app.route("/predict", methods=["POST"])
def predict():

    try:

        data = request.json["image"]

        # Remove Base64 header
        data = data.split(",")[1]

        # Decode image
        image = Image.open(
            io.BytesIO(base64.b64decode(data))
        ).convert("L")

        # Convert to numpy
        image = np.array(image)

        # Invert colors (MNIST uses white digits on black background)
        image = 255 - image

        # Find the digit (crop empty borders)
        rows = np.any(image > 20, axis=1)
        cols = np.any(image > 20, axis=0)

        if rows.any() and cols.any():

            ymin, ymax = np.where(rows)[0][[0, -1]]
            xmin, xmax = np.where(cols)[0][[0, -1]]

            image = image[ymin:ymax + 1, xmin:xmax + 1]

        # Back to PIL
        image = Image.fromarray(image)

        # Preserve aspect ratio
        image.thumbnail((20, 20), Image.Resampling.LANCZOS)

        # Create 28x28 black background
        canvas = Image.new("L", (28, 28), 0)

        left = (28 - image.size[0]) // 2
        top = (28 - image.size[1]) // 2

        canvas.paste(image, (left, top))

        image = np.array(canvas)

        digit, confidence = predict_digit(image)

        return jsonify({

            "digit": digit,

            "confidence": round(confidence, 2)

        })

    except Exception as e:

        return jsonify({

            "error": str(e)

        }), 500


# ---------------- Run ---------------- #

if __name__ == "__main__":
    app.run(debug=True)