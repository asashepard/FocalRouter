import React, { useState, useEffect, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import chooseBestModelForPrompt from '../chooseBestModelForPrompt'
import { callLLM, ChatMessage } from '../utils/callLLM'
import { ModelMeta } from '../modelRegistry'

type Msg = {
  sender: 'user' | 'assistant'
  text: string
  model?: string
  tokens?: number
  usd?: number
}

const SEED: Msg[] = [
  { sender: 'assistant', text: 'How can I help you today?' }
]

const providers = ['openai', 'hf', 'mistral'] as const
const blended   = (m: ModelMeta) => (m.priceIn + m.priceOut) / 2

export default function DemoChat() {
  const [msgs, setMsgs] = useState<Msg[]>(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('demoChatMessages') || '[]') || SEED
      )
    } catch {
      return SEED
    }
  })
  const [prompt,  setPrompt]  = useState('')
  const [busy,    setBusy]    = useState(false)
  const [needKeys,setNeedKeys]= useState(false)
  const endRef                = useRef<HTMLDivElement | null>(null)

  /* keep history + autoscroll */
  useEffect(() => {
    localStorage.setItem('demoChatMessages', JSON.stringify(msgs))
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs])

  async function send() {
    if (!prompt.trim()) return
    const userMsg: Msg = { sender: 'user', text: prompt }
    setMsgs(p => [...p, userMsg])
    setPrompt('')
    setBusy(true)

    try {
      const history: ChatMessage[] = [...msgs, userMsg].map(m => ({
        role: m.sender,
        content: m.text
      }))

      const model  = chooseBestModelForPrompt(prompt)
      const reply  = await callLLM(model.provider, model.name, history)

      const tokens = Math.floor((prompt.length + reply.length) / 4)
      const usd    = (tokens * blended(model)) / 1_000_000

      setMsgs(p => [
        ...p,
        { sender: 'assistant', text: reply, model: model.name, tokens, usd }
      ])
    } catch (e: any) {
      const msg = e?.message || 'Unknown error'
      setMsgs(p => [...p, { sender: 'assistant', text: `Error: ${msg}` }])

      /* show key-entry UI only when the error mentions keys */
      if (msg.startsWith('Missing API key')) setNeedKeys(true)
    } finally {
      setBusy(false)
    }
  }

  const onEnter = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  /* save API keys */
  const saveKeys = () => {
    const obj: Record<string, string> =
      JSON.parse(localStorage.getItem('apiKeys') || '{}')
    providers.forEach(id => {
      const el = document.getElementById(`k-${id}`) as HTMLInputElement
      obj[id]  = el?.value.trim() || ''
    })
    localStorage.setItem('apiKeys', JSON.stringify(obj))
    setNeedKeys(false)
  }

  return (
    <div style={{ border: '1px solid #eee', borderRadius: 8, padding: 16 }}>
      <div style={{ fontWeight: 600, marginBottom: 8 }}>Router Chat</div>

      <div style={{ height: 400, overflowY: 'auto', marginBottom: 8 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <div style={{ textAlign: m.sender === 'user' ? 'right' : 'left' }}>
              <ReactMarkdown>{m.text}</ReactMarkdown>
              {m.model && (
                <div style={{ fontSize: 12, color: '#007aff' }}>
                  ({m.model}, {m.tokens} tok, ${m.usd?.toFixed(4)})
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      <textarea
        style={{ width: '100%', height: 60, marginBottom: 8 }}
        value={prompt}
        placeholder="Ask me anything…"
        onChange={e => setPrompt(e.target.value)}
        onKeyDown={onEnter}
      />
      <button onClick={send} disabled={busy}>
        {busy ? 'Sending…' : 'Send'}
      </button>

      {needKeys && (
        <div style={{ marginTop: 16, border: '1px solid #ccc', padding: 12 }}>
          <div style={{ fontWeight: 600, marginBottom: 8 }}>API Keys</div>
          {providers.map(id => (
            <input
              key={id}
              id={`k-${id}`}
              placeholder={`${id} key`}
              defaultValue={
                (
                  JSON.parse(
                    localStorage.getItem('apiKeys') || '{}'
                  ) as Record<string, string>
                )[id] || ''
              }
              style={{ marginBottom: 6, width: '100%' }}
            />
          ))}
          <button onClick={saveKeys} style={{ marginTop: 8 }}>
            Save
          </button>
        </div>
      )}
    </div>
  )
}
