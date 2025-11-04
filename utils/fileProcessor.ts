import * as pdfjsLib from 'pdfjs-dist';
import * as mammoth from 'mammoth';
import JSZip from 'jszip';

// Configure the worker for pdf.js. The worker script is loaded from a CDN.
// The `new URL(...)` pattern is for bundlers and doesn't work in this import-map-based environment.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://esm.sh/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs`;


/**
 * Extracts text content from a PDF file.
 * @param file The PDF file.
 * @returns A promise that resolves to the extracted text.
 */
async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
  let text = '';
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    // The type for item is TextItem from 'pdfjs-dist/types/src/display/api'
    // but to avoid adding a heavy type dependency, we use `any` here.
    text += content.items.map((item: any) => item.str).join(' ');
    text += '\n\n'; // Add spacing between pages
  }
  return text;
}

/**
 * Extracts text content from a DOCX file.
 * @param file The DOCX file.
 * @returns A promise that resolves to the extracted text.
 */
async function extractTextFromDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

/**
 * Extracts text content from a PPTX file by unzipping it and parsing the slide XMLs.
 * @param file The PPTX file.
 * @returns A promise that resolves to the extracted text.
 */
async function extractTextFromPptx(file: File): Promise<string> {
  const zip = await JSZip.loadAsync(file);
  const slideFiles = Object.keys(zip.files).filter(name => name.startsWith('ppt/slides/slide') && name.endsWith('.xml'));
  
  let fullText = '';
  const parser = new DOMParser();
  const drawingMLNamespace = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  
  // Process slides in order (slide1.xml, slide2.xml, etc.)
  slideFiles.sort((a, b) => {
    const numA = parseInt(a.match(/(\d+)\.xml$/)?.[1] || '0', 10);
    const numB = parseInt(b.match(/(\d+)\.xml$/)?.[1] || '0', 10);
    return numA - numB;
  });

  for (const slideFile of slideFiles) {
    const slideContent = await zip.file(slideFile)!.async('string');
    const xmlDoc = parser.parseFromString(slideContent, 'application/xml');
    const textNodes = xmlDoc.getElementsByTagNameNS(drawingMLNamespace, 't');
    let slideText = '';
    for (let i = 0; i < textNodes.length; i++) {
        slideText += textNodes[i].textContent + ' ';
    }
    fullText += slideText.trim() + '\n\n'; // Add spacing between slides
  }
  
  return fullText;
}

/**
 * Extracts text from a file based on its extension.
 * @param file The file to process.
 * @returns A promise that resolves to the extracted text.
 * @throws An error if the file type is unsupported.
 */
export async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'txt':
      return file.text();
    case 'pdf':
      return extractTextFromPdf(file);
    case 'docx':
      return extractTextFromDocx(file);
    case 'pptx':
      return extractTextFromPptx(file);
    default:
      throw new Error(`Unsupported file type: .${extension}. Please use .txt, .pdf, .docx, or .pptx.`);
  }
}