import React from 'react';
import * as docx from 'docx';
import saveAs from 'file-saver';

interface OutputAreaProps {
  results: string[] | null;
  isLoading: boolean;
  error: string | null;
}

const OutputArea: React.FC<OutputAreaProps> = ({ results, isLoading, error }) => {
  
  // Helper to remove HTML tags for copying plain text
  const stripHtml = (html: string) => {
    const tmp = document.createElement("DIV");
    tmp.innerHTML = html;
    return tmp.textContent || tmp.innerText || "";
  };

  // Convert Tailwind classes to inline styles for rich text copy (clipboard)
  const convertToRichText = (html: string) => {
    return html
      .replace(/class="text-red-600"/g, 'style="color: #DC2626;"')
      .replace(/class="font-bold text-black"/g, 'style="font-weight: bold; color: black;"');
  };

  const copyToClipboard = async (htmlContent: string, plainText: string) => {
    try {
      const fullHtml = `
        <!DOCTYPE html>
        <html dir="rtl" lang="ar">
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: 'Traditional Arabic', serif; font-size: 22pt; color: #000000; direction: rtl; text-align: right; }
            ul { direction: rtl; text-align: right; list-style-position: inside; }
            li { direction: rtl; text-align: right; margin-bottom: 10pt; }
            p { direction: rtl; text-align: right; }
          </style>
        </head>
        <body dir="rtl" style="font-family: 'Traditional Arabic', serif; font-size: 22pt; color: #000000; direction: rtl; text-align: right;">
          ${htmlContent}
        </body>
        </html>
      `;
      
      if (typeof ClipboardItem !== 'undefined') {
        const htmlBlob = new Blob([fullHtml], { type: "text/html" });
        const textBlob = new Blob([plainText], { type: "text/plain" });
        
        const data = [new ClipboardItem({ 
          "text/html": htmlBlob, 
          "text/plain": textBlob 
        })];
        
        await navigator.clipboard.write(data);
      } else {
        await navigator.clipboard.writeText(plainText);
      }
    } catch (err) {
      console.error("Copy failed:", err);
      await navigator.clipboard.writeText(plainText);
    }
  };

  const handleCopy = (hadithHtml: string) => {
    const richContent = convertToRichText(hadithHtml);
    const richHtml = `
      <ul dir="rtl" style="direction: rtl; text-align: right; margin-right: 0;">
        <li dir="rtl" style="direction: rtl; text-align: right; margin-bottom: 10pt;">
            <span style="font-family: 'Traditional Arabic', serif; font-size: 22pt;">${richContent}</span>
        </li>
      </ul>`;
    const plainText = `- ${stripHtml(hadithHtml)}`;
    copyToClipboard(richHtml, plainText);
  };

  // --- DOCX GENERATION LOGIC ---

  // Helper to parse HTML string into Docx TextRuns
  const parseHtmlToDocxChildren = (htmlString: string): docx.TextRun[] => {
    const children: docx.TextRun[] = [];
    
    // Regex to capture styled spans: 
    // Group 1: red span content
    // Group 2: bold black span content
    const regex = /<span class="text-red-600">(.*?)<\/span>|<span class="font-bold text-black">(.*?)<\/span>/g;
    
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(htmlString)) !== null) {
      // Add text before the match (normal text)
      if (match.index > lastIndex) {
        const plainText = htmlString.substring(lastIndex, match.index);
        children.push(new docx.TextRun({
          text: plainText,
          font: "Traditional Arabic",
          size: 44, // 22pt (docx uses half-points)
          color: "000000",
        }));
      }

      if (match[1]) {
        // Red Text
        children.push(new docx.TextRun({
          text: match[1],
          font: "Traditional Arabic",
          size: 44,
          color: "DC2626", // Red color
        }));
      } else if (match[2]) {
        // Bold Black Text
        children.push(new docx.TextRun({
          text: match[2],
          font: "Traditional Arabic",
          size: 44,
          bold: true,
          color: "000000",
        }));
      }

      lastIndex = regex.lastIndex;
    }

    // Add remaining text after last match
    if (lastIndex < htmlString.length) {
      const remainingText = htmlString.substring(lastIndex);
      children.push(new docx.TextRun({
        text: remainingText,
        font: "Traditional Arabic",
        size: 44,
        color: "000000",
      }));
    }

    return children;
  };

  const handleDownloadWord = async () => {
    if (!results) return;

    // Create Paragraphs
    const paragraphs = results.map(result => {
      const textRuns = parseHtmlToDocxChildren(result);
      return new docx.Paragraph({
        children: textRuns,
        bidirectional: true, // Force RTL
        alignment: docx.AlignmentType.RIGHT, // Align Right
        bullet: {
          level: 0
        },
        spacing: {
            after: 200, // Space after paragraph
        }
      });
    });

    const doc = new docx.Document({
      sections: [{
        properties: {},
        children: paragraphs,
      }],
    });

    try {
      const blob = await docx.Packer.toBlob(doc);
      saveAs(blob, "الاحاديث_المهذبة.docx");
    } catch (err) {
      console.error("Error generating docx:", err);
      alert("حدث خطأ أثناء إنشاء ملف الوورد");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 h-full flex flex-col min-h-[400px]">
      <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <span className="flex items-center justify-center w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">2</span>
          النتيجة المهذبة
        </h2>
        <div className="flex gap-2">
            {results && results.length > 0 && (
                <>
                <button 
                    onClick={handleDownloadWord}
                    className="text-sm flex items-center gap-1 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800 px-3 py-1.5 rounded transition-colors"
                    title="تحميل كملف Word"
                >
                     <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                    </svg>
                    تحميل Word
                </button>
                </>
            )}
        </div>
      </div>

      <div className="flex-1 bg-slate-50 rounded-xl border border-slate-100 p-4 overflow-y-auto">
        {isLoading ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-4">
                <div className="h-4 w-4 bg-slate-200 rounded mt-1"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-1/4"></div>
                  <div className="h-4 bg-slate-200 rounded w-full"></div>
                  <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full text-red-500 text-center p-4">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mb-3 opacity-50">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <p className="font-medium">{error}</p>
          </div>
        ) : results && results.length > 0 ? (
          <ul className="space-y-4">
            {results.map((hadith, index) => (
              <li key={index} className="group relative bg-white p-4 rounded-lg shadow-sm border border-slate-100 hover:border-emerald-200 hover:shadow-md transition-all">
                <div className="flex gap-3">
                  <span className="flex-shrink-0 w-2 h-2 bg-emerald-600 rounded-full mt-4">
                    {/* Bullet Point */}
                  </span>
                  <p 
                    className="font-serif text-2xl leading-loose text-slate-700 flex-1"
                    dangerouslySetInnerHTML={{ __html: hadith }}
                  />
                </div>
                <button
                  onClick={() => handleCopy(hadith)}
                  className="absolute left-4 top-4 p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  title="نسخ بنفس التنسيق"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 00-3.375-3.375h-1.5" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16 mb-4 opacity-30">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <p>النتائج ستظهر هنا</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OutputArea;