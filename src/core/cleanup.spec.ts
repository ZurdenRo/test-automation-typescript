import { expect, test } from '@playwright/test';
import { Cleanup } from './cleanup';

test('runs the undos newest first, and only when asked', async () => {
  const cleanup = new Cleanup();
  const ran: string[] = [];
  cleanup.defer('first', async () => ran.push('first'));
  cleanup.defer('second', async () => ran.push('second'));
  expect(ran).toEqual([]);

  expect(await cleanup.run()).toEqual([]);
  expect(ran).toEqual(['second', 'first']);
});

test('keeps going after a failed undo and reports it', async () => {
  const cleanup = new Cleanup();
  const ran: string[] = [];
  const error = new Error('boom');
  cleanup.defer('first', async () => ran.push('first'));
  cleanup.defer('second', async () => {
    throw error;
  });

  expect(await cleanup.run()).toEqual([{ label: 'second', error }]);
  expect(ran).toEqual(['first']);
});

test('runs each undo once', async () => {
  const cleanup = new Cleanup();
  let runs = 0;
  cleanup.defer('only', async () => runs++);

  await cleanup.run();
  await cleanup.run();
  expect(runs).toBe(1);
});
