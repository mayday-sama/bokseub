/// <reference types="jest" />

// Drizzle migrations are .sql files inlined as strings by babel-plugin-inline-import.
declare module '*.sql' {
  const content: string;
  export default content;
}

// Global stylesheet processed by NativeWind (imported for its side effects only).
declare module '*.css';
