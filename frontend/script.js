async function sendMessage() {

    let input = document.getElementById("user-input");
    let message = input.value;

    if (message.trim() === "") return;

    let chatBox = document.getElementById("chat-box");

    chatBox.innerHTML += `
        <div class="user-message">${message}</div>
    `;

    input.value = "";

    chatBox.innerHTML += `
        <div class="bot-message" id="loading">
            Ignite is thinking...
        </div>
    `;

    chatBox.scrollTop = chatBox.scrollHeight;

    try {

        let response = await fetch("http://127.0.0.1:5000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        let data = await response.json();

        document.getElementById("loading").remove();

        let reply = data.reply.replace(/\n/g, "<br>");

        chatBox.innerHTML += `
            <div class="bot-message">${reply}</div>
        `;

    } catch (error) {

        document.getElementById("loading").remove();

        chatBox.innerHTML += `
            <div class="bot-message">
                Error connecting to Ignite AI
            </div>
        `;
    }

    chatBox.scrollTop = chatBox.scrollHeight;
}