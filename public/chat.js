const socket = io('http://localhost:3000');

const messagesDiv = document.getElementById('messages');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

// Envoyer un message
sendBtn.addEventListener('click', () => {
  const content = messageInput.value.trim();
  if (content) {
    socket.emit('send_message', { content });
    messageInput.value = '';
  }
});

// Recevoir un message
socket.on('receive_message', (message) => {
  const div = document.createElement('div');
  div.textContent = `[${new Date(message.date).toLocaleTimeString()}] ${message.content}`;
  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
});
