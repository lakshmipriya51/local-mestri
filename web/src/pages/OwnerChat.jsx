import { useState, useEffect, useRef } from 'react'
import { api } from '../api'
import { useToast } from '../components/Toast'

export default function OwnerChat() {
  const toast = useToast()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const bottomRef = useRef(null)

  useEffect(() => {
    fetchHistory()
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function fetchHistory() {
    try {
      const data = await api.getChatHistory()
      setMessages(data.messages || data || [])
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  function formatTime(ts) {
    if (!ts) return ''
    try {
      const d = new Date(ts)
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Customer Messages</h1>
        <p className="text-sm text-gray-500 mt-1">View conversations customers have had with your shop</p>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-10 h-10 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-sm text-gray-500">Loading messages...</p>
        </div>
      ) : messages.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
          <span className="text-5xl">💬</span>
          <h3 className="mt-4 text-lg font-medium text-gray-900">No chat messages yet</h3>
          <p className="mt-1 text-sm text-gray-500">Customers will appear here when they chat with your shop.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
            <p className="text-xs text-gray-500">{messages.length} message{messages.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
            {messages.map((msg, i) => {
              const isCustomer = msg.role === 'customer' || msg.sender === 'customer' || msg.from_customer
              return (
                <div key={msg.id || i} className={`flex ${isCustomer ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                      isCustomer
                        ? 'bg-gray-100 text-gray-800 rounded-bl-md'
                        : 'bg-amber-500 text-white rounded-br-md'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message || msg.text || msg.content}</p>
                    <p className={`text-[10px] mt-1 ${isCustomer ? 'text-gray-400' : 'text-amber-100'}`}>
                      {formatTime(msg.timestamp || msg.created_at || msg.time)}
                    </p>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>
        </div>
      )}
    </div>
  )
}
