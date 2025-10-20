import weaviate from 'weaviate-client';
import dotenv from 'dotenv';

dotenv.config();
const host = (process.env.WEAVIATE_HOST || 'http://localhost:8080').replace('http://','');

export const wclient = weaviate({ scheme: 'http', host });

// NOTE: this file contains helpers you can use to seed knowledge and query for RAG
// See README for manual steps.
