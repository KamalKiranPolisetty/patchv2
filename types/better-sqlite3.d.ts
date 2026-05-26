declare module 'better-sqlite3' {
  interface RunResult {
    changes: number;
    lastInsertRowid: number | bigint;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface Statement<T = unknown[]> {
    run(...params: unknown[]): RunResult;
    get(...params: unknown[]): unknown;
    all(...params: unknown[]): unknown[];
  }

  interface Database {
    pragma(source: string, options?: { simple?: boolean }): unknown;
    exec(source: string): this;
    prepare<T = unknown[]>(source: string): Statement<T>;
    close(): void;
  }

  interface DatabaseConstructor {
    new(filename: string, options?: { readonly?: boolean; fileMustExist?: boolean }): Database;
    (filename: string, options?: { readonly?: boolean; fileMustExist?: boolean }): Database;
  }

  const Database: DatabaseConstructor;
  export = Database;
}
