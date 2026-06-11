from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

@app.route("/chat", methods=["POST"])
def chat():
    user_message = request.json["message"]

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3",
            "prompt": user_message,
            "stream": False
        }
    )

    answer = response.json()["response"]

    return jsonify({"reply": answer})

if __name__ == "__main__":
    app.run(port=5000, debug=True)