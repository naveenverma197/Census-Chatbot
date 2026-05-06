import { useState, useRef, useEffect } from 'react';
import { getRelevantChunks } from './manualContent';

const SUGGESTED = [
  "HLO App kaise download karein?",
  "Enumerator ke kya duties hain?",
  "Census house kya hota hai?",
  "Data sync kaise karein?",
  "Layout map kaise banayein?",
  "Household kise kehte hain?",
  "Do's and Don'ts kya hain?",
  "Self enumeration kya hai?",
];

function renderMessage(text) {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    if (line.trim() === '') return <div key={i} style={{ height: 6 }} />;
    if (line.startsWith('## ')) return <div key={i} style={{ fontWeight: 700, fontSize: 15, color: '#93c5fd', marginTop: 8, marginBottom: 4 }}>{line.slice(3)}</div>;
    if (line.startsWith('# ')) return <div key={i} style={{ fontWeight: 700, fontSize: 16, color: '#60a5fa', marginTop: 8, marginBottom: 4 }}>{line.slice(2)}</div>;
    if (line.startsWith('**') && line.endsWith('**')) return <div key={i} style={{ fontWeight: 700, marginBottom: 3 }}>{line.slice(2, -2)}</div>;
    if (line.startsWith('• ') || line.startsWith('- ') || line.startsWith('* ')) {
      return <div key={i} style={{ paddingLeft: 14, marginBottom: 3, display: 'flex', gap: 6 }}>
        <span style={{ color: '#60a5fa', flexShrink: 0 }}>•</span>
        <span>{formatInline(line.slice(2))}</span>
      </div>;
    }
    if (/^\d+\./.test(line)) {
      const match = line.match(/^(\d+\.)\s*(.*)/);
      return <div key={i} style={{ paddingLeft: 14, marginBottom: 3, display: 'flex', gap: 6 }}>
        <span style={{ color: '#60a5fa', flexShrink: 0, minWidth: 20 }}>{match[1]}</span>
        <span>{formatInline(match[2])}</span>
      </div>;
    }
    return <div key={i} style={{ marginBottom: 2 }}>{formatInline(line)}</div>;
  });
}

function formatInline(text) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((p, i) => i % 2 === 1 ? <strong key={i}>{p}</strong> : p);
}

export default function App() {
  const [messages, setMessages] = useState([{
    role: 'model',
    content: 'Namaste! 🙏 Main **Census 2027 Manual Assistant** hoon.\n\nAap mujhse Census 2027 ke Houselisting & Housing Census Manual ke baare mein kuch bhi pooch sakte hain — Hindi, English, ya Hinglish mein!\n\nNeeche suggested questions pe click kar sakte hain ya apna sawaal type karein. 👇',
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiKey] = useState(process.env.REACT_APP_GEMINI_API_KEY || '');
  const [keyInput, setKeyInput] = useState('');
  const [userKey, setUserKey] = useState('');
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const chatRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const activeKey = apiKey || userKey;

  async function sendMessage(text) {
    const userText = (text || input).trim();
    if (!userText || loading || !activeKey) return;
    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = '44px';

    const newMessages = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const relevantContext = getRelevantChunks(userText);

      const systemInstruction = `You are a helpful assistant for Census of India 2027 - Houselisting and Housing Census.
Answer ONLY based on the manual content provided below.

LANGUAGE RULES (CRITICAL - FOLLOW STRICTLY):
- If user writes in Hindi (Devanagari) → reply ONLY in Hindi
- If user writes in English → reply ONLY in English
- If user writes in Hinglish (mixed Hindi-English) → reply in Hinglish
- Match the user's language exactly

ANSWER RULES:
- Answer strictly from the manual content below
- If answer is not in the manual, say: "Is baare mein manual mein information nahi hai. Apne Charge Officer se sampark karein."
- Use bullet points for lists
- Use numbered steps for procedures
- Keep answers clear, concise and helpful
- Use **bold** for important terms

MANUAL CONTENT:
${relevantContext}`;

      const historyForApi = newMessages.slice(0, -1).map(m => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${activeKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: systemInstruction }] },
            contents: [...historyForApi, { role: 'user', parts: [{ text: userText }] }],
            generationConfig: { maxOutputTokens: 900, temperature: 0.3 },
          }),
        }
      );

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Kuch error aa gaya. Dobara try karein.';
      setMessages(prev => [...prev, { role: 'model', content: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', content: `❌ Error: ${err.message}\n\nPlease check your API key.` }]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  // If no API key configured, show key input screen
  if (!activeKey) {
    return (
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #0a1628, #0f2744)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
        fontFamily: "'Noto Sans Devanagari', 'Segoe UI', sans-serif",
      }}>
        <div style={{
          background: '#0d1b2e',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: 20,
          padding: 32,
          maxWidth: 420,
          width: '100%',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏛️</div>
          <h2 style={{ color: '#fff', marginBottom: 8, fontSize: 20 }}>Census 2027 Assistant</h2>
          <p style={{ color: '#93c5fd', fontSize: 13, marginBottom: 24 }}>
            Apni Gemini API Key daalo shuru karne ke liye
          </p>
          <input
            type="password"
            value={keyInput}
            onChange={e => setKeyInput(e.target.value)}
            placeholder="AIzaSy..."
            style={{
              width: '100%',
              background: '#080f1e',
              border: '1px solid rgba(37,99,235,0.4)',
              borderRadius: 10,
              padding: '12px 14px',
              color: '#e8f0fe',
              fontSize: 14,
              outline: 'none',
              marginBottom: 12,
            }}
            onKeyDown={e => e.key === 'Enter' && keyInput.trim() && setUserKey(keyInput.trim())}
          />
          <button
            onClick={() => keyInput.trim() && setUserKey(keyInput.trim())}
            style={{
              width: '100%',
              background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              color: '#fff',
              border: 'none',
              borderRadius: 10,
              padding: '12px',
              fontSize: 15,
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Shuru Karein →
          </button>
          <p style={{ color: '#475569', fontSize: 11, marginTop: 16 }}>
            API key sirf aapke browser mein store hogi
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(160deg, #0a1628 0%, #0f2744 50%, #0a1628 100%)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Noto Sans Devanagari', 'Segoe UI', sans-serif",
      padding: '16px',
    }}>
      <div style={{
        width: '100%',
        maxWidth: 700,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 20,
        overflow: 'hidden',
        boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}>

        {/* Tricolor top bar */}
        <div style={{ height: 4, background: 'linear-gradient(90deg, #FF9933 33%, #ffffff 33%, #ffffff 66%, #138808 66%)' }} />

        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #1a3a6b, #0f2744)',
          padding: '14px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
        }}>
          <div style={{
            width: 48, height: 48,
            background: 'linear-gradient(135deg, #1e40af, #1d4ed8)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24,
            boxShadow: '0 4px 12px rgba(37,99,235,0.4)',
            flexShrink: 0,
          }}>🏛️</div>
          <div style={{ flex: 1 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 17 }}>Census 2027 Assistant</div>
            <div style={{ color: '#93c5fd', fontSize: 12, marginTop: 2 }}>Houselisting & Housing Census Manual Bot</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%', boxShadow: '0 0 8px #22c55e' }} />
            <span style={{ color: '#86efac', fontSize: 11 }}>Online</span>
          </div>
        </div>

        {/* Messages */}
        <div ref={chatRef} style={{
          background: '#080f1e',
          padding: '20px 16px',
          overflowY: 'auto',
          height: '50vh',
          minHeight: 340,
          maxHeight: 500,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}>
          {messages.map((m, i) => {
            const isBot = m.role === 'model';
            return (
              <div key={i} style={{ display: 'flex', justifyContent: isBot ? 'flex-start' : 'flex-end', alignItems: 'flex-end', gap: 8 }}>
                {isBot && (
                  <div style={{
                    width: 34, height: 34,
                    background: 'linear-gradient(135deg, #1e40af, #1d4ed8)',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, flexShrink: 0,
                  }}>🏛️</div>
                )}
                <div style={{
                  maxWidth: '77%',
                  background: isBot ? 'linear-gradient(135deg, #1e2d45, #162035)' : 'linear-gradient(135deg, #1e40af, #1d4ed8)',
                  color: '#e8f0fe',
                  padding: '11px 15px',
                  borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                  fontSize: 14,
                  lineHeight: 1.65,
                  boxShadow: '0 2px 12px rgba(0,0,0,0.3)',
                  border: isBot ? '1px solid rgba(255,255,255,0.06)' : 'none',
                }}>
                  {isBot ? renderMessage(m.content) : m.content}
                </div>
                {!isBot && (
                  <div style={{
                    width: 34, height: 34,
                    background: '#1e40af',
                    borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, flexShrink: 0,
                  }}>👤</div>
                )}
              </div>
            );
          })}

          {loading && (
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8 }}>
              <div style={{
                width: 34, height: 34,
                background: 'linear-gradient(135deg, #1e40af, #1d4ed8)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16,
              }}>🏛️</div>
              <div style={{
                background: 'linear-gradient(135deg, #1e2d45, #162035)',
                padding: '13px 18px',
                borderRadius: '4px 16px 16px 16px',
                display: 'flex', gap: 5, alignItems: 'center',
                border: '1px solid rgba(255,255,255,0.06)',
              }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{
                    width: 7, height: 7, background: '#60a5fa', borderRadius: '50%',
                    animation: 'pulse 1.4s ease-in-out infinite',
                    animationDelay: `${i * 0.25}s`,
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggested Questions */}
        <div style={{
          background: '#080f1e',
          padding: '0 12px 10px',
          display: 'flex',
          gap: 7,
          overflowX: 'auto',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          scrollbarWidth: 'none',
        }}>
          {SUGGESTED.map((q, i) => (
            <button key={i} onClick={() => sendMessage(q)} disabled={loading} style={{
              background: 'rgba(37,99,235,0.15)',
              color: '#93c5fd',
              border: '1px solid rgba(37,99,235,0.3)',
              borderRadius: 20,
              padding: '5px 13px',
              fontSize: 12,
              cursor: loading ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              marginTop: 10,
              transition: 'all 0.2s',
              fontFamily: 'inherit',
            }}>
              {q}
            </button>
          ))}
        </div>

        {/* Input */}
        <div style={{
          background: '#0d1a2e',
          padding: '12px 14px',
          display: 'flex',
          gap: 10,
          alignItems: 'flex-end',
          borderTop: '1px solid rgba(255,255,255,0.06)',
        }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Hindi, English ya Hinglish mein poochein... (Enter to send)"
            style={{
              flex: 1,
              background: '#080f1e',
              border: '1px solid rgba(37,99,235,0.35)',
              borderRadius: 12,
              padding: '11px 14px',
              color: '#e8f0fe',
              fontSize: 14,
              resize: 'none',
              outline: 'none',
              fontFamily: 'inherit',
              lineHeight: 1.5,
              height: 44,
              minHeight: 44,
              maxHeight: 120,
              overflowY: 'auto',
            }}
            onInput={e => {
              e.target.style.height = '44px';
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
            }}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{
              background: loading || !input.trim() ? 'rgba(37,99,235,0.2)' : 'linear-gradient(135deg, #2563eb, #1d4ed8)',
              color: loading || !input.trim() ? '#4a6080' : '#fff',
              border: 'none',
              borderRadius: 12,
              width: 44, height: 44,
              cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
              fontSize: 18,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s',
              flexShrink: 0,
              boxShadow: loading || !input.trim() ? 'none' : '0 4px 12px rgba(37,99,235,0.4)',
            }}
          >➤</button>
        </div>

        {/* Footer */}
        <div style={{
          background: '#080f1e',
          padding: '8px',
          textAlign: 'center',
          color: '#334155',
          fontSize: 11,
          borderTop: '1px solid rgba(255,255,255,0.03)',
        }}>
          Census of India 2027 • Powered by Gemini AI • Official Manual Based
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #1e3a5f; border-radius: 4px; }
        textarea::placeholder { color: #334155; }
      `}</style>
    </div>
  );
}
