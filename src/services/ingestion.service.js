const fs = require('fs/promises');
const path = require('path');
const pdfParse = require('pdf-parse');
const { RecursiveCharacterTextSplitter } = require('@langchain/textsplitters');
const logger = require('../utils/logger.util');
const {
  DOCUMENTS_DIR,
  SUPPORTED_DOCUMENT_EXTENSIONS,
  DEFAULT_CHUNK_SIZE,
  DEFAULT_CHUNK_OVERLAP,
} = require('../utils/constants.util');
const { generateEmbeddings } = require('./embedding.service');
const { replaceDocumentChunks } = require('./chroma.service');

const ROOT_DIR = path.resolve(__dirname, '../..');

function getDocumentsDirectory() {
  return path.resolve(ROOT_DIR, DOCUMENTS_DIR);
}

function isSupportedDocument(filePath) {
  return SUPPORTED_DOCUMENT_EXTENSIONS.includes(path.extname(filePath).toLowerCase());
}

function buildDocumentId(filePath) {
  return path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
}

async function collectFiles(directoryPath) {
  const entries = await fs.readdir(directoryPath, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      const nestedFiles = await collectFiles(entryPath);
      files.push(...nestedFiles);
      continue;
    }

    if (entry.isFile() && isSupportedDocument(entryPath)) {
      files.push(entryPath);
    }
  }

  return files;
}

async function loadPdfDocument(filePath) {
  const buffer = await fs.readFile(filePath);
  const parsed = await pdfParse(buffer);

  return {
    text: parsed.text || '',
    metadata: {
      pageNumber: null,
      totalPages: parsed.numpages || null,
    },
  };
}

async function loadTxtDocument(filePath) {
  const text = await fs.readFile(filePath, 'utf8');

  return {
    text,
    metadata: {
      pageNumber: null,
    },
  };
}

async function loadDocument(filePath) {
  const extension = path.extname(filePath).toLowerCase();

  if (extension === '.pdf') {
    return loadPdfDocument(filePath);
  }

  if (extension === '.txt') {
    return loadTxtDocument(filePath);
  }

  return null;
}

async function loadDocuments() {
  const documentsDirectory = getDocumentsDirectory();

  try {
    await fs.access(documentsDirectory);
  } catch (error) {
    const missingDirectoryError = new Error(`Documents folder not found at ${documentsDirectory}`);
    missingDirectoryError.statusCode = 404;
    throw missingDirectoryError;
  }

  const files = await collectFiles(documentsDirectory);

  if (files.length === 0) {
    return [];
  }

  const documents = [];

  for (const filePath of files) {
    try {
      const loadedDocument = await loadDocument(filePath);

      if (!loadedDocument || !loadedDocument.text || !loadedDocument.text.trim()) {
        continue;
      }

      documents.push({
        text: loadedDocument.text,
        metadata: {
          documentId: buildDocumentId(filePath),
          fileName: path.basename(filePath),
          source: path.relative(ROOT_DIR, filePath).replace(/\\/g, '/'),
          pageNumber: loadedDocument.metadata.pageNumber ?? null,
          totalPages: loadedDocument.metadata.totalPages ?? null,
          createdAt: new Date().toISOString(),
        },
      });
    } catch (error) {
      logger.error(`Failed to read document: ${filePath}`, error);
    }
  }

  return documents;
}

async function splitDocuments(documents) {
  if (!Array.isArray(documents) || documents.length === 0) {
    return [];
  }

  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: DEFAULT_CHUNK_SIZE,
    chunkOverlap: DEFAULT_CHUNK_OVERLAP,
  });

  const chunks = [];

  for (const document of documents) {
    const textChunks = await splitter.splitText(document.text);

    textChunks.forEach((chunkText, index) => {
      const metadata = {
        ...document.metadata,
        chunkIndex: index,
      };

      chunks.push({
        id: `${document.metadata.documentId}:${index}`,
        pageContent: chunkText,
        metadata,
      });
    });
  }

  return chunks;
}

async function saveChunks(chunks, embeddings) {
  if (!Array.isArray(chunks) || chunks.length === 0) {
    return 0;
  }

  const chunksByDocument = new Map();

  chunks.forEach((chunk, index) => {
    const documentId = chunk.metadata.documentId;
    if (!chunksByDocument.has(documentId)) {
      chunksByDocument.set(documentId, []);
    }

    chunksByDocument.get(documentId).push({
      ...chunk,
      embedding: embeddings[index],
    });
  });

  let storedCount = 0;

  for (const [documentId, records] of chunksByDocument.entries()) {
    const count = await replaceDocumentChunks(documentId, records);
    storedCount += count;
  }

  return storedCount;
}

async function ingestDocuments() {
  const loadedDocuments = await loadDocuments();

  if (loadedDocuments.length === 0) {
    return {
      documentsProcessed: 0,
      chunksCreated: 0,
      vectorsStored: 0,
      message: 'No supported documents found in the documents folder.',
    };
  }

  const chunks = await splitDocuments(loadedDocuments);

  if (chunks.length === 0) {
    return {
      documentsProcessed: loadedDocuments.length,
      chunksCreated: 0,
      vectorsStored: 0,
      message: 'Documents were loaded but no text chunks were created.',
    };
  }

  const embeddings = await generateEmbeddings(chunks.map((chunk) => chunk.pageContent));
  const vectorsStored = await saveChunks(chunks, embeddings);

  return {
    documentsProcessed: loadedDocuments.length,
    chunksCreated: chunks.length,
    vectorsStored,
    message: 'Documents processed successfully.',
  };
}

module.exports = {
  ingestDocuments,
  loadDocuments,
  splitDocuments,
};