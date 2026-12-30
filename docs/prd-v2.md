# ShopEase V2: PRD summary

This is the part the code depends on.

## Problem
Returning customers cannot see what they bought or save their details, so they retype
everything (9 of 25 testers asked for an account). The admin cannot change a price or see
orders without a developer, and because stock never goes down, the last leather watch was
sold twice in one test week.

## MVP
In: accounts with saved details, order history, guest checkout as in V1, an admin area for
products, prices and orders, a stock page for staff, stock that goes down with every order.
Out: real payments (they stay simulated), a mobile app, a marketplace, an AI assistant,
reviews, coupons, wishlist, tracking with a delivery company.

## Functional requirements
| ID | Requirement | Priority |
|---|---|---|
| FR-01 | A customer signs up and signs in with email or Google | Must |
| FR-02 | A customer saves a name and address, and checkout fills them in | Must |
| FR-03 | A customer sees their past orders, newest first | Must |
| FR-04 | A guest can still check out without an account | Must |
| FR-05 | An admin adds, edits and hides products and changes prices | Must |
| FR-06 | An admin sees every order with its date, total and status | Must |
| FR-07 | Staff set an item's stock to a number from a phone | Must |
| FR-08 | Placing an order lowers the stock; a sold-out item cannot be ordered | Must |
| FR-09 | A customer reorders a past order in one step | Should |
| FR-10 | An admin changes an order's status, and the customer sees it | Should |

## Non-functional requirements
| ID | Requirement | Test |
|---|---|---|
| NFR-01 | Only admins change products and prices; staff change stock only | A price change as staff is refused |
| NFR-02 | Stock never below zero; an order and its stock change succeed or fail together | Two orders for the last item: only one succeeds |
| NFR-03 | A customer sees only their own orders and details | Another customer's order is refused |
| NFR-04 | The catalog loads in under 2 seconds on fast 4G | Lighthouse Performance 90 or more |
| NFR-05 | V1's accessibility level, including checkout by keyboard | Lighthouse Accessibility 90 or more |
| NFR-06 | Every V1 feature still works after the move to a database | All V1 tests pass |
