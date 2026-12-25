import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useApp } from '../store';

const QUICK = [
  'Hva passer til lam?',
  'Anbefal noe til fisk',
  'Hva er drikkeklart nå?',
  'Har du noe med bobler?',
  'Noe godt under 300 kr',
];

const INTRO =
  'God kveld! Jeg er din demosommelier. Spør meg hva som passer til middagen, eller hva du bør åpne i kveld. Svarene bygger på vinkjelleren din og en enkel lokal regelmodell – ikke ekte AI.';

export function SommelierPage() {
  const { chat, wines, sendMessage, openWineById } = useApp();
  const [input, setInput] = useState('');
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    sendMessage(text);
    setInput('');
  }

  return (
    <>
      <h1>Sommelier</h1>
      <p className="sub">Demo av sommeliersamtalen for Château V2.</p>

      <div className="chatBox" style={{ marginTop: 12 }}>
        <div className="chatLog" ref={logRef} aria-live="polite">
          {chat.length === 0 ? (
            <div className="msg ai">{INTRO}</div>
          ) : (
            chat.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                {m.text}
                {m.ids && m.ids.length > 0 && (
                  <div className="chips">
                    {m.ids.map((id) => {
                      const w = wines.find((x) => x.id === id);
                      return w ? (
                        <button key={id} className="chip" onClick={() => openWineById(w.id)}>
                          {w.name} {w.year}
                        </button>
                      ) : null;
                    })}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <div className="chatQuick">
          {QUICK.map((prompt) => (
            <button key={prompt} className="chip" onClick={() => sendMessage(prompt)}>
              {prompt}
            </button>
          ))}
        </div>

        <form className="chatForm" onSubmit={submit}>
          <input
            type="text"
            autoComplete="off"
            aria-label="Spør sommelieren"
            placeholder="Hva passer til middagen?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="primary" type="submit">
            Send
          </button>
        </form>
      </div>
    </>
  );
}
