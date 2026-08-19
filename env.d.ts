declare module "cloudflare:workers" {
  export const env: {
    DB?: any;
    BUCKET?: any;
    ASSETS?: any;
    IMAGES?: any;
    GEMINI_API_KEY?: string;
    GEMINI_KEY?: string;
    GEMINI_MODEL?: string;
    GOOGLE_API_KEY?: string;
    GOOGLE_GENAI_API_KEY?: string;
    GOOGLE_MODEL?: string;
    OPENAI_API_KEY?: string;
    OPENAI_KEY?: string;
    OPENAI_MODEL?: string;
    JUDICIAL_API_USER?: string;
    JUDICIAL_API_PASSWORD?: string;
    [key: string]: unknown;
  };
}

interface Fetcher {
  fetch(request: Request | string, init?: RequestInit): Promise<Response>;
}

interface D1Database {
  prepare(query: string): any;
  dump(): Promise<ArrayBuffer>;
  batch<T = unknown>(statements: any[]): Promise<any[]>;
  exec(query: string): Promise<any>;
}

interface R2Bucket {
  get(key: string, options?: any): Promise<any>;
  put(key: string, value: any, options?: any): Promise<any>;
  delete(keys: string | string[]): Promise<void>;
  list(options?: any): Promise<any>;
  head(key: string): Promise<any>;
}
