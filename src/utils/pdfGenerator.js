import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateAttendancePDF = (attendanceReport, thresholdMinutes, meetingName) => {
  if (!attendanceReport || Object.keys(attendanceReport).length === 0) {
    alert("No attendance data available to download yet. Please refresh the list.");
    return false;
  }

  const doc = new jsPDF();
  
  // Header Design
  doc.setFillColor(99, 102, 241);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setFontSize(22);
  doc.setTextColor(255, 255, 255);
  doc.text("EduMeet Pro Attendance Report", 14, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Room ID: ${meetingName}`, 14, 34);

  // Summary Section
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.setFont(undefined, 'bold');
  doc.text("Session Summary", 14, 50);
  
  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  const totalStudents = Object.keys(attendanceReport).length;
  const presentStudents = Object.values(attendanceReport).filter(p => p.status === 'PRESENT').length;
  const absentees = totalStudents - presentStudents;

  doc.text(`Total Class Strength: ${totalStudents}`, 14, 58);
  doc.text(`Present (Threshold Met): ${presentStudents}`, 14, 64);
  doc.text(`Absent/Partial: ${absentees}`, 14, 70);
  doc.text(`Minimum Required Time: ${thresholdMinutes} Minutes`, 14, 76);
  doc.text(`Report Generated: ${new Date().toLocaleString()}`, 14, 82);

  const tableData = Object.values(attendanceReport).map(p => {
    return [
      p.rollNo || "N/A",
      p.userName || "N/A",
      p.entryTime ? new Date(p.entryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Never Joined",
      `${p.totalMinutes} min`,
      p.status === 'PRESENT' ? '✅ PRESENT' : (p.status === 'PARTIAL' ? '⚠️ PARTIAL' : '❌ ABSENT')
    ];
  });

  // Sort by Roll No
  tableData.sort((a, b) => {
    return a[0].localeCompare(b[0], undefined, { numeric: true, sensitivity: 'base' });
  });

  autoTable(doc, {
    startY: 90,
    head: [['Roll No', 'Name', 'First Join', 'Total Duration', 'Final Attendance']],
    body: tableData,
    headStyles: { fillColor: [99, 102, 241], fontSize: 10, halign: 'center' },
    styles: { fontSize: 9, cellPadding: 4 },
    columnStyles: {
      0: { cellWidth: 25, halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'center' },
      4: { halign: 'center', fontStyle: 'bold' }
    },
    didParseCell: (data) => {
      if (data.column.index === 4) {
        if (data.cell.text[0].includes('PRESENT')) data.cell.styles.textColor = [16, 185, 129];
        if (data.cell.text[0].includes('ABSENT')) data.cell.styles.textColor = [239, 68, 68];
        if (data.cell.text[0].includes('PARTIAL')) data.cell.styles.textColor = [245, 158, 11];
      }
    }
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i} of ${pageCount} - EduMeet Pro Automated System`, 105, 290, { align: 'center' });
  }

  doc.save(`EduMeet_Report_${meetingName}_${Date.now()}.pdf`);
  return true;
};

export const generateNotesPDF = (notesContent, meetingName) => {
  if (!notesContent || notesContent.trim().length === 0) {
    alert("No notes found to generate material!");
    return false;
  }

  const doc = new jsPDF();
  let y = 65;
  const pageHeight = 280;
  const margin = 14;
  const contentWidth = 182;

  // Premium Header Background
  doc.setFillColor(79, 70, 229);
  doc.rect(0, 0, 210, 50, 'F');
  
  // Header Text
  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.text("CLASS STUDY MATERIAL", 105, 28, { align: 'center' });
  
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`SESSION: ${meetingName.toUpperCase()} | GENERATED: ${new Date().toLocaleDateString()}`, 105, 38, { align: 'center' });

  // Main Content Section
  doc.setTextColor(30, 41, 59);
  
  const lines = notesContent.split('\n');
  
  lines.forEach((line) => {
    let currentLine = line.trim();
    if (!currentLine && line.length === 0) {
      y += 5; // Paragraph spacing
      return;
    }

    // Handle Headings
    if (currentLine.startsWith('#')) {
      const level = (currentLine.match(/^#+/) || ['#'])[0].length;
      const text = currentLine.replace(/^#+\s*/, '');
      
      if (y + 15 > pageHeight) { doc.addPage(); y = 20; }
      
      y += 5;
      doc.setFont("helvetica", "bold");
      doc.setTextColor(79, 70, 229);
      doc.setFontSize(level === 1 ? 18 : (level === 2 ? 15 : 13));
      
      const splitTitle = doc.splitTextToSize(text, contentWidth);
      doc.text(splitTitle, margin, y);
      y += (splitTitle.length * (level === 1 ? 10 : 8));
      
      // Add underline for main headers
      if (level === 1) {
        doc.setDrawColor(79, 70, 229);
        doc.setLineWidth(0.5);
        doc.line(margin, y - 2, margin + 40, y - 2);
        y += 5;
      }
      return;
    }

    // Default styling for body text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(51, 65, 85);

    // Handle Bold Text (simple implementation for **text**)
    if (currentLine.includes('**')) {
      // For simplicity in jsPDF, we'll just bold the whole line if it has markers
      // or just strip markers and use bold font
      doc.setFont("helvetica", "bold");
      currentLine = currentLine.replace(/\*\*/g, '');
    }

    // Handle Lists
    if (currentLine.startsWith('•') || currentLine.startsWith('-') || currentLine.startsWith('*')) {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(30, 41, 59);
    }

    const splitText = doc.splitTextToSize(currentLine, contentWidth);
    
    if (y + (splitText.length * 7) > pageHeight) {
      doc.addPage();
      y = 20;
    }

    doc.text(splitText, margin, y);
    y += (splitText.length * 7);
  });

  // Footer on all pages
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} of ${pageCount} - AI Synthesized by EduMeet Pro`, 105, 290, { align: 'center' });
  }

  doc.save(`Study_Material_${meetingName.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
  return true;
};
