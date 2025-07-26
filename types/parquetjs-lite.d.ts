declare module 'parquetjs-lite' {
  export class ParquetReader {
    static openBuffer(buf: Buffer): Promise<ParquetReader>;
    getCursor(): { next(): Promise<any | null> };
    close(): Promise<void>;
  }
}