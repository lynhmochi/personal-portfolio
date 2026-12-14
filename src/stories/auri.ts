import { type AuriScreen, screens } from "../content.ts";
import { screenLink } from "../page.ts";
import { architecture, figure, snippet, type Story } from "./editorial.ts";

function mockScreen(screen: AuriScreen, title: string, caption: string, hero = false) {
  return figure(
    screenLink(screen, hero),
    `<strong>${title}</strong> ${caption}<span class="capture-note">Local mock · Select image to enlarge</span>`,
    screen.width < screen.height ? "mock-screen mobile-capture" : "mock-screen",
  );
}

export const auri: Story = {
  id: "auri",
  projectPeriod: ["2026-11", "2026-12"],
  headline: ["Who gets the", "last spot?"],
  description:
    "Auri is a small Pilates studio with about 100 clients across two branches. I built one app for members to reserve classes, staff to manage bookings and instructors to take attendance.",
  visual: mockScreen(
    screens[2],
    "Reception’s view.",
    "The 9 a.m. class has three of four places booked, but none of those three members has checked in yet. These are sample bookings.",
    true,
  ),
  lead: `<p class="opening">I was a client at Auri before Auri became my client.</p>
    <p>One day at the studio, I watched the front desk untangle a booking conflict caused by a miscommunication. At the time, the team tracked reservations in Excel.</p>
    <p>I offered to help. Auri commissioned me to build the booking app.</p>
    <p>Here’s how a booking works. A member pays for a package of classes at the studio. Each prepaid visit is a <strong>credit</strong>. To book a class, the member needs both an open spot and a credit that covers that class. If the class is full, the member can join a waitlist without spending a credit.</p>
    <p>I still used a spreadsheet. Switching from Excel to Google Sheets alone would have left the same question unanswered: <strong>when is a place actually confirmed?</strong> The app now checks the spot and the credit together before it says yes.</p>`,
  sections: [
    {
      id: "scope",
      title: "One studio, two branches, one set of books",
      body: `
      <p>Because the studio already handles payment in person, the app starts with the credits a member has purchased. A second checkout flow wouldn’t solve the problem of two branches working from the same balance.</p>
      <p>Each branch needs its own schedule. A member’s balance, however, follows the member. If someone spends their last eligible credit at one branch, the other desk needs to see that change. I attached the location to the class and kept bookings and package balances in one private Google Sheets workbook. Google Apps Script runs the rules for both branches, so the studio doesn’t have to operate a separate database service.</p>
      ${mockScreen(
        screens[1],
        "Two branches, one search.",
        'On the Vietnamese booking screen, <span lang="vi">Cả hai</span> means both locations. The two 10 a.m. classes below it are at different branches. The private class has a spot open, but this member would need a different package to book it.',
      )}
      <p>A client count tells me very little about the busiest minute of the week. It takes only two people looking at the same opening to create a race. That’s where I put the engineering effort: making sure that an out-of-date schedule can’t sell the same place twice.</p>`,
    },
    {
      id: "views",
      title: "From a phone to the class roster",
      body: `
      <p>I built separate views in English and Vietnamese over a shared set of booking rules. Members see what they can book, reception manages the waitlist across locations, and instructors see who is due to walk through the door.</p>
      <p>For each booking I had to update two records: who’s coming to class and how many credits that member has left. What happens if only one update succeeds? A transactional database can apply both changes together or neither. With Sheets, I had to build that coordination into the app.</p>
      ${architecture(
        [
          [
            "Member · reception · instructor",
            "Each person sees the schedule as it was when their page last refreshed.",
          ],
          [
            "Apps Script server",
            "Check who is asking and what they’re allowed to do. Handle one booking at a time so two requests can’t spend the same credit.",
          ],
          [
            "Booking and credit rules",
            "Count confirmed bookings and spots temporarily held for people on the waitlist. Find a prepaid package that covers the class.",
          ],
          [
            "Private workbook",
            "Record the changes before applying them. Mark them complete so the app can tell which updates still need work.",
          ],
          [
            "Follow-up work",
            "Process the waitlist and send email separately. A scheduled job can retry unfinished work.",
          ],
        ],
        "A phone can show an opening, but only the server can confirm it. When a member cancels in time, the app owes that member a credit and the waitlist a turn.",
        ["Refundable cancellation", "Restore credit", "Check waitlist"],
      )}
      <p>A page checks for changes and can defer refreshing while someone is interacting with it. That’s kinder to a person halfway through a form, but it means the display can be out of date. A faster refresh wouldn’t remove the gap between looking at a place and asking for it.</p>`,
    },
    {
      id: "race",
      title: "Two people saw one opening",
      body: `
      <p>Two simulations started with the same setup: two eligible members, one credit each and a single opening visible on both screens. The second simulation reversed the order of their requests. The requests ran one after the other against the same outdated view, not simultaneously on Google’s servers.</p>
      <p>The first member whose request reached the booking logic got the spot. The other saw that the class was full, kept their credit and could choose whether to join the waitlist. If the first member tapped again, the app returned the existing reservation. A retry should answer “did it work?” without charging twice.</p>
      ${mockScreen(
        {
          src: "/stories/auri-last-place.webp",
          en: "Join the waitlist",
          vi: "Vào danh sách chờ",
          width: 1640,
          height: 1440,
          alt: "Booking dialog for the 16:00 private class showing 0 of 1 place left and an option to join the waitlist",
        },
        "The last spot disappears.",
        "In the local app, another member took the 16:00 spot while this dialog was open. When the original member tried to confirm, the app refreshed the count and offered ‘Join waitlist’ instead. Joining costs no credit.",
      )}
      ${snippet(
        "Booking decision · illustrative pseudocode",
        `with exclusive access:
    if already booked: return existing reservation
    respect earlier claims on the seat
    check capacity and eligibility again
    record booking, purchase, debit and mail intent
deliver notifications separately`,
        3,
        "A simplified decision path for an ordinary prepaid booking, not client source. Earlier queue work can persist even when this request is declined.",
      )}
      <p>I chose one script-wide lock. It’s easy to reason about: while one booking checks the seat and spends the credit, another booking has to wait. The cost is that even unrelated bookings at different branches can block each other, and a busy request can fail. Locking each class separately would allow more bookings through, but two different classes could still compete for the same member’s last credit.</p>`,
    },
    {
      id: "credit",
      title: "A refund needs a destination",
      body: `
      <p>Imagine a member with two credits. One expires tomorrow. The other is already set aside for a recurring weekly class. The screen could say “two credits” even though neither is available for a new class next week. For an ordinary booking, the app uses the earliest-expiring eligible purchase that covers the class through its end and records which purchase it used.</p>
      ${mockScreen(
        screens[0],
        "What the member can see.",
        "This sample member has four of six group-class credits left. The dashboard shows the next reservation and a Cancel booking action. The balance belongs to the package, not the branch.",
      )}
      <p>On a refundable cancellation I can restore the credit to that purchase without moving its expiry date. A single counter would make the arithmetic easier and the result less faithful: a returned credit could silently acquire a different lifetime.</p>
      ${figure(
        `<table class="ledger"><caption>Late release · local scenario</caption><thead><tr><th scope="col">Event</th><th scope="col">Seat</th><th scope="col">A</th><th scope="col">B</th></tr></thead>
        <tbody>${[
          ["Both see a place", "Open", 1, 1],
          ["A books", "A booked", 0, 1],
          ["B joins the queue", "A booked", 0, 1],
          ["Desk refunds A; B gets an offer", "Held for B", 1, 1],
          ["B accepts", "B booked", 1, 0],
          ["B retries", "B booked", 1, 0],
        ]
          .map(
            ([event, status, a, b]) =>
              `<tr><th scope="row">${event}</th><td>${status}</td><td>${a}</td><td>${b}</td></tr>`,
          )
          .join("")}</tbody></table>`,
        "A separate one-credit example. A and B are simulated members; their columns show remaining credits. When reception refunds A, the app sets the spot aside for B. That temporary reservation is called a hold.",
      )}
      <p>Putting the seat and the balance side by side exposed the missing state in a simple “available or booked” model. A hold consumes capacity without consuming a credit or adding someone to the class list.</p>`,
    },
    {
      id: "deadline",
      title: "A deadline changes consent",
      body: `
      <p>Joining a waitlist checks eligibility, but it doesn’t reserve a credit. A member can use that credit elsewhere. When a place opens I have to check the queue again, in order, for a valid package, a usable credit and no conflicting booking.</p>
      <p>If the member can still cancel online, the system can promote the next eligible person automatically and charge the credit. Once that window has closed, automatic promotion could leave someone paying for a class they can no longer cancel. I switch to a timed offer. Opening the email doesn’t accept it. Acceptance rechecks who owns the hold, whether the place is still valid and whether the member can still pay.</p>
      <p>Back to the 16:00 private class. The member who missed the last place joined the waitlist. At 13:30 in the local mock, reception released the original booking with a refund. The noon cancellation deadline had passed, so the app gave the waiting member 30 minutes to decide. Here’s how the same spot looked to two people at that moment.</p>
      ${mockScreen(
        {
          src: "/stories/auri-member-hold.webp",
          en: "A spot on hold",
          vi: "Suất tập được giữ",
          width: 2048,
          height: 1728,
          alt: "Member’s My bookings page showing Place on hold, no credit deducted yet, and buttons to accept or decline before 14:00",
        },
        "The member has a choice.",
        "The confirmed list is empty. Under ‘On the waitlist’, the member can choose ‘Accept and use 1 credit’ or ‘Decline offer’. The app shows the deadline before asking for a decision.",
      )}
      ${mockScreen(
        {
          src: "/stories/auri-instructor-hold.webp",
          en: "Instructor’s roster",
          vi: "Danh sách lớp học",
          width: 2240,
          height: 1640,
          alt: "Instructor’s 16:00 roster showing no confirmed bookings, one held place and an offer expiring at 14:00",
        },
        "The instructor sees the same hold.",
        "‘No bookings yet’ and ‘Full’ are both correct. There’s no confirmed attendee, but the only place is reserved until the offer expires at 14:00 or the member responds.",
      )}
      <p>At the exact cancellation deadline, the automatic booking rule still applies. One millisecond later, the app must offer the spot instead. A test checks both sides of that boundary. Overnight rules can also shift the deadline, so the server makes the decision rather than relying on a phone’s countdown.</p>`,
    },
    {
      id: "recovery",
      title: "The next booking shouldn’t own your refund",
      body: `
      <p>One consequential change was separating a cancellation from the next booking. If I release a spot, restore the first person’s credit and book the next person in one operation, a problem with the next person’s account can put the first person’s refund at risk.</p>
      <p>Instead, the app saves the refund together with a task to check the waitlist. It runs that task separately. A damaged account can still delay the line and require repair, but it no longer gets to undo the original refund. A new arrival can’t simply jump the line.</p>
      <p>The app keeps a journal, a written record of each intended update. If a process stops halfway through, the next request that takes the lock can finish the outstanding updates. That protection depends on everyone writing through the app. It can’t guarantee recovery if someone edits the workbook directly, storage runs out or the app loses access.</p>
      <p>Email has a different failure boundary. A message can leave the sender just before execution stops, so a retry may send it twice. I keep delivery separate from the reservation. The authoritative answer to “am I booked?” lives in the booking record, not the inbox.</p>
      ${mockScreen(
        {
          src: "/stories/auri-maintenance.webp",
          en: "Maintenance alert",
          vi: "Cảnh báo bảo trì",
          width: 459,
          height: 108,
          alt: "Maintenance warning about overdue background work for waitlist offers and email retries",
        },
        "What reception sees if background work stops.",
        "This detail from the opening dashboard warns that no maintenance run has succeeded in 45 minutes. It tells staff to check the automation before relying on waitlist offers or email retries. This is a simulated warning, not a production incident.",
      )}
      <p>During the technical review, an AI coding agent ran 20 existing backend tests offline. All passed, including checks for interrupted writes, purchase expiry, the cutoff, offer ownership, roster visibility and mail failure. The agent also ran the two stale-view simulations separately from that suite. Neither exercise measures production throughput or real email delivery.</p>`,
    },
  ],
  skills: [
    [
      "Initiative",
      "I spotted a problem as a customer, offered to help and built a working booking system for both branches.",
    ],
    [
      "Scope and architecture",
      "I built one booking system around the studio’s in-person payments, with shared rules for spending and restoring credits across both locations.",
    ],
    [
      "Product modeling",
      "I translated a cancellation policy into two distinct kinds of commitments: a reservation and an offer.",
    ],
    [
      "Concurrency and recovery",
      "I treated capacity and credits as shared resources and separated a valid refund from fallible follow-up work.",
    ],
    [
      "Interface design",
      "I gave members, reception and instructors different answers to different questions about the same seat.",
    ],
  ],
  next: `<p>I wouldn’t use a particular client count as the trigger for a database migration. I’d measure how long bookings wait for the lock during peak periods, how often a request comes back busy and how long the oldest promotion has been pending. If the queue stalls while bookings go through quickly, I’d fix the follow-up work first. If unrelated bookings routinely block one another across branches, I’d move reservations and credits together into a transactional database and reuse these scenarios as migration tests.</p>`,
  close:
    "An empty place is a physical fact. An available place is a promise. The booking system has to know the difference.",
  evidence: `<p>This was commissioned, AI-assisted work. Every screenshot shows the actual app running locally with sample data. The full-class dialog, member offer and instructor roster follow the same 16:00 private class. The dashboard, branch filter and package balance are separate examples.</p>
    <p>The opening describes my experience as a client. The later simulations are not reconstructions of that incident. The studio’s client count is not a measure of app usage. The code illustration is pseudocode; the client repository, operational records and live app are private.</p>`,
};
