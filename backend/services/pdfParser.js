const mammoth = require('mammoth')
const Tesseract = require('tesseract.js')
const { fromBuffer } = require('pdf2pic')
const { PDFParse } = require('pdf-parse')
const XLSX = require('xlsx')

const ocrImage = async (imageBuffer) => {
  const { data: { text } } = await Tesseract.recognize(imageBuffer, 'eng', {
    logger: () => {}
  })
  return text.trim()
}

const extractTextFromPDF = async (buffer) => {
  try {
    const parser = new PDFParse({ data: buffer })
    const result = await parser.getText()
    await parser.destroy()
    return result.text?.trim() || ''
  } catch (e) {
    return ''
  }
}

const isMeaningfulText = (text) => {
  if (!text || text.trim().length < 100) return false
  const cleaned = text
    .replace(/--\s*\d+\s*of\s*\d+\s*--/gi, '')
    .replace(/CamScanner/gi, '')
    .replace(/Scanned with/gi, '')
    .replace(/www\.\S+/gi, '')
    .trim()
  if (cleaned.length < 100) return false
  const words = cleaned.split(/\s+/).filter(w => w.length > 2)
  if (words.length < 10) return false
  return true
}

const ocrPDF = async (buffer) => {
  const converter = fromBuffer(buffer, {
    density: 200,
    format: 'png',
    width: 1654,
    height: 2339,
    saveFilename: 'page',
    savePath: '/tmp'
  })
  const info = await converter.bulk(-1, { responseType: 'buffer' })
  const allText = []
  for (let i = 0; i < info.length; i++) {
    if (info[i].buffer) {
      const text = await ocrImage(info[i].buffer)
      if (text) allText.push(text)
    }
  }
  return allText.join('\n\n')
}

const extractExcel = (buffer) => {
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const allText = []
  workbook.SheetNames.forEach(sheetName => {
    const sheet = workbook.Sheets[sheetName]
    const csv = XLSX.utils.sheet_to_csv(sheet)
    if (csv.trim()) {
      allText.push(`Sheet: ${sheetName}\n${csv}`)
    }
  })
  return allText.join('\n\n')
}

const extractPPTX = async (buffer) => {
  try {
    const pptxParser = require('pptx-parser')
    const result = await pptxParser.parse(buffer)
    const allText = []
    if (result && result.slides) {
      result.slides.forEach((slide, i) => {
        const slideText = []
        if (slide.texts) {
          slide.texts.forEach(t => {
            if (t.text) slideText.push(t.text)
          })
        }
        if (slideText.length > 0) {
          allText.push(`Slide ${i + 1}:\n${slideText.join('\n')}`)
        }
      })
    }
    return allText.join('\n\n')
  } catch (e) {
    return ''
  }
}

const parseFile = async (buffer, mimetype, originalname) => {
  const ext = originalname ? originalname.split('.').pop().toLowerCase() : ''
  try {
    if (mimetype === 'application/pdf') {
      const normalText = await extractTextFromPDF(buffer)
      if (isMeaningfulText(normalText)) return normalText
      const ocrText = await ocrPDF(buffer)
      if (!ocrText || ocrText.trim().length < 50) {
        throw new Error('Could not extract readable text from this PDF. Please try a clearer scan or text-based PDF.')
      }
      return ocrText
    }

    if (
      mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      mimetype === 'application/msword' ||
      ext === 'docx' || ext === 'doc'
    ) {
      const result = await mammoth.extractRawText({ buffer })
      return result.value
    }

    if (
      mimetype === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      mimetype === 'application/vnd.ms-excel' ||
      ext === 'xlsx' || ext === 'xls'
    ) {
      return extractExcel(buffer)
    }

    if (
      mimetype === 'application/vnd.openxmlformats-officedocument.presentationml.presentation' ||
      mimetype === 'application/vnd.ms-powerpoint' ||
      ext === 'pptx' || ext === 'ppt'
    ) {
      return extractPPTX(buffer)
    }

    if (mimetype === 'text/html' || ext === 'html') {
      const text = buffer.toString('utf-8')
      return text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    }

    throw new Error('Unsupported file type')
  } catch (error) {
    throw new Error('File parsing failed: ' + error.message)
  }
}

module.exports = { parseFile }