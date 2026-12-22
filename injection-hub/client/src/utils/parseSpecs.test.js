import { test, expect } from 'vitest';
import * as parser from './parseSpecs';

const parse = parser.parseSpecs ?? parser.default;

test('reads brand, model and tonnage', () => {
  const result = parse('Brand: Donshin\nModel: ABC-170\nTonnage: 170 Ton');

  expect(result.brand).toBe('Donshin');
  expect(result.model).toBe('ABC-170');
  expect(result.tonnage).toBe(170);
});

test('converts clamping force in kN to tons', () => {
  const result = parse('Make: Donshin\nClamping Force: 1,666 kN');

  expect(result.brand).toBe('Donshin');
  expect(result.tonnage).toBe(170);
});

test('leaves tonnage empty when not given', () => {
  const result = parse('Brand: Donshin');

  expect(result.tonnage).toBe('');
});