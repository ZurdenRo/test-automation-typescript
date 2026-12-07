# Test Automation

Automated acceptance tests that exercise a system under test (the Restful Booker Platform hotel website) through its web UI and its HTTP API, written as Gherkin scenarios in business language that describe the behaviour of the app.

## Language

### System under test

**Guest**:
A visitor of the hotel website who browses rooms, books them or sends messages, without logging in.
_Avoid_: User, customer, visitor

**Admin**:
A logged-in hotel staff member who manages rooms, bookings and messages.
_Avoid_: Administrator, user, staff

**Room**:
A bookable hotel room offered to guests, with a name, type, price and features.
_Avoid_: Accommodation, unit

### Scenarios

**Web Scenario**:
A scenario that exercises the system under test only through its web UI.
_Avoid_: UI test, e2e test

**API Scenario**:
A scenario that exercises the system under test only through its HTTP API, with no browser.
_Avoid_: Backend test, service test

**Hybrid Scenario**:
A scenario that exercises the system under test through both its web UI and its HTTP API.
_Avoid_: Mixed test, integration test, e2e test

### Automation layer

**Page Object**:
A model of one page (or reusable page section) of the web UI, exposing what a user can see and do there.
_Avoid_: Page model, screen

**API Client**:
A model of one resource of the HTTP API, exposing the requests that can be made against it.
_Avoid_: Service, API helper, endpoint wrapper

### Execution

**Environment**:
A deployed instance of the system under test that scenarios run against (e.g. dev, qa).
_Avoid_: Stage, server, instance

**Cleanup**:
Undoing, once a scenario ends, the data that scenario created in the Environment, so the next scenario starts from the same state.
_Avoid_: Teardown, rollback, reset
