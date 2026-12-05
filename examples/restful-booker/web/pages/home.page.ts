import type { Locator, Page } from '@playwright/test';
import type { Room } from '@example/api/schemas/room.schema';

export class HomePage {
  readonly roomCards: Locator;

  constructor(private readonly page: Page) {
    this.roomCards = page.locator('#rooms .room-card');
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  /** The card showing the given room's type and nightly price. */
  roomCardFor(room: Pick<Room, 'type' | 'roomPrice'>): Locator {
    return this.roomCards
      .filter({ has: this.page.getByRole('heading', { name: room.type, exact: true }) })
      .filter({ hasText: new RegExp(`£${room.roomPrice}(?!\\d)`) });
  }
}
