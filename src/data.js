// src/data.js

// Danh sách công cụ EdTech
export const EDTECH_TOOLS = [
  { id: 1, name: 'Google Meet', url: 'https://meet.google.com', icon: 'Video', color: '#1ea362', desc: 'Học online' },
  { id: 2, name: 'Zoom', url: 'https://zoom.us', icon: 'Video', color: '#2d8cff', desc: 'Họp trực tuyến' },
  { id: 3, name: 'Gamma AI', url: 'https://gamma.app', icon: 'Zap', color: '#8e44ad', desc: 'Tạo slide AI' },
  { id: 4, name: 'Canva', url: 'https://canva.com', icon: 'Palette', color: '#00c4cc', desc: 'Thiết kế' },
  { id: 5, name: 'Kahoot!', url: 'https://kahoot.com', icon: 'Flame', color: '#46178f', desc: 'Game học tập' },
  { id: 6, name: 'Quizizz', url: 'https://quizizz.com', icon: 'CheckCircle2', color: '#fca130', desc: 'Kiểm tra' },
  { id: 7, name: 'Padlet', url: 'https://padlet.com', icon: 'Map', color: '#ff5252', desc: 'Thảo luận' }
];

// 👇 ĐÂY LÀ BIẾN BỊ THIẾU GÂY LỖI - HÃY DÁN NÓ VÀO
export const MOCK_LESSONS = [
  { title: 'Bài 1: Giới thiệu nhập môn', type: 'Video', altitude: '1000m', status: 'done' },
  { title: 'Bài 2: Tư duy máy tính', type: 'Tài liệu', altitude: '1500m', status: 'open' },
  { title: 'Bài 3: Thực hành EdTech', type: 'Bài tập', altitude: '2000m', status: 'locked' }
];