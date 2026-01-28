import React, { useState, useEffect, useRef } from 'react';
import { supabase } from './supabaseClient';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { MountainSnow, Map, Backpack, Compass, LogOut, Loader2, Plus, Zap, Send, Heart, MessageCircle, Upload, FileText, Video, Link as LinkIcon, Radio, Bell, Coins, Gift, Award } from 'lucide-react';
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as XLSX from 'xlsx'; 
import { format, differenceInDays, parseISO } from 'date-fns';
import confetti from 'canvas-confetti'; // Hiệu ứng pháo giấy
import './App.css';
import { EDTECH_TOOLS } from './data';
import RobotAI from './RobotAI';

// --- 1. AUTH SCREEN (Màn hình Đăng nhập/Đăng ký) ---
const AuthScreen = () => {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mode, setMode] = useState('login'); 
  const [role, setRole] = useState('student');

  const handleAuth = async (e) => {
    e.preventDefault();
    if (!supabase) return alert("Chưa kết nối Supabase!");
    setLoading(true);
    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          // Tặng 100 vàng khi tạo nick mới
          await supabase.from('profiles').insert([{ id: data.user.id, email, name, role, avatar: `https://ui-avatars.com/api/?name=${name}&background=0ea5e9&color=fff`, gold_coins: 100 }]);
          alert("🎉 Đăng ký thành công! Bạn nhận được 100 Tiền Vàng khởi nghiệp!");
          setMode('login');
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) { alert("⚠️ Lỗi: " + error.message); } finally { setLoading(false); }
  };

  return (
    <div className="center-screen">
      <div className="glass-card" style={{width: 480, textAlign: 'center', borderBottom: '6px solid #0ea5e9', '--order': 1}}>
        <div style={{display:'flex', justifyContent:'center', marginBottom:25}}>
           <div style={{background:'linear-gradient(135deg, #0ea5e9, #22c55e)', padding:18, borderRadius:24, boxShadow:'0 10px 25px rgba(14, 165, 233, 0.4)'}}>
             <MountainSnow size={60} color="white"/>
           </div>
        </div>
        <h1 style={{marginBottom:10, fontSize:'2.2rem', color:'#0ea5e9'}}>EduClimb</h1>
        <p style={{marginBottom:30, color:'#64748b', fontWeight:600, fontSize:'1.1rem'}}>Chinh phục đỉnh cao tri thức</p>

        {mode === 'register' && (
          <div style={{display:'flex', gap:15, marginBottom:25}}>
             <button type="button" onClick={()=>setRole('student')} className={`btn ${role==='student'?'btn-primary':''}`} style={{flex:1, background:role!=='student'?'#f1f5f9':'', color:role!=='student'?'#64748b':'', boxShadow:role!=='student'?'none':''}}>🧗 Học Sinh</button>
             <button type="button" onClick={()=>setRole('teacher')} className={`btn ${role==='teacher'?'btn-primary':''}`} style={{flex:1, background:role!=='teacher'?'#f1f5f9':'', color:role!=='teacher'?'#64748b':'', boxShadow:role!=='teacher'?'none':''}}>👨‍✈️ Trưởng Đoàn</button>
          </div>
        )}

        <form onSubmit={handleAuth}>
          {mode === 'register' && <input className="input-field" placeholder="Tên nhà thám hiểm" value={name} onChange={e=>setName(e.target.value)} required />}
          <input className="input-field" placeholder="Email (Gmail)" value={email} onChange={e=>setEmail(e.target.value)} required />
          <input className="input-field" type="password" placeholder="Mật khẩu" value={password} onChange={e=>setPassword(e.target.value)} required />
          <button disabled={loading} className="btn btn-primary" style={{width:'100%', fontSize:'1.1rem'}}>
            {loading ? <Loader2 className="animate-spin"/> : (mode==='login' ? '🚀 Bắt Đầu Leo Núi' : '✨ Tạo Hộ Chiếu Mới')}
          </button>
        </form>
        <p style={{marginTop:25, cursor:'pointer', color:'#0ea5e9', fontWeight:'800'}} onClick={()=>setMode(mode==='login'?'register':'login')}>
          {mode==='login' ? 'Chưa có tài khoản? Đăng ký nhận 100 Vàng!' : 'Quay lại đăng nhập'}
        </p>
      </div>
    </div>
  );
};

// --- 2. SIDEBAR (THANH BÊN) - CÓ HIỂN THỊ TIỀN VÀNG ---
const Sidebar = ({ logout, role, name, gold, refreshProfile }) => {
  const loc = useLocation();
  return (
    <aside className="sidebar">
      <div className="logo-area"><MountainSnow strokeWidth={2.5}/> EduClimb</div>
      
      {/* Hiển thị Tiền Vàng */}
      <div className="gold-badge">
        <Coins size={28} className="gold-icon-anim" fill="#f59e0b" color="#b45309"/> 
        <span>{gold} Vàng</span>
      </div>

      <div style={{padding:15, background:'#f0f9ff', borderRadius:16, marginBottom:20, display:'flex', alignItems:'center', gap:12, border:'2px solid #bae6fd'}}>
        <div style={{width:45, height:45, borderRadius:'50%', background:'linear-gradient(135deg, #0ea5e9, #22c55e)', color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'900', fontSize:'1.2rem', border:'3px solid white', boxShadow:'0 4px 10px rgba(0,0,0,0.1)'}}>{name?.charAt(0)}</div>
        <div>
           <div style={{fontWeight:'800', fontSize:'1rem', color:'#0f172a'}}>{name}</div>
           <div style={{fontSize:'0.85rem', color:'#0ea5e9', fontWeight:700}}>{role==='teacher'?'Trưởng Đoàn (GV)':'Nhà Thám Hiểm'}</div>
        </div>
      </div>
      <nav style={{flex:1}}>
        <Link to="/" className={`nav-item ${loc.pathname==='/'?'active':''}`}><Compass size={22}/> Trạm Chỉ Huy</Link>
        <Link to="/classes" className={`nav-item ${loc.pathname.includes('/class')?'active':''}`}><Map size={22}/> Các Chuyến Đi</Link>
        {/* Thay thế Lịch học bằng Trạm Nghỉ Chân */}
        <Link to="/rest-station" className={`nav-item ${loc.pathname==='/rest-station'?'active':''}`}><Gift size={22}/> Trạm Nghỉ Chân</Link>
        <Link to="/ai" className={`nav-item ${loc.pathname==='/ai'?'active':''}`}><Zap size={22}/> Trợ Lý AI</Link>
        <Link to="/edtech" className={`nav-item ${loc.pathname==='/edtech'?'active':''}`}><Backpack size={22}/> Túi Đồ Nghề</Link>
      </nav>
      <button onClick={logout} className="nav-item" style={{marginTop:'auto', color:'#ef4444', background:'#fef2f2'}}><LogOut size={22}/> Rời Trạm</button>
    </aside>
  );
};

// --- 3. TÍNH NĂNG MỚI: TRẠM NGHỈ CHÂN (GAMIFICATION - KIẾM VÀNG) ---
const RestStation = ({ user, refreshProfile }) => {
  const [question, setQuestion] = useState(null);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [result, setResult] = useState(null); // 'correct' | 'wrong' | null
  const [loading, setLoading] = useState(false);

  // Lấy câu hỏi ngẫu nhiên từ Database
  const fetchQuestion = async () => {
    setLoading(true); setResult(null); setSelectedOpt(null);
    // Lấy tất cả ID câu hỏi
    const { data: allIds } = await supabase.from('quiz_questions').select('id');
    if (allIds && allIds.length > 0) {
      const randomId = allIds[Math.floor(Math.random() * allIds.length)].id;
      const { data } = await supabase.from('quiz_questions').select('*').eq('id', randomId).single();
      setQuestion(data);
    }
    setLoading(false);
  };

  useEffect(() => { fetchQuestion(); }, []);

  const handleAnswer = async () => {
    if (!selectedOpt || result) return;

    if (selectedOpt === question.correct_answer) {
      setResult('correct');
      // Bắn pháo giấy chúc mừng
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
      // Cộng tiền vàng vào tài khoản
      const newGold = (user.gold_coins || 0) + question.reward;
      await supabase.from('profiles').update({ gold_coins: newGold }).eq('id', user.id);
      alert(`🎉 Chính xác! Bạn nhận được ${question.reward} Vàng.`);
      refreshProfile(); // Cập nhật lại số vàng trên Sidebar ngay lập tức
    } else {
      setResult('wrong');
      alert("😅 Rất tiếc, sai rồi! Hãy thử lại lần sau.");
    }
    // Tự động chuyển câu sau 2 giây
    setTimeout(fetchQuestion, 2000);
  };

  return (
    <div>
      <div className="hero-banner" style={{background:'linear-gradient(135deg, #f59e0b, #d97706)'}}>
        <h1>⛺ Trạm Nghỉ Chân & Tiếp Sức</h1>
        <p>Trả lời câu hỏi đố vui để kiếm Tiền Vàng mua vật phẩm hỗ trợ!</p>
      </div>
      
      <div className="glass-card" style={{'--order': 1, textAlign:'center', maxWidth: 700, margin:'0 auto'}}>
        {loading || !question ? <Loader2 className="animate-spin" size={40} color="#f59e0b"/> : (
          <>
            <div style={{marginBottom:25}}>
              <span style={{background:'#fffbeb', color:'#b45309', padding:'5px 15px', borderRadius:20, fontWeight:'bold', border:'2px solid #f59e0b'}}>Phần thưởng: +{question.reward} Vàng 💰</span>
            </div>
            <h2 style={{marginBottom:30, color:'#1e293b', fontSize:'1.5rem'}}>{question.question}</h2>
            <div style={{display:'grid', gap:15, textAlign:'left'}}>
              {question.options.map((opt, i) => {
                let statusClass = '';
                if (result && opt === question.correct_answer) statusClass = 'correct';
                else if (result === 'wrong' && opt === selectedOpt) statusClass = 'wrong';
                else if (selectedOpt === opt) statusClass = 'selected';
                
                return (
                  <div key={i} className={`quiz-option ${statusClass}`} onClick={() => !result && setSelectedOpt(opt)}>
                    <div style={{width:40, height:40, background: statusClass.includes('correct')?'#22c55e':(statusClass.includes('wrong')?'#ef4444':'#e0f2fe'), color:'white', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:'bold', marginRight:15, border:'3px solid white', boxShadow:'0 4px 10px rgba(0,0,0,0.1)'}}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <span style={{fontSize:'1.1rem'}}>{opt}</span>
                  </div>
                )
              })}
            </div>
            <button className="btn btn-primary" style={{marginTop:30, width:'100%', fontSize:'1.2rem', background:'var(--color-warning)', boxShadow:'0 6px 0 #b45309'}} onClick={handleAnswer} disabled={result !== null}>
              {result ? (result === 'correct' ? '🎉 CHÍNH XÁC!' : '😅 SAI RỒI') : 'CHỐT ĐÁP ÁN'}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

// --- 4. BẢNG TIN (Giao diện sinh động) ---
const NewsFeed = ({ user }) => {
  const [posts, setPosts] = useState([]);
  const [newContent, setNewContent] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newLink, setNewLink] = useState('');
  
  const fetchNews = async () => {
    const { data: dbPosts } = await supabase.from('news').select(`*, likes(user_id)`).order('created_at', { ascending: false });
    const { data: assignments } = await supabase.from('assignments').select('*, classes(name)');
    const systemAlerts = [];
    if (assignments) {
      assignments.forEach(ass => {
        const daysLeft = differenceInDays(parseISO(ass.deadline), new Date());
        if (daysLeft >= 0 && daysLeft <= 3) {
          systemAlerts.push({
            id: `sys_${ass.id}`, type: 'system', author_name: 'Hệ Thống Nhắc Nhở', author_role: 'Trợ Lý Ảo',
            content: `🚨 Báo động! Thử thách "${ass.title}" (Đoàn ${ass.classes.name}) chỉ còn ${daysLeft===0?'vài giờ':daysLeft+' ngày'}. Nộp ngay để không bị trừ điểm!`,
            created_at: new Date().toISOString(), likes: [] 
          });
        }
      });
    }
    setPosts([...systemAlerts, ...(dbPosts||[])].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)));
  };
  useEffect(() => { fetchNews(); }, []);

  const handlePost = async () => {
    if (!newContent) return;
    await supabase.from('news').insert([{ content: newContent, image_url: newImage, link_url: newLink, author_name: user.name, author_role: user.role==='teacher'?'Trưởng Đoàn':'Nhà Thám Hiểm' }]);
    setNewContent(''); setNewImage(''); setNewLink(''); fetchNews();
  };
  const handleLike = async (postId, currentLikes) => {
    if (typeof postId === 'string' && postId.startsWith('sys_')) return; 
    const hasLiked = currentLikes.some(l => l.user_id === user.id);
    if (hasLiked) await supabase.from('likes').delete().eq('news_id', postId).eq('user_id', user.id);
    else await supabase.from('likes').insert([{ news_id: postId, user_id: user.id }]);
    fetchNews();
  };

  return (
    <div style={{maxWidth: 750, margin: '0 auto'}}>
      {user.role === 'teacher' && (
        <div className="glass-card" style={{'--order': 1, border:'3px solid #22c55e'}}>
          <h3 style={{marginBottom:15, color:'#15803d', display:'flex', alignItems:'center', gap:10}}><Bell fill="#22c55e"/> Loa Thông Báo Trưởng Đoàn</h3>
          <textarea className="input-field" rows="3" placeholder="Chia sẻ tin tức, hình ảnh, nhiệm vụ mới..." value={newContent} onChange={e=>setNewContent(e.target.value)}/>
          <div style={{display:'flex', gap:10, marginBottom:15}}>
             <input className="input-field" style={{marginBottom:0, fontSize:'0.95rem'}} placeholder="Link ảnh minh họa (URL)..." value={newImage} onChange={e=>setNewImage(e.target.value)}/>
             <input className="input-field" style={{marginBottom:0, fontSize:'0.95rem'}} placeholder="Đường link đính kèm..." value={newLink} onChange={e=>setNewLink(e.target.value)}/>
          </div>
          <button className="btn btn-success" style={{width:'100%', fontSize:'1.1rem'}} onClick={handlePost}><Send size={20}/> Đăng Tin Lên Bảng</button>
        </div>
      )}
      {posts.map((p, idx) => (
        <div key={p.id} className="glass-card" style={{'--order': idx+2, padding:0, overflow:'hidden', border: p.type==='system'?'3px solid #f97316':'2px solid white'}}>
          {p.type==='system' && <div style={{background:'#f97316', color:'white', padding:'8px 15px', fontWeight:'bold', fontSize:'0.9rem', display:'flex', alignItems:'center', gap:5}}><Bell size={16} fill="white"/> THÔNG BÁO TỰ ĐỘNG</div>}
          <div style={{padding:25}}>
            <div className="news-header">
              <div className="news-avatar" style={{background: p.type==='system'?'#fff7ed':'#e0f2fe', border: p.type==='system'?'2px solid #f97316':'2px solid #0ea5e9'}}>
                 {p.type==='system' ? <Zap size={24} color="#c2410c" fill="#c2410c"/> : <span style={{fontWeight:'900', color:'#0ea5e9', fontSize:'1.2rem'}}>{p.author_name.charAt(0)}</span>}
              </div>
              <div>
                <div className="news-author">{p.author_name}</div>
                <div className="news-time" style={{fontWeight:600, color:'#0ea5e9'}}>{p.author_role} • {format(parseISO(p.created_at), 'dd/MM HH:mm')}</div>
              </div>
            </div>
            <div className="news-content" style={p.type==='system'?{fontWeight:'bold', color:'#c2410c', fontSize:'1.1rem'}:{}}>{p.content}</div>
            {p.image_url && <img src={p.image_url} className="news-image" alt="post" style={{boxShadow:'var(--shadow-pop)'}}/>}
            {p.link_url && <a href={p.link_url} target="_blank" className="btn btn-primary" style={{width:'100%', textDecoration:'none', marginBottom:15, background:'#0ea5e9', boxShadow:'0 6px 0 #0284c7'}}>🔗 Truy cập liên kết</a>}
            <div className="news-actions">
              <button className={`action-btn ${p.likes?.some(l=>l.user_id===user.id) ? 'liked' : ''}`} onClick={()=>handleLike(p.id, p.likes)} style={{fontSize:'1rem'}}>
                <Heart size={24} fill={p.likes?.some(l=>l.user_id===user.id) ? '#ef4444' : 'none'} className={p.likes?.some(l=>l.user_id===user.id)?'heart-pop':''}/> {p.likes?.length || 0} Thả tim
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// --- 5. CÁC COMPONENT KHÁC (Gữ nguyên logic, cập nhật UI động) ---
const ClassDetail = ({ user }) => {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('feed');
  return (
    <div>
      <div className="hero-banner" style={{'--order': 1}}><h1>⛺ Trạm Dừng Chân #{id}</h1><p>Khu vực tập kết và nhận nhiệm vụ.</p></div>
      <div className="glass-card" style={{display:'flex', gap:15, flexWrap:'wrap', '--order': 2, padding:15, background:'rgba(255,255,255,0.6)'}}>
        {['feed:📜 Thử Thách', 'materials:🎒 Kho Báu', 'forum:📻 Bộ Đàm', 'members:👥 Đồng Đội'].map(item => {
          const [key, label] = item.split(':');
          return <button key={key} onClick={()=>setActiveTab(key)} className={`btn ${activeTab===key?'btn-primary':''}`} style={{flex:1, background:activeTab!==key&&'white', color:activeTab!==key&&'#64748b', boxShadow:activeTab!==key&&'0 4px 0 #cbd5e1', border:activeTab!==key&&'2px solid #e2e8f0'}}>{label}</button>
        })}
      </div>
      {activeTab==='feed' && <ClassAssignments classId={id} user={user} />}
      {activeTab==='materials' && <MaterialLibrary classId={id} user={user} />}
      {activeTab==='forum' && <WalkieTalkie classId={id} user={user} />}
      {activeTab==='members' && <ClassMembers classId={id} user={user} />}
    </div>
  );
};

const WalkieTalkie = ({ classId, user }) => {
  const [msgs, setMsgs] = useState([]); const [txt, setTxt] = useState('');
  useEffect(() => { const load=async()=>{const{data}=await supabase.from('forum_posts').select('*').eq('class_id',classId).order('created_at',{ascending:true});if(data)setMsgs(data)}; load(); const t=setInterval(load,3000); return ()=>clearInterval(t); }, [classId]);
  const send = async()=>{if(txt){await supabase.from('forum_posts').insert([{class_id:classId, user_id:user.id, user_name:user.name, content:txt}]); setTxt('');}};
  return (
    <div className="glass-card" style={{'--order': 3, height: 550, display:'flex', flexDirection:'column', background:'rgba(255,255,255,0.8)', border:'3px solid #0ea5e9'}}>
       <div style={{paddingBottom:15, borderBottom:'2px solid #e2e8f0', fontWeight:'900', color:'#0ea5e9', display:'flex', gap:10, fontSize:'1.2rem'}}><Radio color="#0ea5e9" fill="#e0f2fe"/> Kênh Bộ Đàm Chung</div>
       <div style={{flex:1, overflowY:'auto', padding:20, display:'flex', flexDirection:'column', gap:10}}>
         {msgs.map(m=><div key={m.id} className={`chat-bubble ${m.user_id===user.id?'chat-mine':'chat-other'}`} style={{boxShadow:'var(--shadow-pop)'}}><div style={{fontSize:'0.8rem',fontWeight:'800',marginBottom:4,opacity:0.9}}>{m.user_name}</div>{m.content}</div>)}
       </div>
       <div style={{display:'flex', gap:15, marginTop:15, background:'white', padding:15, borderRadius:16}}>
         <input className="input-field" style={{marginBottom:0}} value={txt} onChange={e=>setTxt(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()} placeholder="Nhập tin nhắn..."/>
         <button className="btn btn-primary" onClick={send} style={{width:'auto', padding:'0 25px'}}><Send/></button>
       </div>
    </div>
  );
};

const MaterialLibrary = ({ classId, user }) => {
  const [mats, setMats] = useState([]); const [title, setTitle] = useState(''); const [link, setLink] = useState(''); const [type, setType] = useState('link');
  const loadMats = async () => { const {data} = await supabase.from('materials').select('*').eq('class_id',classId).order('created_at',{ascending:false}); if(data) setMats(data); };
  useEffect(() => { loadMats(); }, [classId]);
  const addMat = async () => { if(title&&link){await supabase.from('materials').insert([{class_id:classId, title, url:link, type}]); setTitle(''); setLink(''); loadMats();} };
  return (
    <div>
      {user.role==='teacher' && <div className="glass-card" style={{'--order':3, border:'3px dashed #f97316', background:'#fff7ed'}}>
          <h3 style={{color:'#c2410c'}}>📤 Đóng Gói Hành Trang (Upload)</h3>
          <div style={{display:'flex', gap:15, marginTop:15}}>
             <input className="input-field" placeholder="Tên tài liệu..." value={title} onChange={e=>setTitle(e.target.value)} style={{flex:2}}/>
             <select className="input-field" style={{flex:1}} value={type} onChange={e=>setType(e.target.value)}><option value="link">Link Web</option><option value="video">Video</option><option value="pdf">PDF</option></select>
          </div>
          <input className="input-field" placeholder="Dán đường link (Drive, Youtube...)" value={link} onChange={e=>setLink(e.target.value)}/>
          <button className="btn btn-primary" style={{background:'#f97316', boxShadow:'0 6px 0 #c2410c', width:'100%'}} onClick={addMat}><Upload size={20}/> Lưu vào Kho Báu</button>
      </div>}
      <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:25}}>
        {mats.map((m,i)=>(
          <div key={m.id} className="glass-card" style={{'--order':i+4, padding:25, textAlign:'center', cursor:'pointer', borderBottom:`5px solid ${m.type==='video'?'#ef4444':(m.type==='pdf'?'#f97316':'#0ea5e9')}`}} onClick={()=>window.open(m.url)}>
            <div style={{width:60, height:60, borderRadius:16, background: m.type==='video'?'#fee2e2':(m.type==='pdf'?'#ffedd5':'#e0f2fe'), margin:'0 auto 15px', display:'flex', alignItems:'center', justifyContent:'center', border:'3px solid white', boxShadow:'var(--shadow-pop)'}}>
              {m.type==='video'?<Video size={28} color="#ef4444"/>:(m.type==='pdf'?<FileText size={28} color="#f97316"/>:<LinkIcon size={28} color="#0ea5e9"/>)}
            </div>
            <h4 style={{fontSize:'1.1rem', margin:0, fontWeight:800}}>{m.title}</h4>
            <span style={{fontSize:'0.85rem', color:'#64748b', fontWeight:700, textTransform:'uppercase', background:'rgba(255,255,255,0.5)', padding:'2px 8px', borderRadius:10, marginTop:5, display:'inline-block'}}>{m.type}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const ClassAssignments = ({ classId, user }) => {
  const [assignments, setAssignments] = useState([]);
  useEffect(() => { supabase.from('assignments').select('*').eq('class_id', classId).then(({data})=>setAssignments(data||[])) }, [classId]);
  const createAss = async () => { const t=prompt("Tên thử thách:"); const d=prompt("Hạn chót (YYYY-MM-DD):"); if(t&&d) { await supabase.from('assignments').insert([{class_id:classId, title:t, deadline:d}]); window.location.reload(); }};
  return (
    <div className="glass-card" style={{'--order':3}}>
      <div style={{display:'flex', justifyContent:'space-between', marginBottom:25}}><h3>Danh sách nhiệm vụ</h3>{user.role==='teacher'&&<button className="btn btn-success" onClick={createAss}><Plus/> Thêm nhiệm vụ</button>}</div>
      {assignments.map(a=><AssignmentItem key={a.id} assignment={a} user={user}/>)}
    </div>
  );
};

const AssignmentItem = ({ assignment, user }) => {
  const [mySub, setMySub] = useState(null); const [link, setLink] = useState('');
  useEffect(()=>{supabase.from('submissions').select('*').eq('assignment_id',assignment.id).then(({data})=>{if(data)setMySub(data.find(s=>s.student_id===user.id))})},[]);
  const submit=async()=>{if(link){await supabase.from('submissions').insert([{assignment_id:assignment.id, student_id:user.id, student_name:user.name, file_url:link}]); alert("✅ Đã nộp!"); window.location.reload();}};
  return (
    <div style={{border:'3px solid #e2e8f0', padding:20, borderRadius:20, marginBottom:15, background: mySub?'#f0fdf4':'white', boxShadow:'var(--shadow-pop)'}}>
      <div style={{fontWeight:800, display:'flex', justifyContent:'space-between', fontSize:'1.1rem'}}>{assignment.title} <span style={{color:'#f97316', background:'#fff7ed', padding:'5px 10px', borderRadius:10, border:'2px solid #fdba74'}}>Hạn: {assignment.deadline}</span></div>
      {user.role==='student'&&(mySub?<div style={{marginTop:15, color:'#15803d', fontWeight:800, display:'flex', alignItems:'center', gap:10}}><Award size={24} fill="#22c55e"/> Đã hoàn thành! Điểm: <span style={{fontSize:'1.3rem', color:'#f97316'}}>{mySub.score||'...'}</span></div>:<div style={{display:'flex', gap:15, marginTop:15}}><input className="input-field" style={{marginBottom:0}} placeholder="Link bài làm..." onChange={e=>setLink(e.target.value)}/><button className="btn btn-primary" onClick={submit}>Nộp Bài</button></div>)}
    </div>
  )
};

const ClassMembers = ({ classId, user }) => {
  const [members, setMembers] = useState([]);
  useEffect(() => { supabase.from('class_members').select('*').eq('class_id', classId).then(({data})=>setMembers(data||[])) }, [classId]);
  const handleUpload = (e) => {
    const reader = new FileReader();
    reader.onload = async (evt) => {
      const data = XLSX.utils.sheet_to_json(XLSX.read(evt.target.result, {type:'binary'}).Sheets[XLSX.read(evt.target.result, {type:'binary'}).SheetNames[0]]);
      await supabase.from('class_members').insert(data.map(r=>({class_id:classId, student_email:r.email, student_name:r.name})));
      alert("✅ Đã thêm!"); window.location.reload();
    };
    reader.readAsBinaryString(e.target.files[0]);
  };
  return (
    <div className="glass-card" style={{'--order':3}}>
      <div style={{display:'flex', justifyContent:'space-between', marginBottom:25}}><h3>Đồng đội ({members.length})</h3>{user.role==='teacher'&&<div className="btn btn-success" style={{position:'relative'}}><Upload/> Nhập Excel<input type="file" onChange={handleUpload} style={{position:'absolute', opacity:0, width:'100%', height:'100%', cursor:'pointer'}}/></div>}</div>
      {members.map((m,i)=><div key={i} style={{padding:15, borderBottom:'2px solid #f1f5f9', display:'flex', alignItems:'center', gap:15, fontWeight:700}}><div style={{width:12, height:12, borderRadius:'50%', background:'#22c55e', boxShadow:'0 0 0 4px #dcfce7'}}></div>{m.student_name} <span style={{color:'#64748b', fontWeight:600}}>({m.student_email})</span></div>)}
    </div>
  )
};

const ClassesList = ({ role, userId, userName }) => {
  const [classes, setClasses] = useState([]); const navigate = useNavigate();
  useEffect(() => { supabase.from('classes').select('*').then(({data})=>setClasses(data||[])) }, []);
  const create = async () => { const n=prompt("Tên chuyến đi:"); if(n) { await supabase.from('classes').insert([{name:n, teacher_id:userId, teacher_name:userName}]); window.location.reload(); }};
  return (
    <div><div style={{display:'flex', justifyContent:'space-between', marginBottom:25}}><h2>🗺️ Bản Đồ Các Chuyến Đi</h2>{role==='teacher'&&<button className="btn btn-success" onClick={create}><Plus/> Mở Tuyến Mới</button>}</div>
    <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:25}}>{classes.map((c,i)=><div key={c.id} className="glass-card" style={{'--order':i+1, padding:0, overflow:'hidden', borderBottom:'6px solid #0ea5e9'}}>
       <div style={{background:'linear-gradient(135deg, #0ea5e9, #22c55e)', padding:25, color:'white'}}><h3 style={{margin:0, fontSize:'1.3rem'}}>{c.name}</h3><div style={{fontSize:'0.9rem', opacity:0.9, marginTop:8, fontWeight:700}}>Dẫn đoàn: {c.teacher_name}</div></div>
       <div style={{padding:25}}><button className="btn btn-primary" style={{width:'100%', background:'white', color:'#0ea5e9', border:'3px solid #0ea5e9', boxShadow:'none'}} onClick={()=>navigate(`/class/${c.id}`)}>Tham Gia Ngay</button></div>
    </div>)}</div></div>
  );
};

// --- MAIN APP ---
const App = () => {
  const [session, setSession] = useState(null); const [profile, setProfile] = useState(null); const [loading, setLoading] = useState(true);
  const fetchProfile = async (uid) => { const {data} = await supabase.from('profiles').select('*').eq('id', uid).single(); if(data) setProfile(data); setLoading(false); };
  useEffect(() => { if(!supabase) return setLoading(false); supabase.auth.getSession().then(({data:{session}})=>{ setSession(session); if(session) fetchProfile(session.user.id); else setLoading(false); }); supabase.auth.onAuthStateChange((_e, session)=>{ setSession(session); if(session) fetchProfile(session.user.id); else setProfile(null); }); }, []);
  if(loading) return <div className="center-screen" style={{color:'#0ea5e9', fontWeight:'900', fontSize:'1.8rem'}}>🏔️ Đang tải dữ liệu...</div>;
  if(!session || !profile) return <AuthScreen/>;
  return (
    <Router>
      <div className="app-container">
        <Sidebar logout={()=>supabase.auth.signOut()} role={profile.role} name={profile.name} gold={profile.gold_coins} refreshProfile={()=>fetchProfile(session.user.id)}/>
        <main className="main-area">
          <Routes>
            <Route path="/" element={<div><div className="hero-banner" style={{'--order':1}}><h1>Xin chào, {profile.name}! 👋</h1><p>Hôm nay bạn muốn chinh phục ngọn núi nào?</p></div><NewsFeed user={{...profile, id: session.user.id}}/></div>}/>
            <Route path="/classes" element={<ClassesList role={profile.role} userId={profile.id} userName={profile.name}/>}/>
            <Route path="/class/:id" element={<ClassDetail user={{...profile, id: session.user.id}}/>}/>
            <Route path="/rest-station" element={<RestStation user={{...profile, id: session.user.id}} refreshProfile={()=>fetchProfile(session.user.id)}/>}/>
            <Route path="/ai" element={<RobotAI/>}/>
            <Route path="/edtech" element={<div style={{display:'grid', gap:20, gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))'}}>{EDTECH_TOOLS.map((t,i)=><div key={t.id} className="glass-card" style={{'--order':i+1, textAlign:'center'}}><div style={{width:50, height:50, background:'#e0f2fe', borderRadius:'50%', margin:'0 auto 15px', display:'flex', alignItems:'center', justifyContent:'center', border:'3px solid white', boxShadow:'var(--shadow-pop)'}}><Zap color="#0ea5e9" size={28}/></div><h3 style={{fontSize:'1.1rem'}}>{t.name}</h3><button className="btn btn-primary" style={{width:'100%', fontSize:'0.9rem', marginTop:15}} onClick={()=>window.open(t.url)}>Truy Cập</button></div>)}</div>}/>
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;