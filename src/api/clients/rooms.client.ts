import type { HttpClient } from '../http-client';
import { roomsResponseSchema, type Room } from '../schemas/room.schema';

export class RoomsClient {
  constructor(private readonly http: HttpClient) {}

  /** Lists the hotel's rooms. */
  async list(): Promise<Room[]> {
    return (await this.http.get('/room', roomsResponseSchema)).rooms;
  }
}
