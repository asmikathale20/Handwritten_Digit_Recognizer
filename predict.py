import numpy as np
import tensorflow as tf

# Load the trained model once when the application starts
model = tf.keras.models.load_model("saved_model/digit_model.keras")


def predict_digit(image):
    """
    Predict the handwritten digit from a 28x28 grayscale image.

    Parameters:
        image (numpy.ndarray): 28x28 grayscale image

    Returns:
        tuple:
            digit (int)
            confidence (float)
    """

    # Normalize image
    image = image.astype("float32") / 255.0

    # Add batch and channel dimensions
    image = image.reshape(1, 28, 28, 1)

    # Predict
    prediction = model.predict(image, verbose=0)

    digit = int(np.argmax(prediction))
    confidence = float(np.max(prediction) * 100)

    return digit, confidence