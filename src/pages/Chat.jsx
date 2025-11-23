import { useState, useEffect, useRef } from "react";
import { useSocket } from "../context/SocketContext";
import axios from "axios";

export default function Chat({ user, onLogout }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const socket = useSocket();
  const messagesEndRef = useRef();

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!socket || !selectedUser) return;

    socket.emit("joinChat", selectedUser._id);
    fetchMessages(selectedUser._id);

    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [
        ...prev,
        { ...msg, isSent: msg.senderId === user.id },
      ]);
    });

    return () => socket.off("receiveMessage");
  }, [selectedUser, socket]);

  const fetchUsers = async () => {
    const res = await axios.get("http://localhost:5000/api/users", {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    setUsers(res.data.filter((u) => u._id !== user.id));
  };

  const fetchMessages = async (userId) => {
    const res = await axios.get(
      `http://localhost:5000/api/messages/${userId}`,
      {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      }
    );
    setMessages(res.data);
  };

  const sendMessage = () => {
    if (!input.trim() || !selectedUser) return;
    socket.emit("sendMessage", {
      receiverId: selectedUser._id,
      message: input,
    });
    setInput("");
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="w-80 bg-white border-r p-4 flex flex-col">
        <div className="flex justify-between items-center mb-4 border-b pb-3">
          <h2 className="font-bold text-lg text-blue-500 ">{user.username}</h2>
          <button onClick={onLogout} className=" text-red-600 text-sm btn">
            Logout
          </button>
        </div>
        <div className="flex-1 overflow-y-auto ">
          {users.map((u) => (
            <div
              key={u._id}
              onClick={() => setSelectedUser(u)}
              className={`p-3 rounded cursor-pointer border-spacing-1 mb-2 flex items-center justify-between ${
                selectedUser?._id === u._id
                  ? "bg-blue-100"
                  : "hover:bg-gray-100"
              }`}>
              {u.username}
              <span className="mr-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="#000000"
                  width="20px"
                  height="20px"
                  viewBox="0 0 32 32">
                  <path d="M16 15.503A5.041 5.041 0 1 0 16 5.42a5.041 5.041 0 0 0 0 10.083zm0 2.215c-6.703 0-11 3.699-11 5.5v3.363h22v-3.363c0-2.178-4.068-5.5-11-5.5z" />
                </svg>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        {selectedUser ? (
          <>
            <div className="bg-white p-4 border-b font-semibold text-green-500 text-end">
              <span className="text-black">Chat with</span>{" "}
              {selectedUser.username}
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className={`flex ${
                    msg.isSent ? "justify-end" : "justify-start"
                  }`}>
                  {!msg.isSent && (
                    <span className=" p-1 rounded-lg mr-1 items-center flex">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="green"
                        width="20px"
                        height="20px"
                        viewBox="0 0 32 32">
                        <path d="M16 15.503A5.041 5.041 0 1 0 16 5.42a5.041 5.041 0 0 0 0 10.083zm0 2.215c-6.703 0-11 3.699-11 5.5v3.363h22v-3.363c0-2.178-4.068-5.5-11-5.5z" />
                      </svg>
                    </span>
                  )}

                  <div
                    className={`max-w-xs px-4 py-2 rounded-lg break-all ${
                      msg.isSent ? "bg-blue-500 text-white" : "bg-gray-300"
                    }`}>
                    {msg.message}
                    <div className="text-xs mt-1 opacity-70">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <div className="p-4 bg-white border-t flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                className="flex-1 border rounded-lg px-3 py-2"
                placeholder="Type a message..."
              />
              <button
                onClick={sendMessage}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
                Send
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a user to chat
          </div>
        )}
      </div>
    </div>
  );
}
