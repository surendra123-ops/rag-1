module.exports = {
  APP_NAME: 'AI Q&A Application using RAG',
  API_PREFIX: '/api/v1',
  DEFAULT_PORT: 5000,
  DEFAULT_LOG_LEVEL: 'info',
  DEFAULT_DATABASE_NAME: 'jaadex_rag',

  CHROMA_URL: 'http://localhost:8000',
  CHROMA_COLLECTION: 'jaadex_documents',
  
  DEFAULT_RAG_TOP_K: 5,
  DOCUMENTS_DIR: 'documents',
  SUPPORTED_DOCUMENT_EXTENSIONS: ['.pdf', '.txt'],
  DEFAULT_CHUNK_SIZE: 1000,
  DEFAULT_CHUNK_OVERLAP: 200,
  HTTP_STATUS: {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    INTERNAL_SERVER_ERROR: 500,
  },
};
