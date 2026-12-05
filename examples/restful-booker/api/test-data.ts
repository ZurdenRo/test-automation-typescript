import { randomUUID } from 'node:crypto';
import type { NewRoom, Room } from './schemas/room.schema';

/** Rooms created by the automated tests are named with this prefix. */
export const TEST_ROOM_PREFIX = 'qa-';

export function aRoom(): NewRoom {
  return {
    roomName: `${TEST_ROOM_PREFIX}${randomUUID().slice(0, 8)}`,
    type: 'Single',
    accessible: false,
    image: '/images/room1.jpg',
    description: 'Room added by the automated tests',
    features: ['WiFi'],
    roomPrice: 100,
  };
}

/** The demo site is shared: tests (and other people) add and remove rooms at any time. */
export const isLasting = (room: Room): boolean => !room.roomName.startsWith(TEST_ROOM_PREFIX);
