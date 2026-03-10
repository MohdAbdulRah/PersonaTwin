import { useState, useEffect, useRef } from "react"
import { api } from "../api"
import React from "react"
import { ToastContainer, toast } from "react-toastify"
import 'react-toastify/dist/ReactToastify.css'

export default function Chat() {
  const [message, setMessage] = useState("")
  const [chat, setChat] = useState([])
  const [loading, setLoading] = useState(false)
  const token = localStorage.getItem("token")
  const userId = localStorage.getItem("Id")
  const chatContainerRef = useRef(null)

  const sendMessage = async () => {
    if (!message.trim()) {
      toast.error("Please enter a message")
      return
    }

    setLoading(true)
    try {
      const res = await api.post("/api/chat", { userId, message }, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      })

      setChat(prev => [
        ...prev,
        { sender: "You", text: message },
        { sender: "Twin", text: res.data.reply }
      ])
      setMessage("")
    } catch (err) {
      console.error(err)
      toast.error("Failed to send message")
    } finally {
      setLoading(false)
    }
  }

  // Auto-scroll to bottom whenever chat updates
  useEffect(() => {
    const container = chatContainerRef.current
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  }, [chat])

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center p-4">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="bg-white shadow-2xl rounded-2xl w-full max-w-2xl flex flex-col h-[80vh]">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-blue-700 text-center">Chat with Your Twin</h2>
        </div>

        {/* Chat messages container */}
        <div
          ref={chatContainerRef}
          className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50"
        >
          {chat.length === 0 && <p className="text-gray-400 text-center">No messages yet. Start the conversation!</p>}
          {chat.map((c, i) => (
            <div
              key={i}
              className={`p-3 rounded-lg max-w-[75%] ${c.sender === "You" ? "bg-blue-600 text-white ml-auto" : "bg-gray-200 text-gray-800"}`}
            >
              <p className="font-semibold text-sm">{c.sender}</p>
              <p className="mt-1">{c.text}</p>
            </div>
          ))}
        </div>

        {/* Input area */}
        <div className="p-6 border-t border-gray-200 flex space-x-4">
          <input
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !loading && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={loading}
          />
          <button
            onClick={sendMessage}
            disabled={loading}
            className={`px-6 py-3 rounded-lg font-semibold text-white transition duration-200 ${loading ? "bg-blue-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"}`}
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  )
}