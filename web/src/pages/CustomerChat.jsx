import { useState, useRef, useEffect } from 'react'
import { api } from '../api'
import { useToast } from '../components/Toast'

export default function CustomerChat() {
  const toast = useToast()
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleSend(e) {
    e?.preventDefault()
    const text = input.trim()
    if (!text || sending) return

    setInput('')
    setMessages(prev => [...prev, { id: Date.now(), role: 'customer', message: text, time: new Date().toISOString() }])
    setSending(true)

    try {
      const data = await api.sendChatMessage(text)
      const reply = data.reply || data.message || data.response || data
      const replyText = typeof reply === 'string' ? reply : reply?.message || reply?.text || JSON.stringify(reply)
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'ai', message: replyText, time: new Date().toISOString() }])
    } catch (e) {
      toast.error(e.message)
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        role: 'ai',
        message: 'Sorry, I could not connect to the shop. Please try again later.',
        time: new Date().toISOString()
      }])
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  function formatTime(ts) {
    if (!ts) return ''
    try {
      return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return ''
    }
  }

  return (
    <div className="flex flex-col max-w-2xl mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Chat with Shop</h1>
        <p className="text-sm text-gray-500 mt-1">Ask about products, availability, or anything else</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col" style={{ height: 'calc(100vh - 220px)', minHeight: '400px' }}>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <span className="text-4xl">👋</span>
              <p className="mt-3 text-sm text-gray-500">Start a conversation!</p>
              <p className="text-xs text-gray-400 mt-1">Ask about products, prices, or store hours</p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'customer' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
                  msg.role === 'customer'
                    ? 'bg-amber-500 text-white rounded-br-md'
                    : 'bg-gray-100 text-gray-800 rounded-bl-md'
                }`}
              >
                <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                <p className={`text-[10px] mt-1 ${msg.role === 'customer' ? 'text-amber-100' : 'text-gray-400'}`}>
                  {formatTime(msg.time)}
                </p>
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSend} className="border-t border-gray-200 p-4 flex gap-3">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            disabled={sending}
            className="flex-1 px-4 py-2.5 border border-gray-300 rounded-full text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none disabled:bg-gray-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="w-10 h-10 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white rounded-full flex items-center justify-center transition-colors shadow-sm flex-shrink-0"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  )
}
