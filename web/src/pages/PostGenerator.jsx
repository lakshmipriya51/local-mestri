import { useState } from 'react'
import { api } from '../api'
import { useToast } from '../components/Toast'

export default function PostGenerator() {
  const toast = useToast()
  const [note, setNote] = useState('')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(false)

  async function handleGenerate(customNote) {
    const text = customNote || note
    if (!text.trim()) {
      toast.error('Please enter a note first')
      return
    }
    try {
      setLoading(true)
      const data = await api.generatePosts(text.trim())
      setPosts(data.posts || data.captions || data || [])
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Caption copied to clipboard')
    } catch {
      toast.error('Failed to copy')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Post Generator</h1>
        <p className="text-sm text-gray-500 mt-1">Generate social media posts for your shop</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          What's happening at your shop?
        </label>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none resize-none"
          placeholder="e.g. New mango variety arrived today! 20% off on all stationery items this weekend..."
        />
        <div className="flex items-center gap-3 mt-4">
          <button
            onClick={() => handleGenerate()}
            disabled={loading || !note.trim()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
                Generate Posts
              </>
            )}
          </button>
          {posts.length > 0 && !loading && (
            <button
              onClick={() => handleGenerate()}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Regenerate
            </button>
          )}
        </div>
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-12 h-12 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-sm text-gray-500">AI is crafting your posts...</p>
        </div>
      )}

      {!loading && posts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {posts.map((post, i) => {
            const caption = typeof post === 'string' ? post : post.caption || post.text || JSON.stringify(post)
            return (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="w-7 h-7 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Caption {i + 1}</span>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed flex-1 whitespace-pre-wrap">{caption}</p>
                <button
                  onClick={() => copyToClipboard(caption)}
                  className="mt-4 inline-flex items-center justify-center gap-2 w-full px-4 py-2 bg-gray-50 hover:bg-amber-50 hover:text-amber-700 border border-gray-200 hover:border-amber-200 rounded-lg text-sm font-medium text-gray-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                  Copy
                </button>
              </div>
            )
          })}
        </div>
      )}

      {!loading && posts.length === 0 && (
        <div className="text-center py-16">
          <span className="text-5xl">✨</span>
          <h3 className="mt-4 text-lg font-medium text-gray-900">Ready to create</h3>
          <p className="mt-1 text-sm text-gray-500">Write a note above and let AI generate captions for your shop.</p>
        </div>
      )}
    </div>
  )
}
