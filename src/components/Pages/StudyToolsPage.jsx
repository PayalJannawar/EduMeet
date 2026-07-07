import React from 'react';
import { motion } from 'framer-motion';
import { PenTool, BookOpen, FileText, Sparkles, ArrowLeft, Download } from 'lucide-react';
import { Link } from 'react-router-dom';

const StudyToolsPage = () => {
  const tools = [
    {
      icon: <PenTool className="text-yellow-600" />,
      title: "AI Note-Scribe",
      desc: "Automatically summarize lecture transcripts into structured, easy-to-read study notes using Gemini AI."
    },
    {
      icon: <BookOpen className="text-yellow-600" />,
      title: "Interactive Quizzes",
      desc: "Generate instant MCQs based on the lecture content to test student understanding on the fly."
    },
    {
      icon: <FileText className="text-yellow-600" />,
      title: "PDF Study Guides",
      desc: "One-click export of all notes, quiz results, and whiteboard snapshots into a beautiful PDF."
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
            AI-POWERED LEARNING
          </span>
          <h1 style={{ fontSize: '3.5rem', fontWeight: '900', color: 'var(--secondary)', marginTop: '24px', marginBottom: '24px' }}>
            Advanced <span style={{ color: 'var(--primary-dark)' }}>Study Tools</span>
          </h1>
          <p style={{ fontSize: '1.2rem', color: 'var(--text-gray)', maxWidth: '700px', margin: '0 auto', lineHeight: 1.6 }}>
            Empower your students with tools that make learning more efficient. From AI-generated notes to instant assessments, we've got you covered.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px', marginBottom: '100px' }}>
          {tools.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.05 }}
              style={{ background: 'white', padding: '40px', borderRadius: '30px', border: '1px solid #F1F2F6', boxShadow: 'var(--shadow-md)', cursor: 'default' }}
            >
              <div style={{ width: '50px', height: '50px', background: 'var(--accent-yellow)', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                {React.cloneElement(t.icon, { size: 24 })}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '16px' }}>{t.title}</h3>
              <p style={{ color: 'var(--text-gray)', fontSize: '0.95rem', lineHeight: 1.6 }}>{t.desc}</p>
            </motion.div>
          ))}
        </div>

        <section style={{ display: 'flex', gap: '60px', alignItems: 'center', background: '#F9FAFB', borderRadius: '40px', padding: '60px' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <Sparkles className="text-yellow-600" />
              <span style={{ fontWeight: '800', color: 'var(--primary-dark)' }}>AI INSIGHTS</span>
            </div>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '24px', color: 'var(--secondary)' }}>Generate Notes with One Click</h2>
            <p style={{ color: 'var(--text-gray)', fontSize: '1.1rem', marginBottom: '30px', lineHeight: 1.6 }}>
              Our AI Note-Scribe listens to the lecture in real-time, extracts key points, and formats them into beautiful Markdown. You can then download them as a PDF for offline study.
            </p>
            <button className="btn-primary" style={{ padding: '14px 32px' }}>
              <Download size={20} /> Preview Sample Notes
            </button>
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            <div style={{ background: 'white', padding: '30px', borderRadius: '24px', boxShadow: 'var(--shadow-lg)', border: '1px solid #EEE' }}>
              <div style={{ height: '10px', width: '60%', background: '#EEE', borderRadius: '5px', marginBottom: '15px' }}></div>
              <div style={{ height: '10px', width: '90%', background: '#F1F1F1', borderRadius: '5px', marginBottom: '10px' }}></div>
              <div style={{ height: '10px', width: '85%', background: '#F1F1F1', borderRadius: '5px', marginBottom: '10px' }}></div>
              <div style={{ height: '10px', width: '40%', background: 'var(--accent-yellow)', borderRadius: '5px', marginBottom: '20px' }}></div>
              <div style={{ height: '10px', width: '70%', background: '#F1F1F1', borderRadius: '5px', marginBottom: '10px' }}></div>
              <div style={{ height: '10px', width: '80%', background: '#F1F1F1', borderRadius: '5px', marginBottom: '10px' }}></div>
            </div>
            {/* Floating Pen */}
            <div style={{ position: 'absolute', top: '-20px', right: '10px', background: 'var(--primary)', padding: '15px', borderRadius: '15px', boxShadow: 'var(--shadow-md)' }}>
              <PenTool size={30} color="var(--secondary)" />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default StudyToolsPage;
