let chats = [];
let currentChatId = null;

function saveChats() {
    localStorage.setItem("igniteChats", JSON.stringify(chats));
}

function loadChats() {

    let saved = localStorage.getItem("igniteChats");

    if(saved){
        chats = JSON.parse(saved);
    }

    if(chats.length === 0){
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
        messages: []
    };

    chats.unshift(chat);

    currentChatId = chat.id;

    saveChats();

    renderChat();

    updateHistory();
}

function newChat(){
    createNewChat();
}

function getCurrentChat(){
    return chats.find(chat => chat.id === currentChatId);
}

function renderChat(){

    let chatBox = document.getElementById("chat-box");

    let chat = getCurrentChat();

    chatBox.innerHTML = "";

    if(chat.messages.length === 0){

        chatBox.innerHTML = `
        <div class="bot-message">
            👋 Welcome to Ignite AI. How can I help you today?
        </div>
        `;
    }

    chat.messages.forEach(msg => {

        chatBox.innerHTML += `
        <div class="${msg.type}">
            ${msg.text}
        </div>
        `;
    });

    chatBox.scrollTop = chatBox.scrollHeight;
}

function updateHistory(){

    let historyList = document.getElementById("history-list");

    historyList.innerHTML = "";

    chats.forEach(chat => {

        let li = document.createElement("li");

        li.textContent = chat.title;

        li.onclick = () => {

            currentChatId = chat.id;

            renderChat();
        };

        historyList.appendChild(li);
    });
}

async function sendMessage(){

    let input = document.getElementById("user-input");

    let message = input.value.trim();

    if(message === "") return;

    let chat = getCurrentChat();

    if(chat.title === "New Chat"){
        chat.title =
            message.length > 25
            ? message.substring(0,25) + "..."
            : message;
    }

    chat.messages.push({
        type:"user-message",
        text:message
    });

    renderChat();

    saveChats();

    updateHistory();

    input.value = "";

    let chatBox = document.getElementById("chat-box");

    chatBox.innerHTML += `
    <div class="bot-message" id="loading">
        Ignite is thinking...
    </div>
    `;

    try{

        let response = await fetch(
            "http://127.0.0.1:5000/chat",
            {
                method:"POST",
                headers:{
                    "Content-Type":"application/json"
                },
                body:JSON.stringify({
                    message:message
                })
            }
        );

        let data = await response.json();

        document.getElementById("loading").remove();

        let reply = data.reply.replace(/\n/g,"<br>");

        chat.messages.push({
            type:"bot-message",
            text:reply
        });

        renderChat();

        saveChats();

    }catch(error){

        document.getElementById("loading").remove();

        chat.messages.push({
            type:"bot-message",
            text:"Error connecting to Ignite AI"
        });

        renderChat();

        saveChats();
    }
}
window.onload = function(){

    loadChats();

    let savedTheme =
        localStorage.getItem(
            "igniteTheme"
        );

    if(savedTheme === "light"){

        document.body.classList.add(
            "light-theme"
        );
    }
};
function handleKey(event){

    if(event.key === "Enter" && !event.shiftKey){

        event.preventDefault();

        sendMessage();
    }
}

function exportChat(){

    let chat = getCurrentChat();

    let content = "";

    chat.messages.forEach(msg => {

        content +=
            (msg.type === "user-message"
                ? "You: "
                : "Ignite: ")
            + msg.text.replace(/<br>/g,"\n")
            + "\n\n";
    });

    let blob = new Blob(
        [content],
        {type:"text/plain"}
    );

    let a = document.createElement("a");

    a.href = URL.createObjectURL(blob);

    a.download =
        chat.title.replace(/[^\w]/g,"_")
        + ".txt";

    a.click();
}

function toggleTheme(){

    document.body.classList.toggle("light-theme");

    if(
        document.body.classList.contains(
            "light-theme"
        )
    ){
        localStorage.setItem(
            "igniteTheme",
            "light"
        );
    }else{
        localStorage.setItem(
            "igniteTheme",
            "dark"
        );
    }
}