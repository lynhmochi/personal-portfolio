import { print } from "../art.ts";
import { figure, type Story } from "./editorial.ts";

const checks = figure(
  `<div class="blueprint">
    <svg viewBox="0 0 280 180" role="img" aria-labelledby="checks-title" aria-describedby="checks-description">
      <title id="checks-title">Two questions about the same diagnosis</title>
      <desc id="checks-description">Grade the same answer again to check consistency. Examine the evidence to decide whether it supports the explanation. One check cannot replace the other.</desc>
      <g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round">
        <path d="M140 36C140 60 70 45 70 73 M65 67L70 73L75 67"/>
        <path d="M140 36C140 60 210 45 210 73 M205 67L210 73L215 67"/>
        <path d="M70 108V138 M65 132L70 138L75 132 M210 108V138 M205 132L210 138L215 132"/>
      </g>
      <rect class="hub" x="75" width="130" height="36"/>
      <g text-anchor="middle">
        <text class="hub-name" x="140" y="24">One answer</text>
        <text x="70" y="98">Grade again</text><text x="210" y="98">Check facts</text>
        <g class="questions"><text x="70" y="169">Consistent?</text><text x="210" y="169">Supported?</text></g>
      </g>
    </svg>
  </div>`,
  "Two questions about the same diagnosis.",
  "architecture replay-checks",
);

export const copilot: Story = {
  id: "copilot",
  headline: ["Did the AI diagnose the failure", "or just repeat a clue?"],
  description:
    "A thought experiment about how I’d tell a useful lead from a lucky guess during a service failure.",
  visual: `<div class="cover">${print("copilot")}</div>`,
  lead: `<p class="opening">Suppose you’re on call, responsible for investigating a service failure. You ask an assistant powered by artificial intelligence (AI) for help, and it names the right service.</p>
    <p>Before I give it any credit, I want to see what you asked it.</p>
    <p>If you’d already named the service, the assistant just handed you back a fact you gave it. If you’d described only the symptoms, the same answer might narrow your search from several services to one. Either way, you’re still waiting for an explanation of why the service failed.</p>
    <p>At Microsoft, I built tools that gathered evidence from several services for an AI assistant. I also wrote software to evaluate the diagnoses it proposed to engineers: explanations of what went wrong and why.</p>
    <p>When I’m building a tool, I want to give the assistant the most relevant evidence I can find. When I’m evaluating the assistant, I have to notice how much of the answer I’ve just given away.</p>
    <p>I’ll use this thought experiment to explain how I separate changes in the assistant’s reasoning from changes in the evaluation itself.</p>`,
  sections: [
    {
      id: "replay",
      title: "What changed when the grade changed?",
      body: `
      <p>An engineer who has finished an investigation can describe how the evidence connects the symptoms to the cause. That account serves as a <em>reference answer</em>. A <em>grader</em> is software that compares the assistant’s explanation with the reference.</p>
      <p>Imagine changing the assistant’s instructions and getting a worse grade on a familiar example. Should you undo the change?</p>
      <p>Running the investigation again is a reasonable way to find out what another engineer might experience. The trouble is that the assistant might find different evidence or write a different explanation. If the grader also uses AI, it might judge the very same explanation differently.</p>
      <p>I’d start by taking the assistant out of the experiment.</p>
      <p>I use a technique called <em>replay</em>: I keep the original question, the available evidence and the assistant’s exact answer together. Then I can ask the grader to assess that answer repeatedly without changing the reference or the grading instructions.</p>
      <p>For the comparison itself, I prefer ordinary code to another AI opinion. Code can check whether all the judgments came back and whether the grader reached the same verdict each time. Asking another AI to decide whether the first was consistent would give me another judgment to explain.</p>
      <p>A missing judgment makes the comparison incomplete. When the grader also provides a score, I want to know how far apart the scores are. Nearly identical scores can fall on opposite sides of a passing mark, while very different scores can both pass.</p>
      ${checks}
      <p>Repeating the evaluation tests the grader’s consistency. Examining the evidence tests whether the diagnosis is sound. A grader could reliably reward an assistant for repeating the service name.</p>
      <p>If the verdict changes during a replay, I know a change in the answer didn’t cause that difference. I’d ask an engineer to examine the disputed step in the explanation before revising the assistant’s instructions.</p>
      <p>The trade-off is that I’ve deliberately excluded the part I originally wanted to improve. To compare the old and new instructions, I need fresh answers to the same question, with the same starting evidence. I can then judge the differences between those answers in light of how much the grading itself varies.</p>`,
    },
    {
      id: "starting-point",
      title: "What could the assistant have known?",
      body: `
      <p>By the time an investigator writes the final explanation, they know how the story ends. To make a useful test out of that account, I have to decide where in the story to put the assistant.</p>
      <p><strong>Early in the investigation</strong>, the engineer has a description of the symptoms. A useful answer identifies a plausible place to look and explains which observation points there.</p>
      <p><strong>Later in the investigation</strong>, the engineer has already isolated the service. Now the useful answer explains why it failed or identifies evidence that would distinguish between possible causes.</p>
      <p>The reference answer can be identical in both evaluations, even though the assistant has a different job in each.</p>
      <p>One tempting shortcut is to score an answer by the share of the investigator’s findings it repeats. That rewards the assistant for naming the service in both tests. It also penalizes the assistant for omitting facts the investigator learned later, even if those facts were unavailable at the time.</p>
      <p>I prefer to spend the extra time separating the facts supplied in the question from those the assistant could establish independently. Then a reviewer can examine a specific step in the reasoning and decide whether the evidence supports it.</p>
      <p>That also gives the reviewer room to disagree with the reference. When several explanations fit the evidence, identifying the missing observation can be more useful than guessing the eventual cause.</p>`,
    },
    {
      id: "search",
      title: "A search result is a place to start",
      body: `
      <p>So far I’ve treated the evidence as something I can simply hand to the assistant. Gathering it is part of the engineering problem.</p>
      <p>A tool that finds a file isn’t necessarily a tool that can read it. Think of the difference between looking up a book in a library catalogue and reading it. The catalogue gives you a shelf number, but you still need the book to check what the author wrote.</p>
      <p>A search might point to a file containing a service’s logs, the records it produces as it runs. Finding the file gives the engineer somewhere to look, but it doesn’t establish what happened.</p>
      <p>An empty result raises a harder question: did the search cover the entire period under investigation? Whether it finished or stopped early, the list of matches can look identical.</p>
      <p><strong>If my tool returns only an empty list, I’ve left the assistant guessing about the difference.</strong> I can’t fairly test whether the assistant recognizes an incomplete search if my own software discarded that information.</p>
      <p>So I’d keep the list empty and vary what the assistant knows about the search. A complete search supports a narrow conclusion: no matching records were found in that period. An incomplete search leaves the engineer with a useful next step: check the missing period before ruling anything out.</p>
      <p>Neither result proves that the service was healthy.</p>`,
    },
    {
      id: "pass-rate",
      title: "What a pass rate leaves out",
      body: `
      <p>Return to the engineer who asked for help at different points in the investigation. Each starting point gives me a separate <em>test case</em>: a question, the information available then and a reference for judging the answer.</p>
      <p>The <em>pass rate</em> is the fraction of graded cases that passed. Both versions of the question count toward that rate if both received grades. But if I’m reporting how many different investigations the tests cover, I count this investigation once.</p>
      <p>Even a carefully defined pass rate can hide a change I care about. Imagine the assistant gets better at narrowing down a service from symptoms but worse at explaining the cause once the service is known. The overall percentage could stay exactly the same.</p>
      <p>When comparing versions of the assistant, I want the results lined up by test case. Wherever the verdict changed, in either direction, I can read both answers with the original question beside them. I also want a separate count of cases that received no grade, so a difficult example can’t disappear from the comparison unnoticed.</p>
      <p>Reading those answers takes longer than comparing percentages, but it tells me which part of the investigation deserves a closer look.</p>
      <p>Deciding whether to release the change is a separate engineering judgment. A pass rate describes what happened on a set of tests, while a release rule says what would stop the change from shipping. You can’t infer the rule from the percentage.</p>`,
    },
    {
      id: "on-call",
      title: "What I’d measure on call",
      body: `
      <p>I’d save one question for the engineer: <strong>Which piece of evidence first changed what you did next?</strong> I’d make it just as easy to say that nothing helped.</p>
      <p>I’d compare investigations with and without assistance, matching them as closely as possible by problem type and severity. Otherwise, a difference in the difficulty of the cases could look like an improvement in the assistant.</p>
      <p>I’d measure the time to that first useful clue separately from the time to resolve the problem. Finding the right service sooner might leave the repair itself untouched. An earlier clue could still be valuable to the person deciding where to look.</p>
      <p>I’m grateful to the engineers who wrote down their reasoning and to the reviewers who questioned how to assess it. Knowing what someone saw <em>before</em> they understood the failure is especially valuable when you’re trying to design a fair test.</p>
      <p>So would I give the assistant credit for naming the right service? Even if you never told it the name, a lucky guess and a useful lead can contain exactly the same words.</p>
      <p>Show me which observation pointed to that service and I’ll give the assistant credit for narrowing the search. To call it a diagnosis, I still need an explanation of how the failure produced the symptoms.</p>
      <p class="reflection">When you’re on call, what would you want to see before acting on that explanation?</p>
      <p class="disclaimer">Views are my own and do not represent Microsoft.</p>`,
    },
  ],
};
