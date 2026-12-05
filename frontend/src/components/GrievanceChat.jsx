import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Send, MessageSquare } from 'lucide-react';

export const GrievanceChat = ({ grievanceId, initialMessages = [] }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState(initialMessages);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!socket || !grievanceId) return;

    const handleNewMessage = (payload) => {
      if (payload.grievanceId === grievanceId) {
        setMessages((prev) => [...prev, payload.message]);
      }
    };

    socket.on('chat:message', handleNewMessage);

    return () => {
      socket.off('chat:message', handleNewMessage);
    };
  }, [socket, grievanceId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() || sending) return;

    const messageText = text.trim();
    setText('');
    setSending(true);

    try {
      const res = await api.sendChatMessage(grievanceId, messageText);
      setMessages((prev) => {
        const exists = prev.some((m) => m._id === res.data._id);
        return exists ? prev : [...prev, res.data];
      });
    } catch (err) {
      alert('Failed to send message: ' + (err.message || 'Server error'));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid #e2e8f0' }}>
        <MessageSquare size={18} color="var(--primary)" />
        <h3 style={{ fontSize: '1rem', fontWeight: 600, color: '#0f172a' }}>
          Live Direct Communication
        </h3>
        <span style={{ fontSize: '0.75rem', color: '#64748b', marginLeft: 'auto' }}>
          Real-time Socket.IO
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div ref={scrollRef} className="chat-container">
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8' }}>
            <p style={{ fontSize: '0.85rem' }}>No messages exchanged yet.</p>
            <p style={{ fontSize: '0.75rem', marginTop: '4px' }}>
              Send a message to contact the department officer directly regarding this ticket.
            </p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const isMe = msg.sender === user?._id || msg.sender?._id === user?._id;
            return (
              <div
                key={i}
                className={`chat-bubble ${isMe ? 'chat-bubble-me' : 'chat-bubble-other'}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '3px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, opacity: isMe ? 0.9 : 0.8 }}>
                    {msg.senderName}
                  </span>
                  <span
                    style={{
                      fontSize: '0.62rem',
                      padding: '1px 5px',
                      borderRadius: '4px',
                      background: isMe ? 'rgba(255,255,255,0.2)' : '#f1f5f9',
                      color: isMe ? '#ffffff' : '#475569',
                      textTransform: 'uppercase',
                      fontWeight: 600,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {msg.senderRole}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.85rem', wordBreak: 'break-word' }}>
                  {msg.message}
                </p>
                <span
                  style={{
                    display: 'block',
                    textAlign: isMe ? 'right' : 'left',
                    fontSize: '0.65rem',
                    opacity: 0.75,
                    marginTop: '4px',
                  }}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Input Field */}
      <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.85rem' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Type a message or inquiry..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={sending}
          style={{ flex: 1 }}
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="btn btn-primary"
          style={{ padding: '0 1rem' }}
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
};
