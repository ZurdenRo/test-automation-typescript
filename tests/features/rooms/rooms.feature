Feature: Hotel rooms
  Guests browse the rooms the hotel offers.

  @api
  Scenario: The hotel offers rooms
    When the hotel's rooms are requested
    Then the hotel offers at least one room
    And every room has a price and its features

  @web
  Scenario: A guest sees the rooms on offer
    Given a guest is on the hotel home page
    Then the guest sees the rooms on offer

  @hybrid
  Scenario: A guest sees the rooms the hotel offers
    Given the hotel offers rooms
    And a guest is on the hotel home page
    Then the guest sees every room with its type and price
