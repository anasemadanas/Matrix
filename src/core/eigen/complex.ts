import type { Complex } from './types';

export const complex = (real: number, imaginary = 0): Complex => ({ real, imaginary });
export const cAdd = (a: Complex, b: Complex): Complex => complex(a.real + b.real, a.imaginary + b.imaginary);
export const cSub = (a: Complex, b: Complex): Complex => complex(a.real - b.real, a.imaginary - b.imaginary);
export const cMul = (a: Complex, b: Complex): Complex => complex(a.real * b.real - a.imaginary * b.imaginary, a.real * b.imaginary + a.imaginary * b.real);
export const cDiv = (a: Complex, b: Complex): Complex => {
  const scale = b.real * b.real + b.imaginary * b.imaginary;
  return complex((a.real * b.real + a.imaginary * b.imaginary) / scale, (a.imaginary * b.real - a.real * b.imaginary) / scale);
};
export const cScale = (a: Complex, scalar: number): Complex => complex(a.real * scalar, a.imaginary * scalar);
export const cAbs = (a: Complex): number => Math.hypot(a.real, a.imaginary);
export const cSqrt = (a: Complex): Complex => {
  const magnitude = cAbs(a);
  const real = Math.sqrt(Math.max(0, (magnitude + a.real) / 2));
  const imaginary = (a.imaginary < 0 ? -1 : 1) * Math.sqrt(Math.max(0, (magnitude - a.real) / 2));
  return complex(real, imaginary);
};
export const cCbrt = (a: Complex): Complex => {
  const radius = Math.cbrt(cAbs(a));
  const angle = Math.atan2(a.imaginary, a.real) / 3;
  return complex(radius * Math.cos(angle), radius * Math.sin(angle));
};
export const cPow = (a: Complex, exponent: number): Complex => {
  const radius = cAbs(a) ** exponent;
  const angle = Math.atan2(a.imaginary, a.real) * exponent;
  return complex(radius * Math.cos(angle), radius * Math.sin(angle));
};
