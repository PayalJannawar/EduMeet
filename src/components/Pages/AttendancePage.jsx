import React from 'react';
import { motion } from 'framer-motion';
import { ClipboardCheck, Users, Clock, CheckCircle, ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const AttendancePage = () => {
  const benefits = [
    {
      icon: <Users className="text-yellow-600" />,
      title: "Real-time Tracking",
      desc: "Instantly see who's present and who's missing as soon as they join the meeting."
    },
    {
      icon: <Clock className="text-yellow-600" />,
      title: "Threshold Monitoring",
      desc: "Set minimum stay durations. Students only marked present if they stay for 80% of the class."
    },
    {
      icon: <CheckCircle className="text-yellow-600" />,
      title: "Auto-Export",
      desc: "Download professional PDF and Excel reports immediately after the session ends."
    }
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)' }}>
      {/* Navbar */}
      <nav style={{ padding: '24px 60px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', borderBottom: '1px solid #F1F2F6' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ width: '40px', height: '40px', background: 'var(--primary)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ArrowLeft size={24} color="var(--secondary)" />
          </div>
          <span style={{ fontSize: '1.2rem', fontWeight: '800', color: 'var(--secondary)' }}>Back to Home</span>
        </Link>
      </nav>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '80px 40px' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: '80px' }}
        >
          <span style={{ background: 'var(--accent-yellow)', color: 'var(--primary-dark)', padding: '8px 20px', borderRadius: '30px', fontWeight: '800', fontSize: '0.85rem' }}>
            EFFORTLESS MANAGEMENT
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '900', color: 'var(--secondary)', marginTop: '24px', marginBottom: '24px' }}>
            Smart Attendance <span style={{ color: 'var(--primary-dark)' }}>Tracker</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-gray)', maxWidth: '700px', margin: '0 auto', lineHeight: 1.6 }}>
            Say goodbye to manual roll calls. Our AI-powered system tracks students automatically, allowing you to focus purely on teaching.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px', marginBottom: '100px' }}>
          {benefits.map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              style={{ background: 'white', padding: '40px', borderRadius: '30px', border: '1px solid #F1F2F6', boxShadow: 'var(--shadow-md)' }}
            >
              <div style={{ width: '50px', height: '50px', background: 'var(--accent-yellow)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                {React.cloneElement(b.icon, { size: 24 })}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '16px' }}>{b.title}</h3>
              <p style={{ color: 'var(--text-gray)', fontSize: '0.95rem', lineHeight: 1.6 }}>{b.desc}</p>
            </motion.div>
          ))}
        </div>

        <section style={{ background: 'var(--secondary)', borderRadius: '40px', padding: '60px', color: 'white', display: 'flex', alignItems: 'center', gap: '60px' }}>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '24px' }}>How it works?</h2>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {[
                "Students sign in with their registered names.",
                "System logs entry and exit timestamps for each student.",
                "Live dashboard shows 'Active' vs 'Inactive' status.",
                "Post-meeting report generated with duration-based marking."
              ].map((step, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', fontSize: '1.1rem' }}>
                  <div style={{ width: '24px', height: '24px', background: 'var(--primary)', borderRadius: '50%', color: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '900' }}>{i + 1}</div>
                  {step}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            <div className="glass-panel" style={{ padding: '40px', borderRadius: '30px', height: '400px', display: 'flex', flexDirection: 'column', gap: '20px', background: 'white' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #F1F2F6', paddingBottom: '15px' }}>
                <span style={{ fontWeight: '800', color: 'var(--secondary)' }}>Active Session</span>
                <span className="badge badge-host">Live</span>
              </div>
              {[
                { name: 'Alex Johnson', status: 'Present', time: '45m' },
                { name: 'Sarah Miller', status: 'Present', time: '42m' },
                { name: 'Michael Chen', status: 'Away', time: '12m' },
              ].map((student, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-surface)', borderRadius: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '0.8rem' }}>{student.name[0]}</div>
                    <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{student.name}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-gray)' }}>{student.time}</span>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: student.status === 'Present' ? 'var(--success)' : 'var(--danger)' }}></div>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 'auto', textAlign: 'center', color: 'var(--text-gray)', fontSize: '0.8rem' }}>
                System tracking 42 students...
              </div>
            </div>
            <div style={{ position: 'absolute', bottom: '-20px', right: '-20px', background: 'var(--primary)', padding: '20px', borderRadius: '20px', boxShadow: 'var(--shadow-lg)', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Sparkles size={24} color="var(--secondary)" />
              <span style={{ fontWeight: '800', color: 'var(--secondary)' }}>AI Audited</span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AttendancePage;
