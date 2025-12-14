import React, { useState } from "react";
import "./ChatPopup.css";

const ChatPopup = () => {
  const [messages, setMessages] = useState([
    { user: "Admin", text: "Hello! How can I help you?" }
  ]);
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;

    // Add user message
    const newMessages = [...messages, { user: "You", text: input }];
    setMessages(newMessages);
    setInput("");

    // Auto reply from Admin after 2 sec
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { user: "Admin", text: "Got your message!" }
      ]);
    }, 2000);
  };

  return (
    <div className="chat-popup">
      <div className="chat-header">Chat Support</div>

      <div className="chat-messages">
        {messages.map((msg, i) => (
          <p key={i}>
            <b>{msg.user}:</b> {msg.text}
          </p>
        ))}
      </div>

      <div className="chat-input">
        <input
          type="text"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default ChatPopup;
