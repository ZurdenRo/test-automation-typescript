import { z } from 'zod';

export const roomSchema = z.object({
  roomid: z.number().int().positive(),
  roomName: z.string().min(1),
  type: z.string().min(1),
  accessible: z.boolean(),
  image: z.string(),
  description: z.string(),
  features: z.array(z.string()),
  roomPrice: z.number().nonnegative(),
});

export const roomsResponseSchema = z.object({
  rooms: z.array(roomSchema),
});

export type Room = z.infer<typeof roomSchema>;

/** What is needed to add a room; the API assigns the id. */
export type NewRoom = Omit<Room, 'roomid'>;
