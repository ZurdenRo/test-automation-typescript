import type { Cleanup } from '@core/cleanup';
import type { HttpClient } from '@core/http-client';
import { roomSchema, roomsResponseSchema, type NewRoom, type Room } from '../schemas/room.schema';

export class RoomsClient {
  constructor(
    private readonly http: HttpClient,
    private readonly cleanup: Cleanup,
  ) {}

  /** Lists the hotel's rooms. */
  async list(): Promise<Room[]> {
    return (await this.http.get('/room', roomsResponseSchema)).rooms;
  }

  /** Adds a room (admin only). It is removed when the scenario ends. */
  async create(room: NewRoom): Promise<Room> {
    const added = await this.http.post('/room', room, roomSchema);
    this.cleanup.defer(`remove room ${added.roomid}`, () => this.ensureRemoved(added.roomid));
    return added;
  }

  /** Removes a room (admin only). */
  async remove(roomId: number): Promise<void> {
    await this.http.delete(`/room/${roomId}`);
  }

  /** Like `remove`, but a room that is already gone counts as removed. */
  private async ensureRemoved(roomId: number): Promise<void> {
    const path = `/room/${roomId}`;
    const response = await this.http.send('DELETE', path);
    if (!response.ok() && response.status() !== 404) {
      throw new Error(`DELETE ${path} responded ${response.status()} ${response.statusText()}`);
    }
  }
}
