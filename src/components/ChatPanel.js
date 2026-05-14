import { useEffect, useState } from "react";
import ACTIONS from "../actions/Actions";

function ChatPanel({ socketRef, roomId, username }) {

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);

  useEffect(() => {

    if (!socketRef.current) return;

    const receiveMessageHandler = (data) => {

      console.log("NEW MESSAGE:", data);

      setMessages((prev) => [...prev, data]);
    };

    socketRef.current.on(
      ACTIONS.RECEIVE_MESSAGE,
      receiveMessageHandler
    );

    return () => {

      if (socketRef.current) {

        socketRef.current.off(
          ACTIONS.RECEIVE_MESSAGE,
          receiveMessageHandler
        );
      }
    };

  }, [socketRef.current]);

  const sendMessage = () => {

    if (!message.trim()) return;

    const data = {
      roomId,
      message,
      username,
      time: new Date().toLocaleTimeString(),
    };

    // send through socket
    socketRef.current.emit(
      ACTIONS.SEND_MESSAGE,
      data
    );

    setMessage("");
  };

  return (

    <div className="w-[320px] bg-slate-900 text-white border-l border-slate-700 flex flex-col h-screen">

      <div className="p-4 text-xl font-bold border-b border-slate-700">
        Room Chat
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">

        {messages.map((msg, index) => (

          <div
            key={index}
            className="bg-slate-800 p-3 rounded-xl"
          >

            <p className="font-bold text-blue-400">
              {msg.username}
            </p>

            <p>{msg.message}</p>

            <p className="text-xs text-gray-400 mt-1">
              {msg.time}
            </p>

          </div>

        ))}

      </div>

      <div className="p-3 flex gap-2 border-t border-slate-700">

        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type message..."
          className="flex-1 bg-slate-800 text-white p-2 rounded-lg outline-none"
        />

        <button
          onClick={sendMessage}
          className="bg-blue-500 hover:bg-blue-600 px-4 rounded-lg"
        >
          Send
        </button>

      </div>

    </div>
  );
}

export default ChatPanel;