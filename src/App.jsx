import React, { useState } from 'react';
import {
  BrainCircuit, MessageSquare, Mic, Image, Palette,
  FileText, Video, Code, Globe, Settings, Plus,
  Send, Paperclip, Menu, X, Sparkles, AudioLines,
  ScanSearch, Languages, ChevronDown
} from 'lucide-react';

const tools = [
  { name: 'AI Chat', icon: MessageSquare, desc: 'Ask anything' },
  { name: 'Voice Assistant', icon: Mic, desc: 'Talk with Maddy' },
  { name: 'Image Studio', icon: Image, desc: 'Create and edit images' },
  { name: 'Pantone Studio', icon: Palette, desc: 'Find and match colours' },
  { name: 'Documents', icon: FileText, desc: 'PDF, Word and Excel' },
  { name: 'Video Studio', icon: Video, desc: 'Create and edit videos' },
  { name: 'Coding AI', icon: Code, desc: 'Generate code' },
  { name: 'Image Analysis', icon: ScanSearch, desc: 'Inspect your images' },
  { name: 'Translation', icon: Languages, desc: 'Tamil and English' },
  { name: 'Website AI', icon: Globe, desc: 'Build websites' }
];

export default function App() {
  const [active, setActive] = useState('AI Chat');
  const [message, setMessage] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);

  function sendMessage() {
    if (!message.trim()) return;
    alert('AI connection will be added in the next step.');
    setMessage('');
  }

  return (
    <div className="app">
      <aside className={`sidebar ${mobileMenu ? 'show' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><BrainCircuit size={27}/></div>
          <div>
            <h2>MADDY AI</h2>
            <span>YOUR PERSONAL AI</span>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X/>
          </button>
        </div>

        <button className="new-chat" onClick={() => setActive('AI Chat')}>
          <Plus size={18}/> New Conversation
        </button>

        <p className="side-heading">AI WORKSPACE</p>
        <nav>
          {tools.map(tool => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.name}
                className={`nav-item ${active === tool.name ? 'active' : ''}`}
                onClick={() => {
                  setActive(tool.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19}/>
                <span>{tool.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="nav-item">
            <Settings size={19}/><span>Settings</span>
          </button>
          <div className="profile">
            <div className="avatar">M</div>
            <div>
              <strong>My Account</strong>
              <small>Personal Workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileMenu(true)}>
            <Menu/>
          </button>
          <div className="page-title">
            <span>Workspace</span>
            <ChevronDown size={15}/>
            <strong>{active}</strong>
          </div>
          <div className="top-actions">
            <span className="online-dot"></span>
            <span className="online-text">System Ready</span>
            <div className="top-avatar">M</div>
          </div>
        </header>

        <section className="workspace">
          <div className="welcome">
            <div className="welcome-icon"><Sparkles size={25}/></div>
            <p className="eyebrow">YOUR PERSONAL AI ASSISTANT</p>
            <h1>Welcome to <span>MADDY AI</span></h1>
            <p className="welcome-desc">
              Your intelligent assistant for creativity, productivity and everyday work.
            </p>
          </div>

          <div className="assistant-card">
            <div className="assistant-top">
              <div className="assistant-symbol"><AudioLines size={25}/></div>
              <div>
                <h3>Meet Maddy</h3>
                <p>Your AI assistant is ready to help</p>
              </div>
              <span className="ready-label">READY</span>
            </div>
            <div className="voice-center">
              <div className="voice-orbit orbit-one"></div>
              <div className="voice-orbit orbit-two"></div>
              <div className="voice-button"><Mic size={31}/></div>
            </div>
            <h3 className="voice-title">Talk to Maddy</h3>
            <p className="voice-desc">Voice assistant and wake word “Maddy” will be connected in a later step.</p>
            <button className="voice-start" onClick={() => setActive('Voice Assistant')}>
              <Mic size={17}/> Open Voice Assistant
            </button>
          </div>

          <div className="section-heading">
            <div>
              <h2>Explore AI Tools</h2>
              <p>Everything you need, in one workspace.</p>
            </div>
          </div>

          <div className="tool-grid">
            {tools.map(tool => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.name}
                  className="tool-card"
                  onClick={() => setActive(tool.name)}
                >
                  <div className="tool-icon"><Icon size={22}/></div>
                  <h3>{tool.name}</h3>
                  <p>{tool.desc}</p>
                </button>
              );
            })}
          </div>

          <div className="chat-panel">
            <div className="chat-heading">
              <div className="chat-icon"><BrainCircuit size={20}/></div>
              <div>
                <h3>Ask Maddy anything</h3>
                <p>Start a conversation with your AI assistant.</p>
              </div>
            </div>
            <div className="chat-input">
              <button className="attach-button"><Paperclip size={19}/></button>
              <input
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                placeholder="Message Maddy..."
              />
              <button className="send-button" onClick={sendMessage}>
                <Send size={18}/>
              </button>
            </div>
            <p className="input-note">MADDY AI can make mistakes. Verify important information.</p>
          </div>

          <footer>© 2026 MADDY AI · Your personal intelligent workspace</footer>
        </section>
      </main>
    </div>
  );
}
