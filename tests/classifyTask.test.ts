import { classify } from '../src/classifyTask';

describe('classify()', () => {
  it('flags fenced code', () => {
    expect(classify('```js\nconsole.log(1)\n```')).toBe('code');
  });
  it('detects Java class', () => {
    expect(classify('public class Foo {}')).toBe('code');
  });
  it('simple question → chat', () => {
    expect(classify('How are you today?')).toBe('chat');
  });
  it('brain-storm prompt → chat', () => {
    expect(classify('Give me creative birthday ideas')).toBe('chat');
  });
  it('import statement → code', () => {
    expect(classify('import numpy as np')).toBe('code');
  });
  it('import statement → code', () => {
    expect(classify('Does a can function as a container?')).toBe('chat');
  });
});