import { createRequire } from 'node:module';
const req = createRequire(process.cwd() + '/package.json');
const pdfParse = req('pdf-parse');
import Tesseract from 'tesseract.js';
import fs from 'node:fs/promises';

export interface OcrResult {
  pages: {
    pageNumber: number;
    textContent: string;
    confidence?: number;
    status: 'good' | 'review' | 'failed';
  }[];
  status: 'completed' | 'partial' | 'failed';
  error?: string;
}

export async function processPdf(filePath: string): Promise<OcrResult> {
  try {
    const dataBuffer = await fs.readFile(filePath);
    
    const pages: any[] = [];
    
    function render_page(pageData: any) {
        const render_options = {
            normalizeWhitespace: false,
            disableCombineTextItems: false
        };
        return pageData.getTextContent(render_options)
        .then(function(textContent: any) {
            let lastY, text = '';
            for (const item of textContent.items) {
                if (lastY == item.transform[5] || !lastY){
                    text += item.str;
                }  
                else{
                    text += '\n' + item.str;
                }    
                lastY = item.transform[5];
            }
            return text;
        });
    }
    
    const options = {
        pagerender: function(pageData: any) {
            return render_page(pageData).then((text: string) => {
                pages.push({
                    pageNumber: pageData.pageIndex + 1,
                    textContent: text.trim(),
                    status: text.trim().length < 50 ? 'review' : 'good' // Short text => likely scanned/image
                });
                return text;
            });
        }
    };
    
    await pdfParse(dataBuffer, options);
    
    if (pages.length === 0) {
       return { pages: [], status: 'failed', error: 'No pages found or could not extract text' };
    }
    
    const status = pages.some(p => p.status === 'review') ? 'partial' : 'completed';
    return { pages, status };
  } catch (error: any) {
    return { pages: [], status: 'failed', error: error.message };
  }
}

export async function processImage(filePath: string): Promise<OcrResult> {
  try {
    const worker = await Tesseract.createWorker('eng');
    const ret = await worker.recognize(filePath);
    await worker.terminate();
    
    const text = ret.data.text.trim();
    
    return {
      pages: [{
        pageNumber: 1,
        textContent: text,
        confidence: ret.data.confidence,
        status: text.length > 0 ? 'good' : 'review'
      }],
      status: 'completed'
    };
  } catch (error: any) {
    return { pages: [], status: 'failed', error: error.message };
  }
}

export async function extractText(filePath: string, mimeType: string): Promise<OcrResult> {
  if (mimeType === 'application/pdf' || filePath.toLowerCase().endsWith('.pdf')) {
    return processPdf(filePath);
  } else if (mimeType.startsWith('image/') || filePath.match(/\.(png|jpe?g|bmp)$/i)) {
    return processImage(filePath);
  } else {
    throw new Error(`Unsupported file type for OCR: ${mimeType}`);
  }
}
