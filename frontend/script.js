let chats = [];
let currentChatId = null;

function saveChats() {
    localStorage.setItem(
        "igniteChats",
        JSON.stringify(chats)
    );
}

function loadChats() {

    let saved =
        localStorage.getItem(
            "igniteChats"
        );

    if (saved) {
        chats = JSON.parse(saved);
    }

    if (chats.length === 0) {
        createNewChat();
    } else {
        currentChatId = chats[0].id;
        renderChat();
        updateHistory();
    }
}

function createNewChat(){

    let chat = {
        id: Date.now(),
        title: "New Chat",
        pinned: false,
        messages: []
    };

    chats.unshift(chat);

    currentChatId = chat.id;

    saveChats();

    renderChat();

    updateHistory();
}

function newChat() {
    createNewChat();
}

function getCurrentChat() {

    return chats.find(
        chat => chat.id === currentChatId
    );
}

function renderChat() {

    let chatBox =
        document.getElementById(
            "chat-box"
        );

    let chat =
        getCurrentChat();

    chatBox.innerHTML = "";

    if (chat.messages.length === 0) {

        chatBox.innerHTML = `
        <div class="bot-message">
            👋 Welcome to Ignite AI.
            How can I help you today?
        </div>
        `;
    }

    chat.messages.forEach(msg => {

        chatBox.innerHTML += `
        <div class="${msg.type}">
            <div class="message-time">
                ${msg.time || ""}
            </div>

            ${msg.text}
        </div>
        `;
    });

    chatBox.scrollTop =
        chatBox.scrollHeight;
}

function updateHistory() {

    let historyList =
        document.getElementById(
            "history-list"
        );

    historyList.innerHTML = "";

    chats.forEach(chat => {

        let li =
            document.createElement("li");

        if (
            chat.id === currentChatId
        ) {
            li.classList.add("active");
        }

        let title =
            document.createElement("span");

        title.textContent =
            chat.title;

        title.onclick = () => {

            currentChatId =
                chat.id;

            renderChat();

            updateHistory();
        };
        let renameBtn =
            document.createElement("button");

        renameBtn.innerHTML = "✏️";

        renameBtn.className =
            "rename-chat-btn";

        renameBtn.onclick = (e) => {

            e.stopPropagation();

            renameChat(chat.id);
        };
        let deleteBtn =
            document.createElement(
                "button"
            );

        deleteBtn.innerHTML = "🗑️";

        deleteBtn.className =
            "delete-chat-btn";

        deleteBtn.onclick = (e) => {

            e.stopPropagation();

            deleteChat(chat.id);
        };

        li.appendChild(title);
        li.appendChild(renameBtn);
        li.appendChild(deleteBtn);

        historyList.appendChild(li);
    });
}

async function sendMessage() {

    let input =
        document.getElementById(
            "user-input"
        );

    let message =
        input.value.trim();

    if (message === "") return;

    let chat =
        getCurrentChat();

    if (
        chat.title === "New Chat"
    ) {
        chat.title =
            message.length > 25
            ? message.substring(
                0,
                25
            ) + "..."
            : message;
    }

    chat.messages.push({
        type: "user-message",
        text: message,
        time: new Date()
            .toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit"
            })
    });

    renderChat();

    saveChats();

    updateHistory();

    input.value = "";

    let chatBox =
        document.getElementById(
            "chat-box"
        );

    chatBox.innerHTML += `
    <div class="bot-message" id="loading">
        Ignite is thinking...
    </div>
    `;

    chatBox.scrollTop =
        chatBox.scrollHeight;

    try {

        let response =
            await fetch(
                "http://127.0.0.1:5000/chat",
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json"
                    },
                    body: JSON.stringify({
                        message: message
                    })
                }
            );

        let data =
            await response.json();

        document
            .getElementById(
                "loading"
            )
            .remove();

        let reply =
            data.reply.replace(
                /\n/g,
                "<br>"
            );

        chat.messages.push({
            type: "bot-message",
            text: reply,
            time: new Date()
                .toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                })
        });

        renderChat();

        saveChats();

    } catch (error) {

        document
            .getElementById(
                "loading"
            )
            .remove();

        chat.messages.push({
            type: "bot-message",
            text:
                "Error connecting to Ignite AI",
            time: new Date()
                .toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                })
        });

        renderChat();

        saveChats();
    }
}

function handleKey(event) {

    if (
        event.key === "Enter" &&
        !event.shiftKey
    ) {
        event.preventDefault();

        sendMessage();
    }
}

function exportChat() {

    let chat =
        getCurrentChat();

    let content = "";

    chat.messages.forEach(msg => {

        content +=
            `[${msg.time || ""}] ` +
            (
                msg.type ===
                "user-message"
                    ? "You: "
                    : "Ignite: "
            ) +
            msg.text.replace(
                /<br>/g,
                "\n"
            ) +
            "\n\n";
    });

    let blob =
        new Blob(
            [content],
            {
                type: "text/plain"
            }
        );

    let a =
        document.createElement(
            "a"
        );

    a.href =
        URL.createObjectURL(blob);

    a.download =
        chat.title.replace(
            /[^\w]/g,
            "_"
        ) + ".txt";

    a.click();
}

function toggleTheme() {

    document.body.classList.toggle(
        "light-theme"
    );

    if (
        document.body.classList.contains(
            "light-theme"
        )
    ) {

        localStorage.setItem(
            "igniteTheme",
            "light"
        );

    } else {

        localStorage.setItem(
            "igniteTheme",
            "dark"
        );
    }
}

function deleteChat(chatId) {

    if (
        !confirm(
            "Delete this chat?"
        )
    ) {
        return;
    }

    chats = chats.filter(
        chat =>
            chat.id !== chatId
    );

    if (
        chats.length === 0
    ) {
        createNewChat();
        return;
    }

    if (
        currentChatId === chatId
    ) {
        currentChatId =
            chats[0].id;
    }

    saveChats();

    renderChat();

    updateHistory();
}

window.onload = function () {

    loadChats();

    let savedTheme =
        localStorage.getItem(
            "igniteTheme"
        );

    if (
        savedTheme === "light"
    ) {

        document.body.classList.add(
            "light-theme"
        );
    }
};
function renameChat(chatId){

    let chat =
        chats.find(
            c => c.id === chatId
        );

    let newTitle =
        prompt(
            "Enter new chat name:",
            chat.title
        );

    if(
        !newTitle ||
        newTitle.trim() === ""
    ){
        return;
    }

    chat.title =
        newTitle.trim();

    saveChats();

    updateHistory();
}