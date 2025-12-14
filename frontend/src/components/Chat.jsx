import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import './Chat.css';

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [typing, setTyping] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // ✅ फक्त एकदाच connect होईल
    socketRef.current = io('http://localhost:3000');

    socketRef.current.on('message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socketRef.current.on('typing', (data) => {
      setTyping(data);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, []);

  const sendMessage = () => {
    if (message.trim() !== '') {
      socketRef.current.emit('message', { text: message, user: 'You' });
      setMessage('');
    }
  };

  return (
    <div className="chat glass-card">
      <div className="messages">
        {messages.map((msg, index) => (
          <div key={index} className="message">
            <strong>{msg.user}:</strong> {msg.text}
          </div>
        ))}
        {typing && <div className="typing">Typing...</div>}
      </div>

      <div className="input-area">
        <input
          type="text"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            socketRef.current.emit('typing', true);
          }}
          onBlur={() => socketRef.current.emit('typing', false)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
};

export default Chat;
