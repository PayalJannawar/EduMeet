import React, { useState } from 'react';
import { 
  Users, User, Key, Settings, BookOpen, 
  Trash2, PlusCircle, ArrowRight, Shield,
  GraduationCap, ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMeeting } from '../../context/MeetingContext';

const JoinScreen = ({ onBack }) => {
  const { joinMeeting } = useMeeting();
  const [role, setRole] = useState('student');
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [roomId, setRoomId] = useState('meet-' + Math.random().toString(36).substring(7));
  const [threshold, setThreshold] = useState(10);
  const [classList, setClassList] = useState("RollNo, Name\n101, Alex Student\n102, Sam Learner");
  const [questions, setQuestions] = useState([
    { question: 'What is the full form of SDLC?', options: ['Software Development Life Cycle', 'System Design Life Cycle', 'Simple Data Life Cycle', 'Service Delivery Life Cycle'], correct: 0 }
  ]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && rollNo && roomId) {
      const parsedClassList = role === 'teacher' ? classList.split('\n').slice(1).map(line => {
        const [r, n] = line.split(',').map(s => s.trim());
        return { rollNo: r, userName: n };
      }).filter(item => item.rollNo && item.userName) : [];

      joinMeeting(roomId, { userName: name, rollNo, isHost: role === 'teacher' }, 
        role === 'teacher' ? { threshold, questions, classList: parsedClassList } : null);
    }
  };

  const addQuestion = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correct: 0 }]);
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  return (
    <div className="flex-center" style={{ minHeight: '100vh', background: 'var(--bg-surface)', padding: '40px' }}>
      <motion.div 
        initial={{ opacity: 0, y: 30 }} 
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel" 
        style={{ width: '100%', maxWidth: '1100px', borderRadius: '40px', overflow: 'hidden', display: 'flex', minHeight: '700px' }}
      >
        {/* Left Side: Branding/Illustration */}
        <div style={{ flex: 1, background: 'var(--primary)', padding: '60px', display: 'flex', flexDirection: 'column', justifyContent: 'center', color: 'var(--secondary)' }}>
          <div style={{ background: 'white', width: '60px', height: '60px', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '30px' }}>
            <GraduationCap size={32} color="var(--primary-dark)" />
          </div>
          <h2 style={{ fontSize: '3rem', fontWeight: '900', lineHeight: 1.1, marginBottom: '24px' }}>Welcome to the Future of <span style={{ color: 'white' }}>Learning.</span></h2>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, marginBottom: '40px', maxWidth: '350px' }}>Join your digital classroom and experience intelligence in every lecture.</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Shield size={20}/></div>
              <span style={{ fontWeight: '600' }}>Secure & Encrypted</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ClipboardList size={20}/></div>
              <span style={{ fontWeight: '600' }}>AI-Powered Reports</span>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div style={{ flex: 1.2, padding: '60px', background: 'white', overflowY: 'auto', position: 'relative' }}>
          <button 
            onClick={onBack}
            style={{ position: 'absolute', top: '24px', right: '24px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-gray)', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '600' }}
          >
            <ArrowRight size={20} style={{ transform: 'rotate(180deg)' }} /> Back
          </button>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '40px', background: 'var(--bg-surface)', padding: '6px', borderRadius: '15px' }}>
            <button 
              onClick={() => setRole('student')}
              style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: role === 'student' ? 'white' : 'transparent', boxShadow: role === 'student' ? 'var(--shadow-sm)' : 'none', fontWeight: '700', cursor: 'pointer', transition: '0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Users size={18} /> Student
            </button>
            <button 
              onClick={() => setRole('teacher')}
              style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: role === 'teacher' ? 'white' : 'transparent', boxShadow: role === 'teacher' ? 'var(--shadow-sm)' : 'none', fontWeight: '700', cursor: 'pointer', transition: '0.3s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <GraduationCap size={18} /> Teacher
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="input-group">
              <label style={{ display: 'block', marginBottom: '10px', fontWeight: '700', fontSize: '0.9rem' }}>Full Name</label>
              <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. John Doe" required />
            </div>

            <div style={{ display: 'flex', gap: '20px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: '700', fontSize: '0.9rem' }}>Roll Number</label>
                <input className="input-field" value={rollNo} onChange={(e) => setRollNo(e.target.value)} placeholder="e.g. 2024CS01" required />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '10px', fontWeight: '700', fontSize: '0.9rem' }}>Room ID</label>
                <input className="input-field" value={roomId} onChange={(e) => setRoomId(e.target.value)} placeholder="Enter Room Code" required />
              </div>
            </div>

            {role === 'teacher' && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ display: 'flex', flexDirection: 'column', gap: '24px', borderTop: '2px dashed #EEE', paddingTop: '24px', marginTop: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800' }}>Meeting Settings</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'var(--accent-yellow)', padding: '8px 16px', borderRadius: '10px' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: '700' }}>Threshold:</span>
                    <input type="number" value={threshold} onChange={(e) => setThreshold(e.target.value)} style={{ width: '40px', border: 'none', background: 'transparent', fontWeight: '800' }} />
                    <span style={{ fontSize: '0.8rem' }}>min</span>
                  </div>
                </div>

                <div className="input-group">
                  <label style={{ display: 'block', marginBottom: '10px', fontWeight: '700', fontSize: '0.9rem' }}>Expected Class List (CSV: RollNo, Name)</label>
                  <textarea 
                    className="input-field" 
                    rows="3" 
                    value={classList} 
                    onChange={(e) => setClassList(e.target.value)}
                    style={{ resize: 'none', fontSize: '0.85rem' }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: '800' }}>Quiz Questions</h3>
                  <button type="button" onClick={addQuestion} style={{ background: 'none', border: 'none', color: 'var(--primary-dark)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '700' }}>
                    <PlusCircle size={18} /> Add New
                  </button>
                </div>

                {questions.map((q, qIdx) => (
                  <div key={qIdx} style={{ padding: '24px', borderRadius: '20px', background: 'var(--bg-surface)', border: '1px solid #EEE' }}>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
                      <input className="input-field" style={{ background: 'white' }} value={q.question} onChange={(e) => {
                        const newQ = [...questions];
                        newQ[qIdx].question = e.target.value;
                        setQuestions(newQ);
                      }} placeholder="Question text..." />
                      <button type="button" onClick={() => removeQuestion(qIdx)} style={{ color: 'var(--danger)', background: 'none', border: 'none', cursor: 'pointer' }}><Trash2 size={20}/></button>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      {q.options.map((opt, oIdx) => (
                        <div key={oIdx} style={{ position: 'relative' }}>
                          <input className="input-field" style={{ background: 'white', paddingRight: '40px' }} value={opt} onChange={(e) => {
                            const newQ = [...questions];
                            newQ[qIdx].options[oIdx] = e.target.value;
                            setQuestions(newQ);
                          }} placeholder={`Option ${oIdx+1}`} />
                          <input type="radio" checked={q.correct === oIdx} onChange={() => {
                            const newQ = [...questions];
                            newQ[qIdx].correct = oIdx;
                            setQuestions(newQ);
                          }} style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)' }} />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            <button type="submit" className="btn-primary" style={{ marginTop: '20px', padding: '18px' }}>
              {role === 'teacher' ? 'Create Meeting' : 'Join Classroom'} <ArrowRight size={20} />
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default JoinScreen;
