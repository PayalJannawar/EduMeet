import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, ChevronLeft, ClipboardCheck, PenTool, BookOpen, Sparkles } from 'lucide-react';

const TourModal = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: "Automated Attendance",
      desc: "Our AI tracks student presence based on real-time engagement and duration threshold. Get detailed reports instantly.",
      icon: <ClipboardCheck size={48} className="text-yellow-600" />,
      color: "var(--accent-yellow)"
    },
    {
      title: "AI Note-Scribe",
      desc: "Powered by Gemini AI, the Scribe listens to your lecture and generates structured, formatted notes in real-time.",
      icon: <PenTool size={48} className="text-yellow-600" />,
      color: "var(--accent-yellow)"
    },
    {
      title: "Smart Quizzes",
      desc: "Launch interactive MCQs during class. Results are automatically graded with a live leaderboard for students.",
      icon: <BookOpen size={48} className="text-yellow-600" />,
      color: "var(--accent-yellow)"
    },
    {
      title: "PDF Study Guides",
      desc: "Export everything—attendance, AI notes, and quiz results—into a single, professional PDF with one click.",
      icon: <Sparkles size={48} className="text-yellow-600" />,
      color: "var(--accent-yellow)"
    }
  ];

  const next = () => setCurrentStep((s) => (s + 1) % steps.length);
  const prev = () => setCurrentStep((s) => (s - 1 + steps.length) % steps.length);

  return (
    <AnimatePresence>
      {isOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            style={{ 
              position: 'relative', 
              width: '100%', 
              maxWidth: '600px', 
              background: 'white', 
              borderRadius: '32px', 
              overflow: 'hidden',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
            }}
          >
            <button 
              onClick={onClose}
              style={{ position: 'absolute', top: '24px', right: '24px', background: '#F1F2F6', border: 'none', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 10 }}
            >
              <X size={20} />
            </button>

            <div style={{ padding: '60px 40px', textAlign: 'center' }}>
              <motion.div
                key={currentStep}
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
              >
                <div style={{ width: '100px', height: '100px', background: steps[currentStep].color, borderRadius: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px' }}>
                  {steps[currentStep].icon}
                </div>
                <h2 style={{ fontSize: '2rem', fontWeight: '900', color: 'var(--secondary)', marginBottom: '16px' }}>
                  {steps[currentStep].title}
                </h2>
                <p style={{ fontSize: '1.1rem', color: 'var(--text-gray)', lineHeight: 1.6, marginBottom: '40px' }}>
                  {steps[currentStep].desc}
                </p>
              </motion.div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
                <button 
                  onClick={prev}
                  style={{ width: '50px', height: '50px', borderRadius: '50%', border: '2px solid #EEE', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <ChevronLeft size={24} />
                </button>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  {steps.map((_, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        width: i === currentStep ? '24px' : '8px', 
                        height: '8px', 
                        borderRadius: '4px', 
                        background: i === currentStep ? 'var(--primary)' : '#EEE',
                        transition: 'all 0.3s'
                      }} 
                    />
                  ))}
                </div>

                <button 
                  onClick={next}
                  style={{ width: '50px', height: '50px', borderRadius: '50%', border: '2px solid #EEE', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                >
                  <ChevronRight size={24} />
                </button>
              </div>

              <button 
                onClick={currentStep === steps.length - 1 ? onClose : next}
                className="btn-primary"
                style={{ marginTop: '40px', width: '100%', padding: '16px' }}
              >
                {currentStep === steps.length - 1 ? "Get Started Now" : "Next Feature"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TourModal;
