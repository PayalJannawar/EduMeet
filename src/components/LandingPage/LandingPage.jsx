import React, { useState } from 'react';
import {
  Users, BookOpen, ClipboardCheck, Video,
  ChevronRight, Star, Globe, ShieldCheck,
  Zap, PenTool, Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import TourModal from './TourModal';

const LandingPage = ({ onGetStarted }) => {
  const [isTourOpen, setIsTourOpen] = useState(false);

  const features = [
    {
      icon: <BookOpen className="text-yellow-600" />,
      title: "Smart Quiz Engine",
      desc: "Live assessments with real-time leaderboards integrated into your meet."
    },
    {
      icon: <ClipboardCheck className="text-yellow-600" />,
      title: "Auto-Attendance",
      desc: "Track student presence roll-wise with automated threshold-based reports."
    },
    {
      icon: <PenTool className="text-yellow-600" />,
      title: "Live Note-Scribe",
      desc: "Collaborate on class notes in real-time with AI-powered synthesis."
    },
    {
      icon: <ShieldCheck className="text-yellow-600" />,
      title: "Secure Sessions",
      desc: "Enterprise-grade encryption for every classroom interaction."
    }
  ];

  const scrollToFeatures = (e) => {
    e.preventDefault();
    const element = document.getElementById('features');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-wrapper" style={{ minHeight: '100vh', background: 'white', position: 'relative', overflow: 'hidden' }}>
      <TourModal isOpen={isTourOpen} onClose={() => setIsTourOpen(false)} />
      
      {/* Decorative Background Blobs */}
      <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '500px', height: '500px', background: 'rgba(249, 212, 35, 0.1)', filter: 'blur(100px)', borderRadius: '50%', zIndex: 0 }}></div>
      <div style={{ position: 'absolute', bottom: '10%', left: '-100px', width: '400px', height: '400px', background: 'rgba(255, 78, 80, 0.05)', filter: 'blur(80px)', borderRadius: '50%', zIndex: 0 }}></div>

      {/* Navbar */}
      <nav style={{ padding: '24px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'fixed', width: '100%', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(15px)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="glow-primary" style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Video size={24} color="var(--secondary)" />
          </div>
          <span style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--secondary)', letterSpacing: '-1.5px' }}>EduMeet <span className="text-gradient-solar">Pro</span></span>
        </div>
        <div style={{ display: 'flex', gap: '40px', fontWeight: '600', fontSize: '0.95rem' }}>
          <Link to="/attendance" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Attendance</Link>
          <Link to="/study-tools" style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Study Tools</Link>
          <a href="#features" onClick={scrollToFeatures} style={{ color: 'var(--text-main)', textDecoration: 'none' }}>Features</a>
        </div>
        <button onClick={onGetStarted} className="btn-primary glow-primary" style={{ padding: '10px 24px' }}>Sign In</button>
      </nav>

      {/* Hero Section */}
      <section style={{ paddingTop: '160px', paddingBottom: '100px', maxWidth: '1400px', margin: '0 auto', display: 'flex', alignItems: 'center', paddingLeft: '60px', paddingRight: '60px', position: 'relative', zIndex: 1 }}>
        <div style={{ flex: 1 }}>
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
            <span className="shimmer-text" style={{ background: 'rgba(249, 212, 35, 0.1)', padding: '10px 24px', borderRadius: '30px', fontWeight: '900', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '2px', border: '1px solid rgba(249, 212, 35, 0.3)' }}>
              ✦ NEW: AI SCRIBE INTEGRATED
            </span>
            <h1 style={{ fontSize: '4.8rem', fontWeight: '950', lineHeight: 1.05, color: 'var(--secondary)', marginTop: '32px', marginBottom: '24px', letterSpacing: '-2px' }}>
              Where Learning <br /> Meets <span className="text-gradient-solar">Intelligence.</span>
            </h1>
            <p style={{ fontSize: '1.3rem', color: 'var(--text-gray)', maxWidth: '600px', marginBottom: '48px', lineHeight: 1.7, fontWeight: '500' }}>
              Experience the world's most intelligent virtual classroom. Real-time quizzes, automated attendance, and <span className="highlight-box" style={{ padding: '2px 8px' }}>Magic Scribe</span> technology.
            </p>
            <div style={{ display: 'flex', gap: '20px' }}>
              <button onClick={onGetStarted} className="btn-primary outline-pulse" style={{ fontSize: '1.2rem', padding: '20px 48px' }}>
                Launch Classroom <ChevronRight size={22} />
              </button>
              <button 
                onClick={() => setIsTourOpen(true)}
                className="glass-premium"
                style={{ padding: '20px 48px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)', background: 'white', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '12px', transition: '0.4s' }}
              >
                Watch Demo <Sparkles size={20} color="var(--primary-dark)" />
              </button>
            </div>

            <div style={{ marginTop: '72px', display: 'flex', alignItems: 'center', gap: '24px' }}>
              <div style={{ display: 'flex', marginLeft: '10px' }}>
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="glow-primary" style={{ width: '44px', height: '44px', borderRadius: '50%', border: '4px solid white', background: `hsl(${i * 40}, 70%, 80%)`, marginLeft: '-15px' }}></div>
                ))}
              </div>
              <div style={{ fontSize: '0.95rem', color: 'var(--text-gray)', fontWeight: '600' }}>
                Joined by <span className="text-gradient-solar">5,000+</span> global educators this week.
              </div>
            </div>
          </motion.div>
        </div>

        <div style={{ flex: 1.2, position: 'relative', height: '700px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Central Image Container with Outline */}
          <motion.div
            animate={{ 
              scale: [1, 1.02, 1],
              y: [0, -10, 0]
            }}
            transition={{ repeat: Infinity, duration: 8, ease: "easeInOut" }}
            style={{ position: 'relative', zIndex: 1, width: '480px', height: '480px', padding: '20px', borderRadius: '40px', background: 'white', boxShadow: '0 40px 100px rgba(0,0,0,0.1)', border: '1px solid rgba(0,0,0,0.05)' }}
          >
            <div style={{ position: 'absolute', inset: -60, background: 'var(--primary)', borderRadius: '50%', filter: 'blur(120px)', opacity: 0.25, zIndex: -1 }}></div>
            <img
              src="/hero_v3.png"
              alt="Intelligence Core"
              style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            />
          </motion.div>

          {/* Floating Insight Cards */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="glass-premium outline-pulse"
            style={{ position: 'absolute', top: '10%', right: '0%', zIndex: 2, padding: '24px', borderRadius: '24px', width: '240px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <div className="glow-primary" style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--success)' }}></div>
              <span style={{ fontWeight: '900', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Live Engagement</span>
            </div>
            <div style={{ fontSize: '2rem', fontWeight: '950', color: 'var(--secondary)' }}>98.4%</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-gray)', fontWeight: '700' }}>Teacher Satisfaction</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="glass-premium"
            style={{ position: 'absolute', bottom: '15%', left: '-5%', zIndex: 2, padding: '24px', borderRadius: '24px', width: '240px' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <Zap size={18} color="var(--primary-dark)" />
              <span style={{ fontWeight: '900', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Active Scribe</span>
            </div>
            <div style={{ height: '45px', display: 'flex', alignItems: 'flex-end', gap: '6px' }}>
              {[40, 75, 50, 95, 65, 85, 55].map((h, i) => (
                <motion.div 
                  key={i}
                  animate={{ height: [`${h}%`, `${h-30}%`, `${h}%`] }}
                  transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.1 }}
                  className="glow-primary"
                  style={{ width: '100%', background: 'var(--primary)', borderRadius: '4px' }}
                ></motion.div>
              ))}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-gray)', fontWeight: '700', marginTop: '14px' }}>Real-time Synthesis</div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ background: '#F8F9FB', padding: '120px 60px', position: 'relative' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '100px' }}>
            <h2 className="text-gradient-solar" style={{ fontSize: '3rem', fontWeight: '950', marginBottom: '24px' }}>Superpowers for your Classroom</h2>
            <p style={{ color: 'var(--text-gray)', fontSize: '1.2rem', fontWeight: '500' }}>Everything you need to deliver high-quality, engaging lectures.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' }}>
            {features.map((f, i) => (
              <motion.div
                whileHover={{ y: -15, scale: 1.02 }}
                key={i}
                className="glass-premium"
                style={{ background: 'white', padding: '48px', borderRadius: '32px', boxShadow: '0 20px 40px rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.03)' }}
              >
                <div className="glow-primary" style={{ width: '64px', height: '64px', background: 'var(--accent-yellow)', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '32px' }}>
                  {React.cloneElement(f.icon, { size: 32, color: 'var(--primary-dark)' })}
                </div>
                <h3 style={{ fontSize: '1.4rem', fontWeight: '900', marginBottom: '18px', color: 'var(--secondary)' }}>{f.title}</h3>
                <p style={{ color: 'var(--text-gray)', fontSize: '1rem', lineHeight: 1.7, fontWeight: '500' }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '80px 60px', borderTop: '1px solid rgba(0,0,0,0.05)', textAlign: 'center', background: 'white' }}>
        <div style={{ marginBottom: '32px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '32px', height: '32px', background: 'var(--primary)', borderRadius: '8px' }}></div>
          <span style={{ fontWeight: '900', fontSize: '1.2rem' }}>EduMeet Pro</span>
        </div>
        <p style={{ color: 'var(--text-gray)', fontSize: '1rem', fontWeight: '500' }}>© 2026 EduMeet Pro AI. Crafted for the future of education.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
