/* src/AppContext.js */
import React, { createContext, useReducer, useEffect, useContext } from 'react';

// Dữ liệu mẫu ban đầu (Fake Data Tiếng Việt)
const INITIAL_DATA = {
  currentUser: null,
  users: [
    { id: 1, email: 'giaovien@example.com', password: '123', name: 'Thầy Giáo A', role: 'teacher' },
    { id: 2, email: 'hocsinh@example.com', password: '123', name: 'Học Sinh B', role: 'student' }
  ],
  classes: [
    { 
      id: 1, name: 'Công nghệ 101', teacher: 'Thầy Giáo A', code: 'TECH01', 
      desc: 'Nhập môn lập trình và AI căn bản', students: [2],
      materials: [
        {id: 1, name: 'Slide_Chuong_1.pdf', desc: 'Giới thiệu về Máy tính', date: '2023-10-20'}
      ],
      assignments: [
        {
          id: 1, title: 'Kiểm tra 15 phút', desc: 'Trắc nghiệm nhanh', deadline: '2023-10-25',
          questions: [
            { q: 'CPU là viết tắt của gì?', options: ['Central Processing Unit', 'Computer Personal Unit', 'Control Power Unit'], correct: 0 }
          ],
          submissions: {} // { [userId]: { score: 10 } }
        }
      ],
      chat: [
        {id: 1, userId: 1, sender: 'Thầy Giáo A', text: 'Chào cả lớp, nhớ nộp bài đúng hạn nhé!', time: '10:00'}
      ] 
    },
    { 
      id: 2, name: 'Thiết kế Web React', teacher: 'Cô Giáo C', code: 'REACT2', 
      desc: 'Xây dựng giao diện hiện đại', students: [], materials: [], assignments: [], chat: [] 
    }
  ]
};

// Reducer xử lý hành động
const reducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN': return { ...state, currentUser: action.payload };
    case 'LOGOUT': return { ...state, currentUser: null };
    case 'REGISTER': 
      return { ...state, users: [...state.users, action.payload] };
    case 'UPDATE_PROFILE':
      const updatedUser = { ...state.currentUser, ...action.payload };
      const updatedUsers = state.users.map(u => u.id === state.currentUser.id ? updatedUser : u);
      return { ...state, currentUser: updatedUser, users: updatedUsers };
    case 'ADD_CLASS':
      return { ...state, classes: [...state.classes, action.payload] };
    case 'JOIN_CLASS':
      const joinedClasses = state.classes.map(c => c.code === action.code ? { ...c, students: [...c.students, action.userId] } : c);
      return { ...state, classes: joinedClasses };
    case 'ADD_MATERIAL':
      return { ...state, classes: state.classes.map(c => c.id === action.classId ? { ...c, materials: [action.payload, ...c.materials] } : c) };
    case 'ADD_ASSIGNMENT':
      return { ...state, classes: state.classes.map(c => c.id === action.classId ? { ...c, assignments: [action.payload, ...c.assignments] } : c) };
    case 'SUBMIT_ASSIGNMENT':
      const { classId, assignId, userId, score } = action.payload;
      return {
        ...state,
        classes: state.classes.map(c => c.id === classId ? {
          ...c,
          assignments: c.assignments.map(a => a.id === assignId ? {
            ...a, submissions: { ...a.submissions, [userId]: { score } }
          } : a)
        } : c)
      };
    case 'ADD_MESSAGE':
      return { ...state, classes: state.classes.map(c => c.id === action.classId ? { ...c, chat: [...c.chat, action.payload] } : c) };
    default: return state;
  }
};

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const localData = JSON.parse(localStorage.getItem('MyTechClassDB'));
  // Gộp data local với initial để tránh lỗi nếu cấu trúc thay đổi
  const [state, dispatch] = useReducer(reducer, localData || INITIAL_DATA);

  useEffect(() => {
    localStorage.setItem('MyTechClassDB', JSON.stringify(state));
  }, [state]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);