import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileText, Code, Database, Check, FileImage } from 'lucide-react';
import { SEOAnalysis } from '../../types';
import { exportService } from '../../services/exportService';
import { generateProfessionalSEOReport } from '../../utils/professionalReportGenerator';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ExportPanelProps {
  analysis: SEOAnalysis;
}

export function ExportPanel({ analysis }: ExportPanelProps) {
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleExport = async (format: 'json' | 'txt') => {
    setExportStatus(`Exporting as ${format.toUpperCase()}...`);
    
    try {
      if (format === 'json') {
        exportService.exportAsJSON(analysis);
      } else {
        exportService.exportAsTXT(analysis);
      }
      
      setExportStatus(`Successfully exported as ${format.toUpperCase()}`);
      setTimeout(() => setExportStatus(null), 3000);
    } catch (error) {
      setExportStatus('Export failed. Please try again.');
      setTimeout(() => setExportStatus(null), 3000);
    }
  };

  const handlePDFExport = async () => {
    setIsGeneratingPDF(true);
    setExportStatus('Generating professional 10+ page PDF report...');
    
    try {
      // Generate comprehensive professional report
      const reportHTML = generateProfessionalSEOReport(analysis);
      
      // Create a temporary container for PDF generation
      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = reportHTML;
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.top = '0';
      tempContainer.style.width = '210mm'; // A4 width
      tempContainer.style.backgroundColor = 'white';
      document.body.appendChild(tempContainer);
      
      // Generate PDF using jsPDF and html2canvas
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      // Add first page
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      // Add additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Download PDF
      const fileName = `Professional-SEO-Report-${new URL(analysis.url).hostname}-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);
      
      // Clean up
      document.body.removeChild(tempContainer);
      
      setExportStatus('Professional PDF report downloaded successfully!');
      setTimeout(() => setExportStatus(null), 3000);
    } catch (error) {
      console.error('PDF generation failed:', error);
      
      // Fallback to print dialog method
      try {
        const reportHTML = generateProfessionalSEOReport(analysis);
        const printWindow = window.open('', '_blank', 'width=800,height=600');
        printWindow.document.write(reportHTML);
        printWindow.document.close();
        
        await new Promise(resolve => {
          printWindow.onload = () => {
            setTimeout(() => {
              printWindow.print();
              resolve(true);
            }, 1000);
          };
        });
        
        setExportStatus('PDF opened in print dialog. Use "Save as PDF" to download.');
        setTimeout(() => setExportStatus(null), 5000);
      } catch (fallbackError) {
        setExportStatus('PDF generation failed. Please try again.');
        setTimeout(() => setExportStatus(null), 3000);
      }
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white rounded-2xl shadow-lg p-6"
    >
      <div className="mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Export Analysis</h2>
        <p className="text-gray-600">Download your SEO analysis for future reference</p>
      </div>

      {exportStatus && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center text-green-700"
        >
          <Check className="h-5 w-5 mr-2" />
          <span>{exportStatus}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.button
          onClick={() => handleExport('json')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center p-4 border border-gray-300 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
        >
          <div className="bg-blue-100 group-hover:bg-blue-200 p-3 rounded-lg mr-4 transition-colors">
            <Database className="h-6 w-6 text-blue-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">JSON Format</h3>
            <p className="text-sm text-gray-600">Structured data for developers</p>
          </div>
        </motion.button>

        <motion.button
          onClick={() => handleExport('txt')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="flex items-center p-4 border border-gray-300 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
        >
          <div className="bg-blue-100 group-hover:bg-blue-200 p-3 rounded-lg mr-4 transition-colors">
            <FileText className="h-6 w-6 text-blue-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">Text Report</h3>
            <p className="text-sm text-gray-600">Human-readable summary</p>
          </div>
        </motion.button>

        <motion.button
          onClick={handlePDFExport}
          disabled={isGeneratingPDF}
          whileHover={{ scale: isGeneratingPDF ? 1 : 1.02 }}
          whileTap={{ scale: isGeneratingPDF ? 1 : 0.98 }}
          className={`flex items-center p-4 border border-gray-300 rounded-xl transition-all duration-200 group ${
            isGeneratingPDF 
              ? 'opacity-50 cursor-not-allowed' 
              : 'hover:border-red-300 hover:bg-red-50'
          }`}
        >
          <div className="bg-red-100 group-hover:bg-red-200 p-3 rounded-lg mr-4 transition-colors">
            <FileImage className="h-6 w-6 text-red-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-gray-900">Professional PDF</h3>
            <p className="text-sm text-gray-600">Complete analysis report</p>
          </div>
        </motion.button>
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h4 className="font-medium text-gray-900 mb-2">Analysis Summary</h4>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Website:</span>
            <p className="font-medium text-gray-900 break-all">{analysis.url}</p>
          </div>
          <div>
            <span className="text-gray-600">Health Score:</span>
            <p className="font-medium text-gray-900">{analysis.healthScore}/100</p>
          </div>
          <div>
            <span className="text-gray-600">Issues Found:</span>
            <p className="font-medium text-gray-900">{analysis.issues.length}</p>
          </div>
          <div>
            <span className="text-gray-600">AI Suggestions:</span>
            <p className="font-medium text-gray-900">{analysis.suggestions.length}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
