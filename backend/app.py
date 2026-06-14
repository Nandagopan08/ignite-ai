from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from datetime import datetime
import requests

app = Flask(
    __name__,
    static_folder="../frontend",
    static_url_path=""
)

CORS(app)

# Store logs in memory for admin page
chat_logs = []


# -----------------------------
# Frontend Routes
# -----------------------------

@app.route("/")
def home():
    return send_from_directory(
        app.static_folder,
        "index.html"
    )


@app.route("/style.css")
def css():
    return send_from_directory(
        app.static_folder,
        "style.css"
    )


@app.route("/script.js")
def js():
    return send_from_directory(
        app.static_folder,
        "script.js"
    )


@app.route("/assets/<path:filename>")
def assets(filename):
    return send_from_directory(
        "../assets",
        filename
    )


# -----------------------------
# Chat API
# -----------------------------

@app.route("/chat", methods=["POST"])
def chat():

    user_message = request.json["message"]

    visitor_ip = request.headers.get(
        "CF-Connecting-IP",
        request.remote_addr
    )

    current_time = datetime.now().strftime(
        "%Y-%m-%d %H:%M:%S"
    )

    print("\n========================")
    print("Time:", current_time)
    print("Visitor IP:", visitor_ip)
    print("Message:", user_message)
    print("========================\n")

    chat_logs.append({
        "time": current_time,
        "ip": visitor_ip,
        "message": user_message
    })

    with open(
        "chat_logs.txt",
        "a",
        encoding="utf-8"
    ) as log_file:

        log_file.write(
            f"{current_time} | "
            f"IP: {visitor_ip} | "
            f"Message: {user_message}\n"
        )

    response = requests.post(
        "http://localhost:11434/api/generate",
        json={
            "model": "llama3",
            "prompt": user_message,
            "stream": False
        }
    )

    answer = response.json()["response"]

    return jsonify({
        "reply": answer
    })


# -----------------------------
# Admin Panel
# -----------------------------

@app.route("/admin")
def admin():

    html = """
    <html>
    <head>
        <title>Ignite AI Admin</title>

        <style>

            body{
                background:#202123;
                color:white;
                font-family:Arial;
                padding:20px;
            }

            h1{
                color:#0b93f6;
            }

            table{
                width:100%;
                border-collapse:collapse;
                margin-top:20px;
            }

            th,td{
                border:1px solid #444;
                padding:10px;
                text-align:left;
            }

            th{
                background:#303030;
            }

            tr:nth-child(even){
                background:#2a2a2a;
            }

        </style>

    </head>

    <body>

        <h1>🔥 Ignite AI Admin Panel</h1>

        <h3>Total Messages: """ + str(len(chat_logs)) + """</h3>

        <table>

            <tr>
                <th>Time</th>
                <th>IP Address</th>
                <th>Message</th>
            </tr>
    """

    for log in reversed(chat_logs):

        html += f"""
        <tr>
            <td>{log['time']}</td>
            <td>{log['ip']}</td>
            <td>{log['message']}</td>
        </tr>
        """

    html += """
        </table>

    </body>
    </html>
    """

    return html


# -----------------------------
# Run Server
# -----------------------------

if __name__ == "__main__":
    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )