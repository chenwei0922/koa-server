// import mammoth from 'mammoth';
// import * as cheerio from 'cheerio';
import {PDFParse} from 'pdf-parse';
import { readFile } from './path.js';


export class DocumentLoader {
  static async loadTextFile(filePath) {
    try{
      const content = await readFile(filePath, 'utf-8')
      return content
    }catch(error){
      console.log(error)
      throw new Error(`读取文本文件失败: ${error.message}`);
    }
  }
  static async loadPdfFile(filePath) {
    try {
      const dataBuffer = await readFile(filePath);
      const pdf = new PDFParse({ data: dataBuffer });
      const data = await pdf.getText();
      // console.log(data)
      return data.text
      // return {
      //   content: data.text,
      //   metadata: {
      //     type: 'pdf',
      //     source: path.basename(filePath),
      //     pages: data.total,
      //   }
      // };
    } catch (error) {
      throw new Error(`读取PDF文件失败: ${error?.message}`);
    }
  }
  // static async loadWord(filePath: string) {
  //   try {
  //     const fs = await import('fs/promises');
  //     const dataBuffer = await fs.readFile(filePath);
  //     const result = await mammoth.extractRawText({ buffer: dataBuffer });
  //     return [{
  //       content: result.value,
  //       metadata: {
  //         type: 'word' as MetaDataType,
  //         source: path.basename(filePath),
  //       }
  //     }];
  //   }
  //   catch (error:any) {
  //     throw new Error(`读取Word文件失败: ${error?.message}`);
  //   }
  // }
  // static async loadDirectory(directoryPath: string) {
  //   try {
  //     const fs = await import('fs/promises');
  //     const files = await fs.readdir(directoryPath);
  //     const documents = []
  //     for (const file of files) {
  //       const filePath = path.join(directoryPath, file);
  //       const stat = await fs.stat(filePath);
  //       if (stat.isFile()) {
          
  //         let loadedDocs: DocumentItem[] = []
  //         const ext = path.extname(file).toLowerCase();
  //         if (ext === '.txt') {
  //           loadedDocs = await this.loadTextFile(filePath);
  //         }else if (ext === '.pdf') {
  //           loadedDocs = await this.loadPdfFile(filePath);
  //         }else if (ext === '.docx') {
  //           loadedDocs = await this.loadWord(filePath);
  //         }
  //         documents.push(...loadedDocs);
  //       }
  //     }
  //     console.log(`加载了 ${documents.length} 个文档`);
  //     return documents
  //   }
  //   catch (error:any) {
  //     throw new Error(`读取目录失败: ${error?.message}`);
  //   }
  // }
}

