Feature: Room management
  The hotel admin keeps the list of rooms up to date.

  @api
  Scenario: An admin adds a room
    When the admin adds a room
    Then the hotel offers that room

  @api
  Scenario: An admin removes a room
    Given the admin has added a room
    When the admin removes that room
    Then the hotel no longer offers that room

  @api
  Scenario: Adding a room requires admin access
    When someone without admin access tries to add a room
    Then the hotel rejects it as forbidden
