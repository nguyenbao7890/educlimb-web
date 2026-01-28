import React, { useState, useEffect, useRef } from 'react';
import { Send, Zap, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import './App.css';

const RobotAI = () => {
  const API_KEY = "AIzaSyANd6pgylZLVDxChsoZp5B5BpZY1An-jGg"; 

  const [msgs, setMsgs] = useState([
    { role: 'ai', content: 'Xin chào! Mình là Robot Leo Núi 🏔️. Bạn cần giải bài tập hay tìm tài liệu nào không?' }
  ]);
  const [inp, setInp] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: "smooth" }) }, [msgs]);

  const handleSend = async () => {
    if (!inp.trim()) return;
    
    const userMsg = { role: 'user', content: inp };
    setMsgs(prev => [...prev, userMsg]);
    setInp('');
    setLoading(true);

    try {
      const genAI = new GoogleGenerativeAI(API_KEY);
      // 🔥 SỬA LỖI QUAN TRỌNG: Đổi model từ 'gemini-pro' sang 'gemini-1.5-flash'
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      
      const result = await model.generateContent(userMsg.content);
      const response = await result.response;
      const text = response.text();

      setMsgs(prev => [...prev, { role: 'ai', content: text }]);
    } catch (error) {
      console.error(error);
      setMsgs(prev => [...prev, { role: 'ai', content: `⚠️ Lỗi kết nối: ${error.message}. Hãy thử lại nhé!` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card ai-container">
      <div className="ai-header">
        <div className="ai-avatar"><Bot color="white" size={24} /></div>
        <div>
          <h3 style={{ margin: 0, color: '#0f172a', display:'flex', alignItems:'center', gap:5 }}>Trợ Lý EduClimb <Sparkles size={16} fill="#f97316" color="#f97316"/></h3>
          <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 'bold' }}>● Đang trực tuyến</span>
        </div>
      </div>

      <div className="ai-chat-box">
        {msgs.map((m, i) => (
          <div key={i} className={`chat-row ${m.role}`}>
            {m.role === 'ai' && <div className="chat-icon ai"><Zap size={16} fill="#0ea5e9"/></div>}
            <div className={`chat-bubble ${m.role}`}>
              {m.content.split('\n').map((line, idx) => <span key={idx}>{line}<br/></span>)}
            </div>
            {m.role === 'user' && <div className="chat-icon user"><User size={16} color="white"/></div>}
          </div>
        ))}
        {loading && <div className="ai-loading"><Loader2 className="animate-spin" size={16}/> Robot đang suy nghĩ...</div>}
        <div ref={scrollRef} />
      </div>

      <div className="ai-input-area">
        <input 
          className="input-field" 
          value={inp} 
          onChange={e => setInp(e.target.value)} 
          onKeyDown={e => e.key === 'Enter' && handleSend()} 
          placeholder="Nhập câu hỏi..."
        />
        <button className="btn btn-primary" onClick={handleSend} disabled={loading} style={{width:'auto', padding:'0 15px'}}>
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default RobotAI;