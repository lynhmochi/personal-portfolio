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
  headline: ["Who gets the", "last spot?"],
  description:
    "I was a client at Auri before Auri became my client. I saw a booking conflict at reception and offered to help. The studio hired me to build one booking system for both branches.",
  visual: mockScreen(
    {
      src: "/stories/auri-instructor-hold.webp",
      en: "Instructor’s roster",
      vi: "Danh sách lớp học",
      width: 2240,
      height: 1640,
      alt: "Instructor’s 16:00 roster showing no confirmed bookings, one held place and an offer expiring at 14:00",
    },
    "Full, with nobody booked.",
    "It’s too late to cancel, so the app holds the spot for the only person on the waitlist and asks before spending their credit.",
    true,
  ),
  lead: `<p>Auri tracked reservations in Excel. A miscommunication left the front desk sorting out who had a spot.</p>
    <p class="opening">I still used a spreadsheet.</p>
    <p>Changing tools wouldn’t answer the question: <strong>when is a place actually confirmed?</strong></p>
    <p>In the local simulation above, the instructor’s roster for a 16:00 private class says “No bookings yet” and “Full”. Both are right. A <strong>hold</strong> gives one member until 14:00 to decide. Nobody else can book, but the member hasn’t spent a <strong>credit</strong> (one prepaid visit).</p>
    <p>For an ordinary booking, two things have to happen together: add the member to the roster and deduct a credit.</p>`,
  sections: [
    {
      id: "scope",
      title: "Two calendars, one balance",
      body: `
      <p>Auri is a Pilates studio with about 100 clients across two branches. Members buy packages in person, so I didn’t build a second checkout. Each branch has its own calendar, but both draw on the same prepaid packages.</p>
      ${mockScreen(
        screens[0],
        "A sample package.",
        "This member has four of six group visits left across both branches.",
      )}
      ${mockScreen(
        screens[1],
        "Two branches, one search.",
        'In this example, <span lang="vi">Cả hai</span> means both locations. The 10 a.m. private class has room, but this member’s package doesn’t cover it.',
      )}`,
    },
    {
      id: "views",
      title: "Why I chose Apps Script and Sheets",
      body: `
      <p>I wanted the studio to run both calendars from its own Google account. Google Apps Script serves the web app, runs the booking rules and schedules follow-up work without a separate hosting bill. I’d watch the account’s limits on simultaneous requests and daily email.</p>
      <p>I built English and Vietnamese screens for each role in HTML, CSS and plain JavaScript. Members can book from a phone without loading the staff dashboard. Reception manages the waitlist and instructors take attendance.</p>
      ${mockScreen(
        screens[2],
        "Reception’s dashboard.",
        "Three of four spots are booked for 9 a.m. Nobody has checked in.",
      )}
      <p>Both desks use the app, which keeps bookings and balances in one private Google Sheets workbook. MailApp sends confirmations from a queue. I didn’t have to run a separate database, but I did have to handle competing bookings and recover interrupted updates in the app.</p>
      <p>The app can delay a refresh while someone fills in a form. Even an instant refresh can’t close the gap between seeing a spot and tapping “Book”.</p>
      ${architecture(
        [
          ["Request", "Check who’s asking and what they’re allowed to book."],
          ["Spot", "Check the roster, active holds and waitlist."],
          ["Credit", "Find a prepaid visit that covers the class."],
        ],
        "A phone can show an opening, but only the server can confirm it.",
        ["Confirm booking", "Add to roster", "Deduct one credit"],
      )}`,
    },
    {
      id: "race",
      title: "Two people saw one opening",
      body: `
      <p>A client count tells me very little about the busiest minute of the week.</p>
      <p>In two local simulations, A and B each had one eligible credit. Both screens showed one opening. The requests ran one after the other, A first in one run and B first in the other, not simultaneously on Google’s servers.</p>
      <p>The server checks the current records, not the count on either screen. In both runs, the first member got the spot. A repeat tap returned the existing booking. The other member kept their credit.</p>
      <p>For the 16:00 example, let’s follow the order where A books first. B joins the waitlist. That doesn’t spend a credit or set one aside.</p>
      ${mockScreen(
        {
          src: "/stories/auri-last-place.webp",
          en: "Join the waitlist",
          vi: "Vào danh sách chờ",
          width: 1640,
          height: 1440,
          alt: "Booking dialog for the 16:00 private class showing 0 of 1 place left and an option to join the waitlist",
        },
        "B’s screen.",
        "A booked while B had this dialog open. Now B can choose “Join waitlist”.",
      )}
      <p>Two people can race for one spot. <strong>One person can also race for two spots with one credit.</strong></p>
      <p>A lock per class would miss that second case. I chose one script-wide lock: only one booking at a time can check and change the records. Even unrelated bookings can block each other, and a request can fail if it waits too long.</p>
      ${snippet(
        "Ordinary booking · illustrative pseudocode",
        `under the shared lock:
    finish interrupted journal entries
    if already booked: return that booking
    process earlier waitlist claims (may create a hold)
    recheck capacity, counting active holds
    recheck package eligibility
    if either check fails: decline
    journal the booking, debit and email task
    apply those changes
send queued email outside the lock`,
        4,
        "Declining a new booking doesn’t undo earlier work on the waitlist.",
      )}`,
    },
    {
      id: "credit",
      title: "A refund needs a destination",
      body: `
      <p>Which purchase paid for A’s visit? I skip credits already set aside for recurring classes. Of the eligible purchases valid through the end of class, I use the one that expires first.</p>
      <p>I save that choice with the booking. If reception refunds A, the credit goes back to the original purchase without extending its expiry date.</p>`,
    },
    {
      id: "deadline",
      title: "A deadline changes consent",
      body: `
      <p>A <strong>promotion</strong> moves someone from the waitlist into a booking. I let the app book the next eligible person automatically and deduct a credit while they can still cancel online. For this 16:00 class, that includes noon exactly, four hours before it starts.</p>
      <p>One millisecond later, automatic promotion would charge B for a class they could no longer cancel. The app offers the spot instead. A test checks both sides of that cutoff.</p>
      <p>At 13:30 in the local example, only reception could release A’s spot. The desk chose “Refund” rather than “Forfeit”, so A got the credit back. B’s 30-minute offer would expire at 14:00. Opening the email didn’t count as accepting.</p>
      ${mockScreen(
        {
          src: "/stories/auri-member-hold.webp",
          en: "A spot on hold",
          vi: "Suất tập được giữ",
          width: 2048,
          height: 1728,
          alt: "Member’s My bookings page showing Place on hold, no credit deducted yet, and buttons to accept or decline before 14:00",
        },
        "B’s choice.",
        "“Accept and use 1 credit” or “Decline offer”. No credit has been deducted.",
      )}
      <p>That’s why the instructor’s empty roster at the top says “Full”. Only B can take the spot. On acceptance, the app rechecks the hold’s owner, capacity, B’s credit and any conflicting bookings.</p>
      <p>If B declines, misses the deadline or no longer qualifies, B spends nothing. The waitlist can move on to the next eligible person.</p>
      ${figure(
        `<table class="ledger"><caption>The 16:00 class · illustrative example</caption>
        <thead><tr><th scope="col">Event</th><th scope="col">Seat</th><th scope="col">A’s credits</th><th scope="col">B’s credits</th></tr></thead>
        <tbody>
          <tr><th scope="row">Both see a spot</th><td>Open</td><td>1</td><td>1</td></tr>
          <tr><th scope="row">A books</th><td>A booked</td><td>0</td><td>1</td></tr>
          <tr><th scope="row">B joins the waitlist</th><td>A booked</td><td>0</td><td>1</td></tr>
          <tr><th scope="row">Desk refunds A</th><td>Waitlist check pending</td><td>1</td><td>1</td></tr>
          <tr class="held"><th scope="row">B gets an offer</th><td>Held for B</td><td>1</td><td>1</td></tr>
          <tr><th scope="row">B accepts</th><td>B booked</td><td>1</td><td>0</td></tr>
          <tr><th scope="row">B retries</th><td>B booked</td><td>1</td><td>0</td></tr>
        </tbody></table>`,
        "A walk-in can’t take the spot while the waitlist check is pending. The hold changes who can book without changing either balance.",
      )}`,
    },
    {
      id: "recovery",
      title: "A failed promotion shouldn’t undo a refund",
      body: `
      <p>Suppose reception refunds A and the app then finds a problem with B’s account. A should already have the credit back. B should still be first in line. And the person who just opened the app shouldn’t be able to take the spot.</p>
      <p>I record the release, refund and task to check the waitlist together. The app handles B separately. A damaged record is different from an ineligible member: the line may have to wait until staff can tell whether B qualifies.</p>
      <p>The lock keeps requests apart. Looking up an existing booking handles a repeat tap. Neither can finish a booking interrupted halfway through.</p>
      <p>Before applying a booking, I record the intended roster entry and balance in a journal, each with a stable record ID. For A’s last credit, the journal says “set this purchase’s balance to zero”, not “subtract one”. If the script stops after updating the balance but before marking the work complete, the next request under the lock can find that purchase by ID, write zero again and finish the booking.</p>
      <p>Direct edits to the workbook, running out of storage or losing access can break that recovery. Email has a different risk: if the script stops just after sending, a retry can send a second confirmation without spending a second credit.</p>
      ${mockScreen(
        {
          src: "/stories/auri-maintenance.webp",
          en: "Maintenance alert",
          vi: "Cảnh báo bảo trì",
          width: 459,
          height: 108,
          alt: "Maintenance warning about overdue background work for waitlist offers and email retries",
        },
        "A simulated warning.",
        "Reception sees that no maintenance run has succeeded in 45 minutes.",
      )}`,
    },
    {
      id: "skills",
      title: "What I tested and what I didn’t",
      body: `
      <p>The test I’d show another engineer starts with a successful booking. It repeats the operation, forcing a failure at a different write each time. An unrelated request triggers recovery. The member retries. The booking and credit records have to match the uninterrupted run.</p>
      <p>For this case study, an AI coding agent ran the entire backend test file for the version described here. All 93 tests passed offline with simulated Google services. That included the cancellation cutoff, a damaged waitlist record and a second attempt to accept the same offer.</p>
      <p>The two simulations with outdated schedules ran separately. Neither exercise measured how many bookings the live app can handle or whether emails reached real inboxes.</p>`,
    },
    {
      id: "sources",
      title: "Evidence &amp; scope",
      body: `
      <p>This was commissioned, AI-assisted work. The screenshots show the actual app running locally with sample data. The dashboard, package balance and branch filter are separate examples from the 16:00 class.</p>
      <p>The simulations don’t recreate what I witnessed at reception. The studio’s client count doesn’t measure app usage. The pseudocode is illustrative. The repository, studio records and live app are private.</p>`,
    },
    {
      id: "next",
      title: "When I’d move off Sheets",
      body: `
      <p>I’d measure how long the oldest waitlist promotion has been pending. If the line stalls while bookings go through quickly, I’d fix the follow-up work first.</p>
      <p>At peak times I’d measure how long bookings wait for the lock and how often requests come back busy. If unrelated bookings routinely block each other across branches, I’d move reservations and credits together into a transactional database and reuse these scenarios as migration tests.</p>
      <p class="reflection">An empty place is a physical fact. An available place is a promise. The booking system has to know the difference.</p>`,
    },
  ],
};
