import type { HttpClient } from '@core/http-client';
import { roomSchema, roomsResponseSchema, type NewRoom, type Room } from '../schemas/room.schema';

export class RoomsClient {
  constructor(private readonly http: HttpClient) {}

  /** Lists the hotel's rooms. */
  async list(): Promise<Room[]> {
    return (await this.http.get('/room', roomsResponseSchema)).rooms;
  }

  /** Adds a room (admin only). */
  async create(room: NewRoom): Promise<Room> {
    return this.http.post('/room', room, roomSchema);
  }

  /** Removes a room (admin only). */
  async remove(roomId: number): Promise<void> {
    await this.http.delete(`/room/${roomId}`);
  }
}
