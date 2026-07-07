import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import Peer from 'simple-peer';

const MeetingContext = createContext();

export const MeetingProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [roomId, setRoomId] = useState('');
  const [user, setUser] = useState({ userName: '', rollNo: '', isHost: false });
  const [participants, setParticipants] = useState({});
  const [joined, setJoined] = useState(false);
  const [quiz, setQuiz] = useState(null);
  const [scores, setScores] = useState({});
  const [attendanceReport, setAttendanceReport] = useState({});
  const [latency, setLatency] = useState(0);
  const [notes, setNotes] = useState("");
  const [typingUser, setTypingUser] = useState(null);
  const [attendanceThreshold, setAttendanceThreshold] = useState(10);
  const [localStream, setLocalStream] = useState(null);
  const [devices, setDevices] = useState({ video: [], audio: [] });
  const [activeDevices, setActiveDevices] = useState({ videoId: '', audioId: '' });
  const [quizSettings, setQuizSettings] = useState({ questions: [], threshold: 10 });
  const [peers, setPeers] = useState([]);
  const peersRef = useRef([]);

  // Socket Initialization (Once)
  useEffect(() => {
    const newSocket = io('http://localhost:5000');
    setSocket(newSocket);

    const getDevices = async () => {
      try {
        const allDevices = await navigator.mediaDevices.enumerateDevices();
        setDevices({
          video: allDevices.filter(d => d.kind === 'videoinput'),
          audio: allDevices.filter(d => d.kind === 'audioinput')
        });
      } catch (err) {
        console.error("Error enumerating devices", err);
      }
    };
    getDevices();

    return () => {
      newSocket.close();
    };
  }, []);

  // Socket Event Listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('current-participants', (data) => {
      console.log('Syncing current participants:', data);
      setParticipants(data);
    });

    socket.on('user-disconnected', (socketId) => {
      console.log('User disconnected:', socketId);
      setParticipants(prev => {
        const updated = { ...prev };
        if (updated[socketId]) updated[socketId].active = false;
        return updated;
      });
      
      const peerObj = peersRef.current.find(p => p.peerID === socketId);
      if (peerObj) peerObj.peer.destroy();
      const newPeers = peersRef.current.filter(p => p.peerID !== socketId);
      peersRef.current = newPeers;
      setPeers(newPeers);
    });

    socket.on('quiz-update', (quizData) => setQuiz(quizData));
    socket.on('score-update', (newScores) => setScores(newScores));
    socket.on('attendance-report', (data) => setAttendanceReport(data));
    socket.on('notes-sync', (data) => setNotes(data));
    socket.on('user-typing-notes', ({ userName, isTyping }) => setTypingUser(isTyping ? userName : null));

    const pingInterval = setInterval(() => {
      const start = Date.now();
      socket.emit('ping', () => setLatency(Date.now() - start));
    }, 5000);

    return () => {
      clearInterval(pingInterval);
      socket.off('current-participants');
      socket.off('user-disconnected');
      socket.off('quiz-update');
      socket.off('score-update');
      socket.off('attendance-report');
      socket.off('notes-sync');
      socket.off('user-typing-notes');
    };
  }, [socket]);

  // WebRTC Signaling Listeners
  useEffect(() => {
    if (!socket || !localStream) return;

    socket.on('user-connected', ({ userName, socketId }) => {
      console.log('Initiating peer connection to:', userName);
      // We don't update participants here because the server will emit current-participants to everyone?
      // Actually, server only emits to the joiner. So we DO need to update here for others.
      setParticipants(prev => ({ ...prev, [socketId]: { userName, active: true, sessions: [{ entry: Date.now() }] } }));
      
      const peer = createPeer(socketId, socket.id, localStream);
      peersRef.current.push({ peerID: socketId, peer });
      setPeers(prev => [...prev, { peerID: socketId, peer }]);
    });

    socket.on('user-joined', payload => {
      console.log('Responding to peer connection from:', payload.callerID);
      const peer = addPeer(payload.signal, payload.callerID, localStream);
      peersRef.current.push({ peerID: payload.callerID, peer });
      setPeers(prev => [...prev, { peerID: payload.callerID, peer }]);
    });

    socket.on('receiving-returned-signal', payload => {
      console.log('Finalizing signal for:', payload.id);
      const item = peersRef.current.find(p => p.peerID === payload.id);
      if (item) item.peer.signal(payload.signal);
    });

    return () => {
      socket.off('user-connected');
      socket.off('user-joined');
      socket.off('receiving-returned-signal');
    };
  }, [socket, localStream]);

  function createPeer(userToSignal, callerID, stream) {
    const peer = new Peer({ initiator: true, trickle: true, stream });
    peer.on('signal', signal => socket.emit('sending-signal', { userToSignal, callerID, signal }));
    return peer;
  }

  function addPeer(incomingSignal, callerID, stream) {
    const peer = new Peer({ initiator: false, trickle: true, stream });
    peer.on('signal', signal => socket.emit('returning-signal', { signal, callerID }));
    peer.signal(incomingSignal);
    return peer;
  }

  const joinMeeting = async (id, userData, teacherSettings = null) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setLocalStream(stream);
      setRoomId(id);
      setUser(userData);
      if (teacherSettings) {
        setAttendanceThreshold(teacherSettings.threshold);
        setQuizSettings(teacherSettings);
      }
      socket.emit('join-room', { roomId: id, ...userData, settings: teacherSettings });
      setJoined(true);
    } catch (err) {
      console.error("Media access denied", err);
      // Fallback: join without stream
      setRoomId(id);
      setUser(userData);
      socket.emit('join-room', { roomId: id, ...userData, settings: teacherSettings });
      setJoined(true);
    }
  };

  const changeDevice = async (type, deviceId) => {
    if (!localStream) return;
    const constraints = {
      video: type === 'video' ? { deviceId: { exact: deviceId } } : true,
      audio: type === 'audio' ? { deviceId: { exact: deviceId } } : true
    };
    try {
      const newStream = await navigator.mediaDevices.getUserMedia(constraints);
      localStream.getTracks().forEach(t => t.stop());
      setLocalStream(newStream);
      // Replace stream in all active peers
      peersRef.current.forEach(p => {
        p.peer.replaceTrack(
          localStream.getVideoTracks()[0],
          newStream.getVideoTracks()[0],
          localStream
        );
        p.peer.replaceTrack(
          localStream.getAudioTracks()[0],
          newStream.getAudioTracks()[0],
          localStream
        );
      });
    } catch (err) {
      console.error("Failed to change device", err);
    }
  };

  const startQuiz = () => socket.emit('start-quiz', { roomId, quizSettings });
  const nextQuestion = () => socket.emit('next-question', roomId);
  const submitAnswer = (answerIndex, timeLeft) => socket.emit('submit-answer', { roomId, answerIndex, timeLeft });
  const endQuiz = () => socket.emit('end-quiz', roomId);
  const requestAttendance = () => socket.emit('get-attendance-report', roomId);
  const updateNotes = (newNotes) => {
    setNotes(newNotes);
    socket.emit('update-notes', { roomId, notes: newNotes });
  };
  const setTypingNotes = (isTyping) => socket.emit('typing-notes', { roomId, userName: user.userName, isTyping });

  return (
    <MeetingContext.Provider value={{
      socket, roomId, user, participants, joined, quiz, scores, attendanceReport, attendanceThreshold, latency, notes, typingUser,
      localStream, devices, activeDevices, changeDevice, joinMeeting, startQuiz, nextQuestion, submitAnswer, endQuiz, requestAttendance,
      setAttendanceThreshold, updateNotes, setTypingNotes, peers
    }}>
      {children}
    </MeetingContext.Provider>
  );
};

export const useMeeting = () => useContext(MeetingContext);
