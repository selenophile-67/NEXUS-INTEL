import { jsPDF } from 'jspdf';
import { ResearchProject } from '../types';

export function downloadMarkdownFile(project: ResearchProject) {
  const content = project.report?.markdown || `# ${project.title}\n\n${project.originalQuery}`;
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${project.title.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 40)}_nexus_intel_report.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function copyMarkdownToClipboard(project: ResearchProject): Promise<boolean> {
  const content = project.report?.markdown || `# ${project.title}\n\n${project.originalQuery}`;
  return navigator.clipboard.writeText(content).then(() => true).catch(() => false);
}

export function downloadPdfReport(project: ResearchProject) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 40;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
      // Header on subsequent pages
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(140, 150, 165);
      doc.text('NEXUS INTEL — Autonomous Deep-Research Intelligence', margin, 25);
      doc.text(`Project ID: ${project.id}`, pageWidth - margin - 100, 25);
      doc.setDrawColor(40, 50, 70);
      doc.line(margin, 30, pageWidth - margin, 30);
      y = margin + 10;
    }
  };

  // Cover / Header Banner
  doc.setFillColor(10, 16, 30);
  doc.rect(margin, y, contentWidth, 75, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(56, 189, 248); // Cyan
  doc.text('NEXUS INTEL', margin + 15, y + 28);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text('AUTONOMOUS DEEP-RESEARCH & MARKET INTELLIGENCE AGENT', margin + 15, y + 42);
  doc.text(`Date: ${new Date(project.completedAt || project.createdAt).toLocaleDateString()} | Scope: ${project.geographicScope} | Category: ${project.category}`, margin + 15, y + 58);

  y += 95;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(240, 246, 252);
  const titleLines = doc.splitTextToSize(project.report?.title || project.title, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 20 + 10;

  // Subtitle
  if (project.report?.subtitle) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(11);
    doc.setTextColor(148, 163, 184);
    const subLines = doc.splitTextToSize(project.report.subtitle, contentWidth);
    doc.text(subLines, margin, y);
    y += subLines.length * 15 + 15;
  }

  // Key Metrics Strip
  checkPageBreak(50);
  doc.setFillColor(15, 23, 42);
  doc.setDrawColor(30, 41, 59);
  doc.rect(margin, y, contentWidth, 36, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text('SOURCES ANALYZED:', margin + 12, y + 22);
  doc.setTextColor(56, 189, 248);
  doc.text(`${project.stats.sourcesAnalyzed}`, margin + 115, y + 22);

  doc.setTextColor(148, 163, 184);
  doc.text('CORROBORATED CLAIMS:', margin + 160, y + 22);
  doc.setTextColor(52, 211, 153);
  doc.text(`${project.stats.claimsCorroborated}`, margin + 285, y + 22);

  doc.setTextColor(148, 163, 184);
  doc.text('DEPTH:', margin + 330, y + 22);
  doc.setTextColor(192, 132, 252);
  doc.text(`${project.depth.toUpperCase()}`, margin + 375, y + 22);

  y += 50;

  // Executive Summary Section
  if (project.report?.executiveSummary) {
    checkPageBreak(60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(56, 189, 248);
    doc.text('EXECUTIVE SUMMARY', margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const execLines = doc.splitTextToSize(project.report.executiveSummary, contentWidth);
    doc.text(execLines, margin, y);
    y += execLines.length * 14 + 20;
  }

  // Methodology
  if (project.report?.methodology) {
    checkPageBreak(50);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(56, 189, 248);
    doc.text('RESEARCH METHODOLOGY', margin, y);
    y += 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(30, 41, 59);
    const methLines = doc.splitTextToSize(project.report.methodology, contentWidth);
    doc.text(methLines, margin, y);
    y += methLines.length * 14 + 20;
  }

  // Detailed Findings
  if (project.report?.detailedFindings && project.report.detailedFindings.length > 0) {
    project.report.detailedFindings.forEach((sec, idx) => {
      checkPageBreak(60);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(15, 23, 42);
      doc.text(`${idx + 1}. ${sec.heading}`, margin, y);
      y += 16;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      const text = sec.content + (sec.citations?.length ? ` [Sources: ${sec.citations.join(', ')}]` : '');
      const lines = doc.splitTextToSize(text, contentWidth);
      doc.text(lines, margin, y);
      y += lines.length * 14 + 18;
    });
  }

  // Competitor Intelligence Overview if present
  if (project.marketIntel?.competitors && project.marketIntel.competitors.length > 0) {
    checkPageBreak(80);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(56, 189, 248);
    doc.text('COMPETITIVE BENCHMARKING', margin, y);
    y += 18;

    project.marketIntel.competitors.slice(0, 4).forEach((comp) => {
      checkPageBreak(50);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(`• ${comp.name} (${comp.marketShareEstimate || 'Key Player'})`, margin + 10, y);
      y += 14;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      const desc = `Model: ${comp.businessModel} | Pricing: ${comp.pricingStrategy} | Presence: ${comp.geographicPresence}`;
      const descLines = doc.splitTextToSize(desc, contentWidth - 20);
      doc.text(descLines, margin + 20, y);
      y += descLines.length * 12 + 10;
    });
  }

  // Sources & Citations Table
  checkPageBreak(80);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(56, 189, 248);
  doc.text('SOURCES & REFERENCES', margin, y);
  y += 16;

  project.sources.slice(0, 10).forEach((src, idx) => {
    checkPageBreak(35);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(`[${idx + 1}] ${src.title}`, margin, y);
    y += 12;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(37, 99, 235);
    doc.text(`${src.publisher} — ${src.url}`, margin + 15, y);
    y += 14;
  });

  // Footer on final page
  const totalPages = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(`NEXUS INTEL — Page ${i} of ${totalPages}`, pageWidth / 2 - 30, pageHeight - 20);
  }

  doc.save(`${project.title.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 35)}_report.pdf`);
}
