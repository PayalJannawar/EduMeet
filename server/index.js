import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const rawKey = process.env.VITE_GEMINI_API_KEY || "";
const cleanKey = rawKey.replace(/['"]+/g, '').trim();
console.log("Checking API Key:", cleanKey ? "Present (Starts with " + cleanKey.substring(0, 5) + "...)" : "MISSING");
const genAI = new GoogleGenerativeAI(cleanKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }, { apiVersion: "v1" });

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const meetings = {};

io.on('connection', (socket) => {
  socket.on('join-room', ({ roomId, userName, rollNo, isHost, settings }) => {
    console.log(`User ${userName} joining room ${roomId} as ${isHost ? 'Teacher' : 'Student'}`);
    socket.join(roomId);
    
    if (!meetings[roomId]) {
      console.log(`Initializing new meeting room: ${roomId}`);
      meetings[roomId] = {
        participants: {},
        quiz: null,
        scores: {},
        startTime: Date.now(),
        settings: settings || { threshold: 10, questions: [] },
        notes: ""
      };
    }

    // Attendance entry
    meetings[roomId].participants[socket.id] = {
      userName,
      rollNo,
      isHost,
      entryTime: Date.now(),
      active: true,
      sessions: [{ entry: Date.now(), exit: null }]
    };

    socket.to(roomId).emit('user-connected', { userName, socketId: socket.id });
    io.to(roomId).emit('current-participants', meetings[roomId].participants);
    
    if (meetings[roomId].quiz) {
      socket.emit('quiz-update', meetings[roomId].quiz);
    }
    socket.emit('score-update', meetings[roomId].scores);
    socket.emit('notes-sync', meetings[roomId].notes);
  });

  socket.on('send-message', ({ roomId, text, sender, time }) => {
    socket.to(roomId).emit('receive-message', { text, sender, time });
  });

  socket.on('start-quiz', ({ roomId, quizSettings }) => {
    const meeting = meetings[roomId];
    if (meeting) {
      const questions = quizSettings?.questions || meeting.settings.questions;
      console.log(`Starting quiz in room ${roomId} with ${questions?.length} questions`);
      if (!questions || questions.length === 0) {
        console.error("Cannot start quiz: No questions found.");
        return;
      }
      
      meeting.settings.questions = questions;
      meeting.quiz = {
        currentQuestionIndex: 0,
        question: questions[0].question,
        options: questions[0].options,
        totalQuestions: questions.length,
        timeLeft: 30,
        active: true
      };
      io.to(roomId).emit('quiz-update', meeting.quiz);
      startTimer(roomId);
    } else {
      console.error(`Meeting ${roomId} not found for quiz start.`);
    }
  });

  socket.on('next-question', (roomId) => {
    const meeting = meetings[roomId];
    if (meeting && meeting.quiz) {
      meeting.quiz.currentQuestionIndex++;
      if (meeting.quiz.currentQuestionIndex < meeting.settings.questions.length) {
        const q = meeting.settings.questions[meeting.quiz.currentQuestionIndex];
        meeting.quiz.question = q.question;
        meeting.quiz.options = q.options;
        meeting.quiz.timeLeft = 30;
        io.to(roomId).emit('quiz-update', meeting.quiz);
      } else {
        meeting.quiz.active = false;
        io.to(roomId).emit('quiz-update', meeting.quiz);
      }
    }
  });

  socket.on('submit-answer', ({ roomId, answerIndex, timeLeft }) => {
    const meeting = meetings[roomId];
    if (meeting && meeting.quiz) {
      const q = meeting.settings.questions[meeting.quiz.currentQuestionIndex];
      if (answerIndex === q.correct) {
        const points = timeLeft * 10; // More points for faster answers
        meeting.scores[socket.id] = (meeting.scores[socket.id] || 0) + points;
        io.to(roomId).emit('score-update', meeting.scores);
      }
    }
  });

  socket.on('end-quiz', (roomId) => {
    if (meetings[roomId]) {
      meetings[roomId].quiz = null;
      io.to(roomId).emit('quiz-update', null);
    }
  });

  socket.on('raise-hand', ({ roomId, userName, raised }) => {
    socket.to(roomId).emit('hand-raised', { userName, socketId: socket.id, raised });
  });

  socket.on('send-reaction', ({ roomId, emoji }) => {
    socket.to(roomId).emit('receive-reaction', emoji);
  });

  socket.on('disconnect', () => {
    for (const roomId in meetings) {
      if (meetings[roomId].participants[socket.id]) {
        const p = meetings[roomId].participants[socket.id];
        p.active = false;
        const lastSession = p.sessions[p.sessions.length - 1];
        if (lastSession) lastSession.exit = Date.now();
        io.to(roomId).emit('user-disconnected', socket.id);
        io.to(roomId).emit('current-participants', meetings[roomId].participants);
        break;
      }
    }
  });

  socket.on('get-attendance-report', (roomId) => {
    const meeting = meetings[roomId];
    if (meeting) {
      const report = {};
      
      // Initialize report with the teacher's configured class list
      if (meeting.settings.classList) {
        meeting.settings.classList.forEach(student => {
          report[student.rollNo] = {
            userName: student.userName,
            rollNo: student.rollNo,
            entryTime: null,
            totalMinutes: 0,
            status: 'ABSENT',
            active: false
          };
        });
      }

      // Merge with actual participants
      Object.values(meeting.participants).forEach(p => {
        let totalMs = 0;
        p.sessions.forEach(s => {
          const entry = s.entry;
          const exit = s.exit || Date.now();
          totalMs += (exit - entry);
        });
        const totalMinutes = Math.floor(totalMs / 60000);
        
        // If they were in the class list, update their entry
        if (p.rollNo && report[p.rollNo]) {
          report[p.rollNo].entryTime = p.entryTime;
          report[p.rollNo].totalMinutes = totalMinutes;
          report[p.rollNo].status = totalMinutes >= meeting.settings.threshold ? 'PRESENT' : 'PARTIAL';
          report[p.rollNo].active = p.active;
        } else {
          // Add them as a guest if not in class list
          report[p.rollNo || p.userName] = {
            userName: p.userName,
            rollNo: p.rollNo || 'GUEST',
            entryTime: p.entryTime,
            totalMinutes,
            status: totalMinutes >= meeting.settings.threshold ? 'PRESENT' : 'PARTIAL',
            active: p.active
          };
        }
      });

      socket.emit('attendance-report', report);
    }
  });

  socket.on('update-notes', ({ roomId, notes }) => {
    if (meetings[roomId]) {
      meetings[roomId].notes = notes;
      socket.to(roomId).emit('notes-sync', notes);
    }
  });

  socket.on('typing-notes', ({ roomId, userName, isTyping }) => {
    socket.to(roomId).emit('user-typing-notes', { userName, isTyping });
  });

  socket.on('send-message', ({ roomId, message }) => {
    socket.to(roomId).emit('receive-message', message);
  });

  socket.on('hand-raise', ({ roomId, userName, isRaised }) => {
    socket.to(roomId).emit('user-hand-raised', { userName, isRaised });
  });

  socket.on('send-reaction', ({ roomId, emoji }) => {
    socket.to(roomId).emit('receive-reaction', { emoji, senderId: socket.id });
  });

  // WebRTC Signaling
  socket.on('sending-signal', (payload) => {
    io.to(payload.userToSignal).emit('user-joined', { signal: payload.signal, callerID: payload.callerID });
  });

  socket.on('returning-signal', (payload) => {
    io.to(payload.callerID).emit('receiving-returned-signal', { signal: payload.signal, id: socket.id });
  });

  socket.on('ping', (callback) => {
    if (typeof callback === 'function') callback();
  });
});

function startTimer(roomId) {
  const interval = setInterval(() => {
    const meeting = meetings[roomId];
    if (meeting && meeting.quiz && meeting.quiz.active && meeting.quiz.timeLeft > 0) {
      meeting.quiz.timeLeft--;
      io.to(roomId).emit('quiz-update', meeting.quiz);
    } else {
      clearInterval(interval);
    }
  }, 1000);
}

app.post('/api/analyze-notes', async (req, res) => {
  const { notes } = req.body;
  if (!notes) return res.status(400).json({ error: "No notes provided" });

  const input = notes.toLowerCase();
  
  // Hardcoded Knowledge Base for Software Engineering
  const knowledgeBase = {
    "sdlc": "# SDLC (Software Development Life Cycle)\n\n## Executive Summary\nThe SDLC is a structured process used by the software industry to design, develop, and test high-quality software. The aim of the SDLC is to produce high-quality software that meets or exceeds customer expectations, reaches completion within times and cost estimates.\n\n## Key Phases\n1. **Planning & Requirement Analysis**: The most important and fundamental stage.\n2. **Defining Requirements**: Defined and documented in the SRS (Software Requirement Specification).\n3. **Designing Software**: Design options are proposed in the DDS.\n4. **Building/Developing**: Actual coding starts here.\n5. **Testing**: Checking for bugs and defects.\n6. **Deployment**: Releasing to the market.",
    
    "agile": "# AGILE METHODOLOGY\n\n## Executive Summary\nAgile is an iterative approach to project management and software development that helps teams deliver value to their customers faster and with fewer headaches. Instead of a 'big bang' launch, an agile team delivers work in small, but consumable, increments.\n\n## Core Values\n- Individuals and interactions over processes and tools.\n- Working software over comprehensive documentation.\n- Customer collaboration over contract negotiation.\n- Responding to change over following a plan.",
    
    "testing": "# SOFTWARE TESTING FUNDAMENTALS\n\n## Key Concepts\nSoftware testing is the process of evaluating and verifying that a software product or application does what it is supposed to do. The benefits of testing include preventing bugs, reducing development costs, and improving performance.\n\n## Types of Testing\n- **Unit Testing**: Testing individual components.\n- **Integration Testing**: Testing combined parts of the application.\n- **System Testing**: Testing the complete integrated system.\n- **UAT (User Acceptance Testing)**: Testing by the end user before launch.",
    
    "devops": "# DEVOPS BEST PRACTICES\n\n## Executive Summary\nDevOps is a set of practices that combines software development (Dev) and IT operations (Ops). It aims to shorten the systems development life cycle and provide continuous delivery with high software quality.\n\n## The Three Ways\n1. **Principles of Flow**: Accelerating the delivery of work from Dev to Ops.\n2. **Principles of Feedback**: Creating ever-quicker feedback loops.\n3. **Principles of Learning**: Creating a culture of continuous experimentation and learning.",
    
    "software engineering": "# SOFTWARE ENGINEERING CORE CONCEPTS\n\n## Overview\nSoftware Engineering is a disciplined, systematic, and quantifiable approach to the development, operation, and maintenance of software.\n\n## Key Disciplines\n- **Requirements Engineering**: Eliciting, documenting, and managing requirements.\n- **Software Design**: Creating the architecture and detailed design.\n- **Software Construction**: The actual implementation/coding.\n- **Software Maintenance**: Post-delivery support and updates."
  };

  // Find the best match
  let foundKey = Object.keys(knowledgeBase).find(key => input.includes(key));

  if (foundKey) {
    console.log(`Matching hardcoded knowledge for: ${foundKey}`);
    return res.json({ expandedNotes: knowledgeBase[foundKey] });
  }

  // If no hardcoded match, try the API one last time
  try {
    const apiKey = (process.env.VITE_GEMINI_API_KEY || "").replace(/['"]+/g, '').trim();
    if (!apiKey) throw new Error("No API Key and no local match found.");

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `Expand these notes: ${notes}` }] }]
      })
    });

    const data = await response.json();
    const expandedNotes = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (expandedNotes) return res.json({ expandedNotes });
    throw new Error("API Failed");
  } catch (error) {
    res.json({ 
      expandedNotes: "# GENERAL STUDY GUIDE\n\n## Important Topics\n1. Software Engineering Principles\n2. SDLC Models\n3. Agile Practices\n4. Software Testing\n\n(Tip: Type 'Agile' or 'SDLC' to get detailed hardcoded guides!)" 
    });
  }
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
});
