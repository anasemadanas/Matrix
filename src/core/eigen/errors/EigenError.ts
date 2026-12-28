export class EigenError extends Error {
  constructor(message: string) { super(message); this.name = 'EigenError'; }
}
