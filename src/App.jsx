import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { MeetingProvider, useMeeting } from './context/MeetingContext';
import LandingPage from './components/LandingPage/LandingPage';
import JoinScreen from './components/JoinScreen/JoinScreen';
import MeetingRoom from './components/MeetingRoom/MeetingRoom';
import AttendancePage from './components/Pages/AttendancePage';
import StudyToolsPage from './components/Pages/StudyToolsPage';
import './styles/index.css';

const AppContent = () => {
  const { joined } = useMeeting();
  const [showJoin, setShowJoin] = useState(false);
  const navigate = useNavigate();
  
  if (joined) return <MeetingRoom />;
  
  return (
    <Routes>
      <Route path="/" element={
        showJoin ? 
        <JoinScreen onBack={() => setShowJoin(false)} /> : 
        <LandingPage onGetStarted={() => setShowJoin(true)} />
      } />
      <Route path="/attendance" element={<AttendancePage />} />
      <Route path="/study-tools" element={<StudyToolsPage />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

function App() {
  return (
    <MeetingProvider>
      <AppContent />
    </MeetingProvider>
  );
}

export default App;
