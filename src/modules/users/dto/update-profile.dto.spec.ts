import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe.js';
import { updateProfileSchema } from './update-profile.dto.js';

describe('updateProfileSchema', () => {
  const pipe = new ZodValidationPipe(updateProfileSchema);

  it('accepts valid names and trims them', () => {
    const result = pipe.transform(
      { firstName: '  Casey ', lastName: ' Example  ' },
      { type: 'body' },
    );

    expect(result).toEqual({ firstName: 'Casey', lastName: 'Example' });
  });

  it('accepts the minimum length of 1 character', () => {
    const result = pipe.transform(
      { firstName: 'C', lastName: 'E' },
      { type: 'body' },
    );

    expect(result).toEqual({ firstName: 'C', lastName: 'E' });
  });

  it('accepts the maximum length of 50 characters', () => {
    const result = pipe.transform(
      { firstName: 'a'.repeat(50), lastName: 'b'.repeat(50) },
      { type: 'body' },
    );

    expect(result.firstName).toHaveLength(50);
    expect(result.lastName).toHaveLength(50);
  });

  it('rejects a missing field', () => {
    expect(() =>
      pipe.transform({ firstName: 'Casey' }, { type: 'body' }),
    ).toThrow('Validation failed');
  });

  it('rejects whitespace-only values', () => {
    expect(() =>
      pipe.transform(
        { firstName: '   ', lastName: 'Example' },
        { type: 'body' },
      ),
    ).toThrow('Validation failed');
  });

  it('rejects values longer than 50 characters', () => {
    expect(() =>
      pipe.transform(
        { firstName: 'a'.repeat(51), lastName: 'Example' },
        { type: 'body' },
      ),
    ).toThrow('Validation failed');
  });

  it('rejects read-only or unknown fields', () => {
    expect(() =>
      pipe.transform(
        {
          firstName: 'Casey',
          lastName: 'Example',
          email: 'attacker@example.com',
        },
        { type: 'body' },
      ),
    ).toThrow('Validation failed');
  });

  it('rejects an empty body', () => {
    expect(() => pipe.transform({}, { type: 'body' })).toThrow(
      'Validation failed',
    );
  });
});
