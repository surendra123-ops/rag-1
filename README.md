# AI Q&A Application using RAG

Backend-only Retrieval-Augmented Generation (RAG) application built using JavaScript, Node.js, Express.js, LangChain, ChromaDB, MongoDB, and OpenAI.

---

## 1. Project Overview

Retrieval-Augmented Generation (RAG) is an AI architecture that first retrieves relevant information from a knowledge base and then uses a Large Language Model (LLM) to generate a grounded answer.

Purpose of this project:

- Build a production-style backend API for document-based question answering.
- Improve answer quality by retrieving relevant document chunks before generating a response.
- Persist conversation history (question, answer, confidence, context chunks, metadata) for future retrieval.

Overall workflow in simple language:

1. Read PDF and TXT files from the `documents` folder.
2. Split text into smaller chunks.
3. Convert chunks into embeddings.
4. Store embeddings in ChromaDB.
5. Accept user questions through API.
6. Retrieve top similar chunks using vector search.
7. Build prompt with retrieved context and question.
8. Generate answer using LangChain + OpenAI.
9. Save result and metadata in MongoDB.
10. Expose history APIs for listing, reading, and deleting conversations.

---

## 2. Features

- Document ingestion from local folder
- PDF support
- TXT support
- Recursive text chunking
- Embedding generation using OpenAI embedding model
- ChromaDB vector storage
- Semantic similarity search
- AI-powered question answering via LangChain + OpenAI
- Structured output (answer, confidence, sources)
- MongoDB history storage
- History management APIs
- Pagination for history listing
- Search in history by question text
- Sorting by `createdAt`, `question`, or `confidence`
- Centralized error handling middleware
- Request validation for body, query, and route params

---

## 3. Tech Stack

| Layer | Technology |
| --- | --- |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Language | JavaScript (CommonJS) |
| AI Framework | LangChain |
| LLM Provider | OpenAI |
| Chat Model | `gpt-4o-mini` (configurable) |
| Embedding Model | `text-embedding-3-small` (configurable) |
| Vector Database | ChromaDB |
| Primary Database | MongoDB (Mongoose) |
| Validation | Custom validators + Zod dependency |

---

## 4. Project Architecture

This project follows a layered backend architecture for separation of concerns.

- **Routes**: Define endpoint paths and map them to controllers.
- **Controllers**: Receive HTTP requests, call services, return formatted responses.
- **Services**: Contain core business logic (ingestion, RAG pipeline, history operations).
- **Models**: Mongoose schema for MongoDB collections.
- **Config**: Centralized setup for app settings, database, Chroma, environment, LLM.
- **Middleware**: Request logger and centralized error handler.
- **Validators**: Validate request body, query, and route params.
- **Prompts**: System and user prompt templates used in LLM calls.
- **Utils**: Shared helper utilities (logger, constants, response helpers, error helpers).

---

## 5. Folder Structure

```text
jaadex-assignment/
├── .env
├── .env.example
├── package.json
├── package-lock.json
├── PROJECT_PROGRESS.md
├── README.md
├── chroma/
│   ├── chroma.sqlite3
│   └── 311cd427-9376-4aa3-8816-f5bc1c132187/
├── documents/
├── postman/
│   └── AI_QA_RAG.postman_collection.json
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   ├── app.config.js
    │   ├── chroma.js
    │   ├── database.js
    │   ├── dotenv.config.js
    │   ├── index.js
    │   └── llm.js
    ├── controllers/
    │   ├── ask.controller.js
    │   ├── history.controller.js
    │   └── ingest.controller.js
    ├── middleware/
    │   ├── error.middleware.js
    │   └── requestLogger.middleware.js
    ├── models/
    │   └── QueryHistory.js
    ├── prompts/
    │   ├── system.prompt.js
    │   └── user.prompt.js
    ├── routes/
    │   ├── ask.routes.js
    │   ├── health.routes.js
    │   ├── history.routes.js
    │   ├── index.js
    │   └── ingest.routes.js
    ├── services/
    │   ├── chroma.service.js
    │   ├── embedding.service.js
    │   ├── history.service.js
    │   ├── ingestion.service.js
    │   ├── llm.service.js
    │   └── rag.service.js
    ├── utils/
    │   ├── constants.util.js
    │   ├── http-error.util.js
    │   ├── logger.util.js
    │   └── response.util.js
    └── validators/
        ├── ask.validator.js
        └── history.validator.js
```

Folder explanations:

- `src/config`: Stores application and external service configuration.
- `src/controllers`: Handles incoming requests and outgoing responses.
- `src/services`: Contains core business logic.
- `src/models`: Defines MongoDB models.
- `src/routes`: API route definitions.
- `src/middleware`: Global middleware (logging, error handling).
- `src/validators`: Request input validation.
- `src/prompts`: LLM prompt templates.
- `src/utils`: Reusable helpers/utilities.
- `documents`: Input PDFs/TXTs for ingestion.
- `postman`: Ready-to-import Postman collection.

---

## 6. Prerequisites

Install and keep ready:

- Node.js (recommended v18+)
- MongoDB (local or Atlas)
- Python (recommended 3.9+)
- `pip` (Python package manager)
- ChromaDB (installed via `pip install chromadb`)
- OpenAI API Key

---

## 7. Installation

1. Clone the repository:

```bash
git clone <your-repository-url>
cd jaadex-assignment
```

2. Install Node.js dependencies:

```bash
npm install
```

3. Create `.env` from `.env.example`:

```bash
copy .env.example .env
```

4. Update `.env` with your actual values.

---

## 8. Environment Variables

| Variable | Description | Required |
| --- | --- | --- |
| `NODE_ENV` | Runtime mode (`development`/`production`) | No |
| `PORT` | Backend server port | No |
| `APP_NAME` | Application display name | No |
| `API_PREFIX` | API base prefix (default `/api/v1`) | No |
| `LOG_LEVEL` | Log verbosity (`info`, `debug`, etc.) | No |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `MONGODB_DB_NAME` | MongoDB database name | No |
| `CHROMA_URL` | ChromaDB server URL | Yes |
| `CHROMA_COLLECTION` | Chroma collection name | Yes |
| `OPENAI_API_KEY` | OpenAI API key | Yes |
| `OPENAI_CHAT_MODEL` | OpenAI chat model used for answer generation | Yes |
| `OPENAI_EMBEDDING_MODEL` | OpenAI embedding model for vectors | Yes |
| `RAG_TOP_K` | Number of top chunks to retrieve per question | No |

Example:

```env
NODE_ENV=development
PORT=5000
APP_NAME=AI Q&A Application using RAG
API_PREFIX=/api/v1
LOG_LEVEL=info
MONGODB_URI=mongodb://127.0.0.1:27017/jaadex_rag
MONGODB_DB_NAME=jaadex_rag
CHROMA_URL=http://127.0.0.1:8000
CHROMA_COLLECTION=jaadex_documents
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small
RAG_TOP_K=5
```

---

## 9. Starting the Application

Step 1: Install ChromaDB

```bash
pip install chromadb
```

Step 2: Run ChromaDB server

```bash
chroma run
```

Step 3: Install project dependencies

```bash
npm install
```

Step 4: Start the backend

```bash
npm start
```

Expected logs on successful startup (format may include timestamps):

```text
MongoDB connected: <host>/<db-name>
Chroma collection ready: <collection-name>
AI Q&A Application using RAG started on port 5000
```

---

## 10. RAG Workflow

```text
Documents
   ↓
Chunking
   ↓
Embeddings
   ↓
ChromaDB
   ↓
Question
   ↓
Embedding
   ↓
Similarity Search
   ↓
Prompt
   ↓
LLM
   ↓
Answer
   ↓
MongoDB
```

---

## 11. API Documentation

Base URL:

```text
http://localhost:5000/api/v1
```

### 11.1 POST /api/v1/ingest

Purpose:

- Reads all supported documents from `documents` folder.
- Splits text into chunks.
- Generates embeddings.
- Stores vectors in ChromaDB.

HTTP Method:

- `POST`

Request URL:

```http
POST /api/v1/ingest
```

Request Body:

- No request body required.

Query Parameters:

- None

Success Response (200):

```json
{
  "success": true,
  "message": "Documents processed successfully.",
  "data": {
    "documentsProcessed": 3,
    "chunksCreated": 147,
    "vectorsStored": 147
  }
}
```

Error Response (example):

```json
{
  "success": false,
  "message": "Documents folder not found at <absolute-path>",
  "error": {
    "name": "Error",
    "stack": "..."
  }
}
```

### 11.2 POST /api/v1/ask

Purpose:

- Generates embedding for question.
- Retrieves relevant chunks from ChromaDB.
- Calls LLM with retrieved context.
- Returns structured answer.
- Stores history in MongoDB.

HTTP Method:

- `POST`

Request URL:

```http
POST /api/v1/ask
```

Request Body:

```json
{
  "question": "What is Andhra Pradesh?"
}
```

Query Parameters:

- None

Success Response (200):

```json
{
  "success": true,
  "message": "Answer generated successfully.",
  "data": {
    "answer": "...",
    "confidence": "high",
    "sources": [
      "documents/example.pdf"
    ]
  }
}
```

Error Response (example):

```json
{
  "success": false,
  "message": "question cannot be empty.",
  "error": {
    "name": "Error",
    "stack": "..."
  }
}
```

### 11.3 GET /api/v1/history

Purpose:

- Returns conversation history with pagination, filtering, and sorting.

HTTP Method:

- `GET`

Request URL:

```http
GET /api/v1/history
```

Query Parameters:

- `page` (optional, default `1`)
- `limit` (optional, default `10`)
- `search` (optional)
- `sortBy` (optional: `createdAt`, `question`, `confidence`; default `createdAt`)
- `sortOrder` (optional: `asc` or `desc`; default `desc`)

All query parameters are optional.

Examples:

```http
GET /api/v1/history
GET /api/v1/history?page=2
GET /api/v1/history?limit=20
GET /api/v1/history?search=Andhra
GET /api/v1/history?sortOrder=asc
GET /api/v1/history?sortBy=question
GET /api/v1/history?page=1&limit=10&search=Andhra
```

Success Response (200):

```json
{
  "success": true,
  "message": "History fetched successfully.",
  "data": {
    "total": 25,
    "page": 1,
    "limit": 10,
    "records": []
  }
}
```

Error Response (example):

```json
{
  "success": false,
  "message": "sortOrder must be asc or desc.",
  "error": {
    "name": "Error",
    "stack": "..."
  }
}
```

### 11.4 GET /api/v1/history/:id

Purpose:

- Returns one conversation by ID.

HTTP Method:

- `GET`

Request URL:

```http
GET /api/v1/history/:id
```

Request Body:

- None

Query Parameters:

- None

Success Response (200):

```json
{
  "success": true,
  "message": "History fetched successfully.",
  "data": {
    "question": "What is Andhra Pradesh?",
    "answer": "...",
    "confidence": "high",
    "retrievedChunks": [],
    "createdAt": "2026-07-16T10:00:00.000Z"
  }
}
```

Error Response (example):

```json
{
  "success": false,
  "message": "History record not found.",
  "error": {
    "name": "Error",
    "stack": "..."
  }
}
```

### 11.5 DELETE /api/v1/history/:id

Purpose:

- Deletes one history record by ID.

HTTP Method:

- `DELETE`

Request URL:

```http
DELETE /api/v1/history/:id
```

Request Body:

- None

Query Parameters:

- None

Success Response (200):

```json
{
  "success": true,
  "message": "History deleted successfully.",
  "data": {}
}
```

Error Response (example):

```json
{
  "success": false,
  "message": "Invalid history id.",
  "error": {
    "name": "Error",
    "stack": "..."
  }
}
```

---

## 12. Postman Testing Guide

Recommended testing order:

1. Start ChromaDB.
2. Start Backend.
3. `POST /api/v1/ingest`.
4. `POST /api/v1/ask`.
5. `GET /api/v1/history`.
6. `GET /api/v1/history/:id`.
7. `DELETE /api/v1/history/:id`.

Why this order should be followed:

- Ingestion must run first to index documents in ChromaDB.
- `POST /ask` requires indexed vectors for retrieval.
- History endpoints depend on records created by successful `POST /ask` calls.

---

## 13. Database Design

### ChromaDB Stores

- Text chunks
- Embeddings (vectors)
- Metadata (source, fileName, chunkIndex, pageNumber, createdAt, etc.)

### MongoDB Stores (`QueryHistory`)

- Question
- Answer
- Confidence
- Retrieved Chunks
- Timestamp (`createdAt`)

---

## 14. Error Handling

This project uses centralized error handling via middleware.

How it works:

- Controllers and services throw errors.
- Errors are forwarded to a global error middleware.
- Middleware returns consistent JSON error response format.

Standard error response format:

```json
{
  "success": false,
  "message": "Error message here",
  "error": {
    "name": "Error",
    "stack": "..."
  }
}
```

Example errors:

- Validation error: `question is required.`
- Validation error: `sortBy must be one of createdAt, question, or confidence.`
- Not found: `History record not found.`
- Not found: `No relevant chunks found for the provided question.`

---


## 15. Conclusion

This project delivers a clean and practical backend implementation of Retrieval-Augmented Generation (RAG). It supports document ingestion, semantic retrieval, AI answer generation, and persistent conversation history through a structured and modular Node.js architecture suitable for assignment submission and future production enhancement.

---

## 18. Getting Started for a New User

This section is for someone using the project for the first time.

### Step 1: Extract ZIP or clone repository

If downloaded as ZIP, extract it.

If using Git:

```bash
git clone <your-repository-url>
cd jaadex-assignment
```

### Step 2: Open the project in editor

Open the project folder in Visual Studio Code (or any code editor).

### Step 3: Open terminal in project root

Go to the root folder where `package.json` is present.

### Step 4: Install Node.js dependencies

```bash
npm install
```

What this does:

- Reads `package.json`
- Downloads all required Node.js packages
- Creates/updates `node_modules`

### Step 5: Install ChromaDB using Python

```bash
pip install chromadb
```

Why ChromaDB is required:

- The project stores and searches embeddings in ChromaDB.
- Without ChromaDB, semantic retrieval cannot run.

### Step 6: Start ChromaDB server

```bash
chroma run
```

Default ChromaDB URL:

```text
http://localhost:8000
```

Important:

- Keep ChromaDB running before starting backend.

### Step 7: Create `.env` file

Copy from `.env.example`:

```bash
copy .env.example .env
```

Update all required values (`MONGODB_URI`, `OPENAI_API_KEY`, `OPENAI_CHAT_MODEL`, `OPENAI_EMBEDDING_MODEL`, `CHROMA_URL`, `CHROMA_COLLECTION`, etc.).

### Step 8: Start backend server

```bash
npm start
```

Expected console logs (example):

```text
MongoDB connected
Chroma collection ready
Server started on port 5000
```

### Step 9: Open Postman and import collection

Import:

```text
postman/AI_QA_RAG.postman_collection.json
```

Verify collection/environment `baseUrl`:

```text
http://localhost:5000/api/v1
```

### Step 10: Follow API testing order

1. `POST /ingest`
Reads documents from `documents` folder, creates chunks, generates embeddings, and stores vectors in ChromaDB.

2. `POST /ask`
Example body:

```json
{
  "question": "What is Andhra Pradesh?"
}
```

This retrieves relevant chunks, generates AI answer, and saves history.

3. `GET /history`
Returns all previous conversations.

4. `GET /history/:id`
Returns one specific conversation.

5. `DELETE /history/:id`
Deletes one conversation.

### Step 11: Verify databases

MongoDB:

- Confirm a `QueryHistory` document is created after `POST /ask`.

ChromaDB:

- Confirm chunks and embeddings are stored after `POST /ingest`.

### Step 12: Project is ready

You can now:

- Add more PDF/TXT files to `documents` folder
- Call `POST /api/v1/ingest` again
- Ask new questions against newly indexed data

---

## 19. Quick Start

1. Extract ZIP / Clone Repository
2. Open Project
3. `npm install`
4. `pip install chromadb`
5. `chroma run`
6. Create `.env` from `.env.example`
7. `npm start`
8. Open Postman
9. `POST /ingest`
10. `POST /ask`
11. `GET /history`
