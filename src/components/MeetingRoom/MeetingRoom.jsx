import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Video, VideoOff, PhoneOff, 
  MessageSquare, Users, Settings as SettingsIcon, HelpCircle, 
  Share2, BookOpen, Trophy, ChevronRight, CheckCircle2,
  Hand, Smile, Monitor, Layout as LayoutIcon, Maximize, Maximize2, X,
  ClipboardCheck, FileDown, Pen
} from 'lucide-react';
import { useMeeting } from '../../context/MeetingContext';
import { generateAttendancePDF, generateNotesPDF } from '../../utils/pdfGenerator';
import { motion, AnimatePresence } from 'framer-motion';

const RemoteVideo = ({ peer, userName }) => {
  const ref = useRef();
  const [hasStream, setHasStream] = useState(false);

  useEffect(() => {
    if (!peer) return;
    peer.on('stream', stream => {
      console.log('Received remote stream for:', userName);
      if (ref.current) {
        ref.current.srcObject = stream;
        setHasStream(true);
      }
    });
  }, [peer, userName]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {!hasStream && (
        <div className="flex-center" style={{ width: '100%', height: '100%', background: '#F8F9FA' }}>
          <div style={{ width: '140px', height: '140px', borderRadius: '50%', background: 'var(--accent-yellow)', color: 'var(--primary-dark)', fontSize: '4rem', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {userName?.[0] || '?'}
          </div>
        </div>
      )}
      <video 
        ref={ref} 
        autoPlay 
        playsInline 
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: hasStream ? 'block' : 'none' }} 
      />
    </div>
  );
};

const MeetingRoom = () => {
  const { 
    user, roomId, quiz, scores, startQuiz, nextQuestion, submitAnswer, 
    endQuiz, participants, requestAttendance, attendanceThreshold, 
    localStream, socket, devices, activeDevices, changeDevice,
    attendanceReport, latency, notes, updateNotes, typingUser, setTypingNotes,
    peers
  } = useMeeting();
  
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('participants');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [reactions, setReactions] = useState([]);
  const [timeInMeet, setTimeInMeet] = useState(0);
  const [pendingDownload, setPendingDownload] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [pinnedId, setPinnedId] = useState(null);

  useEffect(() => {
    if (pendingDownload && attendanceReport && Object.keys(attendanceReport).length > 0) {
      generateAttendancePDF(attendanceReport, attendanceThreshold, roomId);
      setPendingDownload(false);
    }
  }, [attendanceReport, pendingDownload]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeInMeet(prev => prev + 1);
    }, 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  const localVideoRef = useRef();

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (socket) {
      socket.on('receive-message', (msg) => {
        setMessages(prev => [...prev, msg]);
      });
      socket.on('user-hand-raised', ({ userName, isRaised }) => {
        // You could add a notification or update the participants list state
        console.log(`${userName} raised their hand: ${isRaised}`);
      });
      socket.on('receive-reaction', ({ emoji, senderId }) => {
        const id = Math.random().toString(36).substring(7);
        setReactions(prev => [...prev, { id, emoji, senderId }]);
        setTimeout(() => {
          setReactions(prev => prev.filter(r => r.id !== id));
        }, 3000);
      });
    }
    return () => {
      if (socket) {
        socket.off('receive-message');
        socket.off('receive-reaction');
      }
    };
  }, [socket]);

  useEffect(() => {
    setHasAnswered(false);
  }, [quiz?.currentQuestionIndex]);

  const sendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      const msg = { text: newMessage, sender: user.userName, time: new Date().toLocaleTimeString() };
      socket.emit('send-message', { roomId, message: msg });
      setMessages(prev => [...prev, msg]);
      setNewMessage('');
    }
  };

  const toggleHand = () => {
    setIsHandRaised(!isHandRaised);
    socket.emit('hand-raise', { roomId, userName: user.userName, isRaised: !isHandRaised });
  };

  const sendReaction = (emoji) => {
    socket.emit('send-reaction', { roomId, emoji });
    const id = Math.random().toString(36).substring(7);
    setReactions(prev => [...prev, { id, emoji, senderId: 'me' }]);
    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== id));
    }, 3000);
  };

  const handleLeave = () => {
    if (window.confirm("Are you sure you want to leave the classroom?")) {
      window.location.reload();
    }
  };

  const remoteParticipants = Object.entries(participants).filter(([sid, p]) => sid !== socket?.id && p.active);
  const totalInGrid = remoteParticipants.length + 1;

  return (
    <div className="meeting-container" style={{ background: '#1a1c1e' }}>
      {/* Top Info Bar */}
      <div style={{ position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)', zIndex: 100, display: 'flex', gap: '12px' }}>
         <div className="glass-panel" style={{ padding: '8px 24px', borderRadius: '30px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.15)', background: 'rgba(255,255,255,0.9)', border: '1px solid var(--primary)' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--secondary)' }}>
              {user.isHost ? '👨‍🏫 TEACHER MODE' : '🎓 STUDENT MODE'} | {timeInMeet} MINS
            </span>
         </div>
      </div>

      {/* Floating Reactions */}
      <div style={{ position: 'fixed', bottom: '120px', right: '40px', display: 'flex', flexDirection: 'column', gap: '15px', zIndex: 1000 }}>
        <AnimatePresence>
          {reactions.map((r) => (
            <motion.div
              key={r.id}
              initial={{ y: 50, opacity: 0, scale: 0.5 }}
              animate={{ y: -200, opacity: 1, scale: 1.5 }}
              exit={{ opacity: 0 }}
              style={{ fontSize: '3rem', pointerEvents: 'none' }}
            >
              {r.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden', padding: '20px', background: 'var(--bg-surface)' }}>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', position: 'relative' }}>
          
          {/* Main Stage (Pinned or Grid) */}
          <div style={{ 
            flex: 1, 
            display: 'grid', 
            gridTemplateColumns: pinnedId ? '1fr' : (totalInGrid === 1 ? '1fr' : (totalInGrid === 2 ? '1fr 1fr' : 'repeat(auto-fit, minmax(400px, 1fr))')),
            gap: '20px',
            alignContent: 'center',
            justifyContent: 'center',
            maxHeight: pinnedId ? '70%' : '100%'
          }}>
            {/* Local User */}
            {(!pinnedId || pinnedId === 'local') && (
              <motion.div layout className="video-card glass-panel" style={{ 
                border: isHandRaised ? '4px solid var(--primary)' : '4px solid white',
                aspectRatio: '16/9',
                maxHeight: pinnedId ? '100%' : '450px'
              }}>
                {!localStream ? (
                  <div className="flex-center" style={{ width: '100%', height: '100%', background: '#F1F3F5' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'var(--accent-yellow)', color: 'var(--primary-dark)', fontSize: '2.5rem', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{user.userName?.[0]}</div>
                  </div>
                ) : (
                  <video ref={localVideoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
                )}
                <div style={{ position: 'absolute', bottom: '15px', left: '15px', background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: '8px', fontWeight: '700', color: 'var(--secondary)', fontSize: '0.8rem' }}>
                  {user.userName} (You)
                </div>
                <button 
                  onClick={() => setPinnedId(pinnedId === 'local' ? null : 'local')}
                  style={{ position: 'absolute', bottom: '15px', right: '15px', background: pinnedId === 'local' ? 'var(--primary)' : 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', transition: '0.2s' }}
                >
                  <Maximize2 size={16} color={pinnedId === 'local' ? 'white' : 'var(--secondary)'} />
                </button>
              </motion.div>
            )}

            {/* Remote Users (In Main Grid) */}
            {!pinnedId && remoteParticipants.map(([sid, p]) => {
              const peerObj = peers.find(pt => pt.peerID === sid);
              return (
                <motion.div layout key={sid} className="video-card glass-panel" style={{ aspectRatio: '16/9', maxHeight: '450px' }}>
                  <RemoteVideo peer={peerObj?.peer} userName={p.userName} />
                  <div style={{ position: 'absolute', bottom: '15px', left: '15px', background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: '8px', fontWeight: '700', color: 'var(--secondary)', fontSize: '0.8rem' }}>
                    {p.userName} {p.isHost && "👑"}
                  </div>
                  <button 
                    onClick={() => setPinnedId(sid)}
                    style={{ position: 'absolute', bottom: '15px', right: '15px', background: 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                  >
                    <Maximize2 size={16} color="var(--secondary)" />
                  </button>
                </motion.div>
              );
            })}

            {/* Pinned Remote User */}
            {pinnedId && pinnedId !== 'local' && (
              (() => {
                const sid = pinnedId;
                const p = participants[sid];
                const peerObj = peers.find(pt => pt.peerID === sid);
                return (
                  <motion.div layout className="video-card glass-panel" style={{ aspectRatio: '16/9', maxHeight: '100%' }}>
                    <RemoteVideo peer={peerObj?.peer} userName={p?.userName} />
                    <div style={{ position: 'absolute', bottom: '15px', left: '15px', background: 'rgba(255,255,255,0.9)', padding: '6px 12px', borderRadius: '8px', fontWeight: '700', color: 'var(--secondary)', fontSize: '0.8rem' }}>
                      {p?.userName} {p?.isHost && "👑"}
                    </div>
                    <button 
                      onClick={() => setPinnedId(null)}
                      style={{ position: 'absolute', bottom: '15px', right: '15px', background: 'var(--primary)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                    >
                      <Maximize2 size={16} color="white" />
                    </button>
                  </motion.div>
                );
              })()
            )}
          </div>

          {/* Bottom Reel (Others when someone is pinned) */}
          {pinnedId && (
            <div style={{ height: '140px', display: 'flex', gap: '15px', justifyContent: 'center', padding: '10px 0' }}>
               {pinnedId !== 'local' && (
                 <div className="video-card glass-panel" style={{ height: '100%', aspectRatio: '16/9', cursor: 'pointer' }} onClick={() => setPinnedId('local')}>
                   <video ref={localVideoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }} />
                   <div style={{ position: 'absolute', bottom: '8px', left: '8px', background: 'rgba(255,255,255,0.8)', padding: '4px 8px', borderRadius: '4px', color: 'var(--secondary)', fontSize: '0.6rem', fontWeight: '800' }}>YOU</div>
                 </div>
               )}
               {remoteParticipants.map(([sid, p]) => {
                 if (pinnedId === sid) return null;
                 const peerObj = peers.find(pt => pt.peerID === sid);
                 return (
                   <div key={sid} className="video-card glass-panel" style={{ height: '100%', aspectRatio: '16/9', cursor: 'pointer' }} onClick={() => setPinnedId(sid)}>
                     <RemoteVideo peer={peerObj?.peer} userName={p.userName} />
                     <div style={{ position: 'absolute', bottom: '8px', left: '8px', background: 'rgba(255,255,255,0.8)', padding: '4px 8px', borderRadius: '4px', color: 'var(--secondary)', fontSize: '0.6rem', fontWeight: '800' }}>{p.userName}</div>
                   </div>
                 );
               })}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <AnimatePresence>
          {activeTab && (
            <motion.div 
              initial={{ x: 400, opacity: 0 }} 
              animate={{ x: 0, opacity: 1 }} 
              exit={{ x: 400, opacity: 0 }} 
              className="sidebar"
              style={{ borderRadius: '30px', margin: '0 0 0 40px', boxShadow: 'var(--shadow-lg)', border: '1px solid #EEE' }}
            >
              <div style={{ padding: '2rem', borderBottom: '1px solid #EEE', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ textTransform: 'uppercase', fontWeight: '900', fontSize: '1.1rem', letterSpacing: '1px', color: 'var(--secondary)' }}>{activeTab}</h3>
                <button onClick={() => setActiveTab(null)} style={{ background: 'none', color: 'var(--text-gray)', cursor: 'pointer', border: 'none' }}><X size={24} /></button>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                {activeTab === 'quiz' && (
                  <div className="quiz-panel">
                    {quiz ? (
                      <div style={{ padding: '1.5rem', borderRadius: '24px', border: '2px solid var(--primary)', background: 'var(--accent-yellow)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                          <span style={{ color: 'var(--primary-dark)', fontWeight: '900' }}>QUESTION {quiz.currentQuestionIndex + 1}/{quiz.totalQuestions}</span>
                          <span style={{ color: quiz.timeLeft < 10 ? 'var(--danger)' : 'var(--secondary)', fontWeight: '900', fontSize: '1.2rem' }}>{quiz.timeLeft}s</span>
                        </div>
                        <h4 style={{ fontSize: '1.2rem', marginBottom: '2rem', lineHeight: 1.4, color: 'var(--secondary)' }}>{quiz.question}</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                          {quiz.options.map((opt, idx) => (
                            <button key={idx} className="btn-primary" style={{ background: hasAnswered ? 'white' : 'white', color: 'var(--secondary)', textAlign: 'left', border: '2px solid #EEE', opacity: hasAnswered ? 0.7 : 1 }} onClick={() => { if(!hasAnswered){ submitAnswer(idx, quiz.timeLeft); setHasAnswered(true); } }}>
                              {opt}
                            </button>
                          ))}
                        </div>
                        {user.isHost && (
                          <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem' }}>
                            <button onClick={nextQuestion} className="btn-primary" style={{ flex: 1 }}>Next Q</button>
                            <button onClick={endQuiz} className="btn-primary" style={{ flex: 1, background: 'var(--danger)', color: 'white' }}>End Quiz</button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex-center" style={{ flexDirection: 'column', gap: '2rem', textAlign: 'center', height: '100%' }}>
                        <BookOpen size={80} color="var(--primary)" strokeWidth={1} style={{ opacity: 0.5 }} />
                        {user.isHost ? (
                          <div style={{ width: '100%' }}>
                            <h3 style={{ marginBottom: '1rem', fontWeight: '900' }}>Assessment Hub</h3>
                            <p style={{ color: 'var(--text-gray)', marginBottom: '2rem', fontSize: '0.9rem' }}>
                              Ready to start the session? Students will see questions in real-time.
                            </p>
                            <button 
                              className="btn-primary" 
                              style={{ width: '100%', padding: '1.25rem' }} 
                              onClick={() => startQuiz()}
                            >
                              Launch Quiz Session
                            </button>
                          </div>
                        ) : (
                          <div style={{ opacity: 0.8 }}>
                            <p style={{ fontSize: '1.1rem', fontWeight: '800' }}>Waiting for Assessment</p>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-gray)', marginTop: '0.5rem' }}>The teacher will launch a quiz shortly.</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'chat' && (
                  <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>
                      {messages.map((msg, i) => (
                        <div key={i} style={{ alignSelf: msg.sender === user.userName ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                          <div style={{ fontSize: '0.7rem', fontWeight: '800', color: 'var(--text-gray)', marginBottom: '4px', marginLeft: msg.sender === user.userName ? '0' : '8px' }}>{msg.sender}</div>
                          <div style={{ padding: '12px 16px', borderRadius: '18px', background: msg.sender === user.userName ? 'var(--primary)' : 'var(--bg-surface)', color: 'var(--secondary)', fontWeight: '500', boxShadow: 'var(--shadow-sm)' }}>
                            {msg.text}
                          </div>
                        </div>
                      ))}
                    </div>
                    <form onSubmit={sendMessage} style={{ marginTop: '1.5rem', display: 'flex', gap: '0.8rem' }}>
                      <input className="input-field" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." />
                      <button type="submit" className="btn-primary" style={{ width: '54px', height: '54px', borderRadius: '15px', padding: 0 }}><Share2 size={20} /></button>
                    </form>
                  </div>
                )}
                
                {activeTab === 'participants' && (
                   <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div style={{ padding: '1rem', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '1rem', border: user.isHost ? '2px solid var(--primary)' : '1px solid #EEE', background: user.isHost ? 'var(--accent-yellow)' : 'white' }}>
                         <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: user.isHost ? 'var(--primary-dark)' : '#EEE', display: 'flex', alignItems: 'center', justifyContent: 'center', color: user.isHost ? 'white' : 'var(--text-gray)', fontWeight: '900' }}>{user.userName?.[0]}</div>
                         <span style={{ fontWeight: '800' }}>{user.userName} (You)</span>
                         {user.isHost && <span className="badge-host badge" style={{ marginLeft: 'auto' }}>Host</span>}
                      </div>
                      {Object.entries(participants).filter(([sid, p]) => sid !== socket?.id && p.active).map(([sid, p], i) => (
                        <div key={sid} style={{ padding: '1rem', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--bg-surface)' }}>
                           <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'white', border: '1px solid #EEE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800' }}>{p.userName?.[0]}</div>
                           <span style={{ fontWeight: '600' }}>{p.userName}</span>
                           {p.isHost && <span className="badge-host badge" style={{ marginLeft: 'auto' }}>Host</span>}
                           {!p.isHost && <span style={{ marginLeft: 'auto', fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-gray)' }}>{p.rollNo}</span>}
                        </div>
                      ))}
                   </div>
                )}
                
                {activeTab === 'attendance' && (
                  <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                       <p style={{ color: 'var(--text-gray)', fontSize: '0.85rem', fontWeight: '700' }}>LIMIT: {attendanceThreshold} MINS</p>
                       {user.isHost && (
                         <button onClick={() => { requestAttendance(); setPendingDownload(true); }} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.75rem' }}>
                           <FileDown size={16} /> DOWNLOAD
                         </button>
                       )}
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.8rem', overflowY: 'auto' }}>
                      {Object.values(attendanceReport).sort((a,b) => (a.rollNo || '').localeCompare(b.rollNo || '', undefined, {numeric:true})).map((p, i) => (
                        <div key={i} style={{ padding: '1.25rem', borderRadius: '18px', background: 'white', border: '1px solid #EEE', borderLeft: `6px solid ${p.status === 'PRESENT' ? 'var(--success)' : (p.status === 'ABSENT' ? 'var(--danger)' : 'var(--warning)')}` }}>
                           <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontWeight: '800' }}>{p.rollNo} - {p.userName}</span>
                              <span style={{ fontSize: '0.7rem', padding: '4px 10px', borderRadius: '20px', background: p.status === 'PRESENT' ? '#E6FFF2' : (p.status === 'ABSENT' ? '#FFF5F5' : '#FFF9DB'), color: p.status === 'PRESENT' ? 'var(--success)' : (p.status === 'ABSENT' ? 'var(--danger)' : 'var(--primary-dark)'), fontWeight: '900' }}>{p.status}</span>
                           </div>
                           <div style={{ marginTop: '0.8rem', fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-gray)', display: 'flex', justifyContent: 'space-between' }}>
                              <span>Time: {p.totalMinutes} min</span>
                              <span>{p.active ? '🟢 ACTIVE' : '🔴 OFFLINE'}</span>
                           </div>
                        </div>
                      ))}
                    </div>
                    <button className="btn-primary" style={{ marginTop: '1.5rem', width: '100%' }} onClick={requestAttendance}>Refresh Data</button>
                  </div>
                )}

                {activeTab === 'notes' && (
                  <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                       <h3 style={{ fontSize: '1rem', fontWeight: '900', color: 'var(--secondary)' }}>CLASS SCRIBE</h3>
                       <button 
                        className={`btn-primary glass-premium glow-primary outline-pulse ${isAnalyzing ? 'loading' : ''}`} 
                        disabled={isAnalyzing}
                        style={{ padding: '6px 12px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '5px' }}
                        onClick={async () => {
                          if (!notes.trim()) return alert("Write something first!");
                          setIsAnalyzing(true);
                          try {
                            const response = await fetch('http://localhost:5000/api/analyze-notes', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ notes })
                            });
                            const data = await response.json();
                            if (data.expandedNotes) {
                              updateNotes(data.expandedNotes);
                              alert("Notes replaced with AI expansion!");
                            } else {
                              alert(`AI Error: ${data.details || data.error || 'Unknown error'}`);
                            }
                          } catch (err) {
                            console.error(err);
                            alert("Connection Error: Make sure 'npm run server' is active!");
                          } finally {
                            setIsAnalyzing(false);
                          }
                        }}
                       >
                         {isAnalyzing ? "..." : "✨ AI ANALYZE"}
                       </button>
                       <button 
                        className={`btn-primary ${isAnalyzing ? 'loading' : ''}`} 
                        disabled={isAnalyzing}
                        style={{ padding: '6px 12px', fontSize: '0.75rem', background: 'var(--success)', color: 'white' }}
                        onClick={async () => {
                          if (!notes.trim()) return alert("Write something first!");
                          setIsAnalyzing(true);
                          try {
                            const response = await fetch('http://localhost:5000/api/analyze-notes', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ notes })
                            });
                            const data = await response.json();
                            if (data.expandedNotes) {
                              updateNotes(notes + "\n\n--- 📖 SUPPLEMENTAL AI MATERIAL ---\n\n" + data.expandedNotes);
                              alert("Added AI supplement to your notes!");
                            } else {
                              alert(`AI Error: ${data.details || data.error || 'Unknown error'}`);
                            }
                          } catch (err) {
                            console.error(err);
                            alert("Connection Error: Make sure 'npm run server' is active!");
                          } finally {
                            setIsAnalyzing(false);
                          }
                        }}
                       >
                         {isAnalyzing ? "..." : "✨ AI APPEND"}
                       </button>
                    </div>
                    <textarea
                      className="input-field"
                      style={{ flex: 1, resize: 'none', padding: '1.25rem', fontSize: '0.9rem', lineHeight: 1.6, background: 'var(--bg-surface)', border: '1px solid #EEE' }}
                      value={notes}
                      onChange={(e) => updateNotes(e.target.value)}
                      placeholder="Start collaborative note taking..."
                    />
                    <div style={{ marginTop: '1rem' }}>
                      <button onClick={() => generateNotesPDF(notes, roomId)} className="btn-primary" style={{ width: '100%', background: 'var(--secondary)', color: 'white' }}>
                         <FileDown size={18} /> DOWNLOAD STUDY MATERIAL
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control Bar */}
      <footer className="control-bar">
        <div style={{ width: '320px' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--secondary)' }}>EduMeet <span style={{ color: 'var(--primary-dark)' }}>Pro</span></div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-gray)', fontWeight: '700' }}>ID: {roomId}</div>
        </div>

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div className={`icon-circle ${!micOn ? 'danger' : 'active'}`} onClick={() => { setMicOn(!micOn); if(localStream) localStream.getAudioTracks()[0].enabled = !micOn; }}>
            {micOn ? <Mic size={22} /> : <MicOff size={22} />}
          </div>
          <div className={`icon-circle ${!videoOn ? 'danger' : 'active'}`} onClick={() => { setVideoOn(!videoOn); if(localStream) localStream.getVideoTracks()[0].enabled = !videoOn; }}>
            {videoOn ? <Video size={22} /> : <VideoOff size={22} />}
          </div>
          <div className={`icon-circle ${isHandRaised ? 'active' : ''}`} onClick={toggleHand}>
            <Hand size={22} fill={isHandRaised ? 'var(--secondary)' : 'none'} />
          </div>
          
          <div style={{ display: 'flex', background: 'var(--bg-surface)', borderRadius: '30px', padding: '0 8px', border: '1px solid #EEE' }}>
             {['❤️', '👏', '🎉', '🔥'].map(emoji => (
               <button key={emoji} onClick={() => sendReaction(emoji)} style={{ background: 'none', border: 'none', fontSize: '1.3rem', cursor: 'pointer', padding: '10px' }}>{emoji}</button>
             ))}
          </div>

          <div className="icon-circle danger" onClick={handleLeave} style={{ width: '80px', borderRadius: '20px' }}>
            <PhoneOff size={22} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', width: '320px', justifyContent: 'flex-end' }}>
          {user.isHost && (
            <div className="icon-circle" style={{ background: 'var(--success)' }} onClick={() => { requestAttendance(); setPendingDownload(true); }} title="Download Attendance PDF">
              <FileDown size={22} color="white" />
            </div>
          )}
          <div className={`icon-circle ${activeTab === 'notes' ? 'active' : ''}`} onClick={() => setActiveTab('notes')}><Pen size={20} /></div>
          <div className={`icon-circle ${activeTab === 'quiz' ? 'active' : ''}`} onClick={() => setActiveTab('quiz')}><BookOpen size={20} /></div>
          <div className="icon-circle" onClick={() => setShowLeaderboard(true)}><Trophy size={20} /></div>
          <div className={`icon-circle ${activeTab === 'attendance' ? 'active' : ''}`} onClick={() => { setActiveTab('attendance'); requestAttendance(); }}><ClipboardCheck size={20} /></div>
          <div className={`icon-circle ${activeTab === 'chat' ? 'active' : ''}`} onClick={() => setActiveTab('chat')}><MessageSquare size={20} /></div>
          <div className="icon-circle" onClick={() => setShowSettings(true)}><SettingsIcon size={20} /></div>
        </div>
      </footer>

      {/* Leaderboard Modal */}
      <AnimatePresence>
        {showLeaderboard && (
          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} style={{ background: 'white', width: '90%', maxWidth: '500px', borderRadius: '30px', padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.8rem', fontWeight: '900', color: 'var(--secondary)' }}>Leaderboard 🏆</h2>
                <button onClick={() => setShowLeaderboard(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={28} /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {Object.entries(scores).sort((a,b) => b[1]-a[1]).map(([sid, s], i) => (
                  <div key={sid} style={{ padding: '1.25rem', borderRadius: '20px', background: i === 0 ? 'var(--accent-yellow)' : 'var(--bg-surface)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: i === 0 ? '2px solid var(--primary)' : '1px solid transparent' }}>
                     <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <span style={{ fontSize: '1.2rem', fontWeight: '900', color: i === 0 ? 'var(--primary-dark)' : 'var(--text-gray)' }}>#{i+1}</span>
                        <span style={{ fontWeight: '700' }}>{participants[sid]?.userName || 'Student'}</span>
                     </div>
                     <span style={{ fontWeight: '900', color: 'var(--primary-dark)' }}>{s} PTS</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="modal-overlay" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(10px)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} style={{ background: 'white', width: '90%', maxWidth: '450px', borderRadius: '30px', padding: '40px', boxShadow: '0 30px 60px rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: '900' }}>Settings</h2>
                <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24} /></button>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="input-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '800', fontSize: '0.85rem' }}>Camera</label>
                  <select className="input-field" value={activeDevices.videoId} onChange={(e) => changeDevice('video', e.target.value)}>
                    {devices.video.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || 'Camera'}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '800', fontSize: '0.85rem' }}>Microphone</label>
                  <select className="input-field" value={activeDevices.audioId} onChange={(e) => changeDevice('audio', e.target.value)}>
                    {devices.audio.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || 'Microphone'}</option>)}
                  </select>
                </div>
                <div style={{ padding: '20px', borderRadius: '20px', background: 'var(--bg-surface)' }}>
                   <h4 style={{ marginBottom: '12px', fontSize: '0.85rem', fontWeight: '800' }}>Network Quality</h4>
                   <div style={{ height: '6px', background: '#EEE', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: latency < 100 ? '90%' : '50%', height: '100%', background: latency < 100 ? 'var(--success)' : 'var(--warning)', transition: '0.5s' }}></div>
                   </div>
                   <p style={{ marginTop: '10px', fontSize: '0.75rem', fontWeight: '700', color: latency < 100 ? 'var(--success)' : 'var(--warning)' }}>
                     {latency < 100 ? 'Excellent' : 'Average'} ({latency}ms)
                   </p>
                </div>
                <button className="btn-primary" onClick={() => setShowSettings(false)} style={{ width: '100%' }}>Save Settings</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MeetingRoom;
