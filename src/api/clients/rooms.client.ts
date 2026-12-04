import type { APIRequestContext } from '@playwright/test';
import { config } from '@config';
import { roomsResponseSchema, type Room } from '../schemas/room.schema';

export class RoomsClient {
  constructor(private readonly request: APIRequestContext) {}

  /** Lists the hotel's rooms. Fails if the call is not successful or breaks the contract. */
  async list(): Promise<Room[]> {
    const response = await this.request.get(`${config.apiBaseUrl}/room`);
    if (!response.ok()) {
      throw new Error(`GET /room responded ${response.status()} ${response.statusText()}`);
    }
    return roomsResponseSchema.parse(await response.json()).rooms;
  }
}
