import { architecture, figure, snippet, sourceLinks, type Story } from "./editorial.ts";

const version = "c717532253d2c3ad6bd1c508c104d3f66dd382f4";
const src = "src/context_gateway";

function budgets() {
  const runs = [
    [2000, 1767],
    [4000, 3539],
    [8000, 6164],
  ] as const;
  const number = new Intl.NumberFormat("en-US");
  return figure(
    `<svg viewBox="0 0 500 322" role="img" aria-label="At budgets of 2,000, 4,000 and 8,000 tokens, mean packages contained 1,767, 3,539 and 6,164 estimated tokens. All three included expected content on 17 of 18 tasks.">
    <text x="22" y="36">Budget</text><text x="128" y="36">Mean size</text><text x="478" y="36" text-anchor="end">Task hits</text>
    ${runs
      .map(
        ([budget, mean], i) => `<g transform="translate(0 ${86 + 77 * i})">
      <text x="22" y="6">${number.format(budget)}</text>
      <rect x="128" y="-18" width="${budget * 0.026}" height="36" class="limit"/>
      <rect x="128" y="-18" width="${mean * 0.026}" height="36" class="mean"/>
      <text x="${139 + budget * 0.026}" y="6">${number.format(mean)}</text>
      <text x="478" y="6" text-anchor="end">17 / 18</text></g>`,
      )
      .join("")}
    <path d="M128 281H336" stroke="currentColor" opacity=".32"/>
    <text x="128" y="305">0</text><text x="336" y="305" text-anchor="end">8,000 tokens</text>
  </svg>`,
    "The outlines show the text limit in tokens, the units an AI uses to count text. The solid bars show the average amount selected. On this project, 17 of 18 tasks got code from an expected file at every limit.",
    "budgets",
  );
}

export const gateway: Story = {
  id: "gateway",
  headline: ["The file a bigger budget", "couldn’t find"],
  description:
    "I built Context Gateway to help developers bring a new AI assistant into a coding task. Give it a question and a size limit, and it returns short excerpts with file names and line numbers.",
  visual: budgets(),
  lead: `<p class="opening">I start a new chat halfway through a bug fix on purpose.</p>
    <p>I use GitHub Copilot (GHCP) as my coordinator. I keep the plan and the decisions in one session. I might ask one sub-agent to trace a failure, another to fix it and a third to test the change. Each starts fresh. I assume it knows only what I put in its brief.</p>
    <p>Say a database backup won’t restore on another machine. A long summary takes up space in every new session. A short one can turn “check the file path” into “the file path is wrong.” I’d rather give the next agent the restore function and let it check.</p>
    <p>That’s what I mean by <strong>context</strong>: the material an assistant can consult while it works. I built Context Gateway to carry what I’ve learned about a project from one session to the next. It doesn’t make the model smarter. It lets me give a fresh agent a small packet of evidence for its task without replaying the whole conversation.</p>
    <p>There’s a limit to how much text an AI model can read at once. Models count text in pieces called <strong>tokens</strong>, which can be words, parts of words or punctuation. I can give the tool a token budget so there’s still room for the assistant to work. I wanted to know what I’d lose by keeping that budget small.</p>`,
  sections: [
    {
      id: "miss",
      title: "How much code was enough?",
      body: `
      <p>The first experiment used 18 tasks on Context Gateway’s own codebase. For each task, the benchmark listed the files a developer would expect to open. A hit meant the packet contained an excerpt from <strong>at least one</strong> of those files. Naming a file without including its contents didn’t count. The test stopped there, before an AI attempted the task.</p>
      <p>With a 2,000-token limit, the tool found an expected file for <strong>17 of 18 tasks</strong>. The 75 files it searched contained an estimated 132,016 tokens in total. The average packet contained 1,767, or 1.34% of that text. Raising the limit to 8,000 grew the average packet to 6,164 tokens. The same file was still missing.</p>
      <p>The results file counted hits but didn’t identify the miss. An earlier rerun pinpointed the task: find the code that removes sensitive information from text. The expected file was <code>security/secrets.py</code>. Why couldn’t the tool find its own code?</p>
      <p>The explanation emerged from a separate review of the scanner. Before any search, the tool builds an index, a searchable catalog of the project. To keep sensitive files out, the scanner skips names matching <code>secrets.*</code>. That rule also caught the source file responsible for removing sensitive information.</p>
      <p>The index report counted skipped files by reason but didn’t name them. I’d keep the conservative default and let a developer ask, “Which rule excluded this path?” A better ranking algorithm can move a result up the list. It can’t recover a file that was never on it.</p>`,
    },
    {
      id: "path",
      title: "From a folder of code to a handoff",
      body: `
      <p>I built the tool in Python with two ways in. A developer can type a command in a terminal. An AI application can ask for the same information through the Model Context Protocol (MCP), a standard for connecting AI software to tools. Either way, the index stays on the developer’s machine.</p>
      <p>If I know the file, I open it. For a one-off question, a quick search is usually simpler. A careful agent with code search and persistent memory could put together much the same brief. I wanted one MCP workflow that GHCP and its sub-agents could use at every handoff.</p>
      <p>For the backup, I’d call <code>context_assemble</code> with a small token budget and ask, “Where does the restore function resolve relative paths?” It searches local code and documentation for excerpts and cites file names and line numbers.       Recently modified files can get a ranking boost that fades over time.</p>
      <p>The code can tell me which directory the restore function uses. It may not tell me why we chose it. If I record that decision, the next packet can include the reasoning alongside the code. I can also ask for earlier findings and notes from completed tasks, but only if someone saved them. If the packet misses a clue, I go back to the source.</p>
      <!-- [how I built this MCP server to elevate my daily multi-agent workflow](TODO_MCP_ARTICLE_URL) -->
      ${architecture(
        [
          [
            "Project folder",
            "Scan eligible files, fingerprint their contents to detect changes, and split the code into searchable pieces.",
          ],
          [
            "Local database",
            "SQLite stores those pieces, names such as functions and classes, and two ways to search the text.",
          ],
          [
            "Developer’s question",
            "Combine matches from both searches. Rank them using clues such as file paths, function names and exact phrases.",
          ],
          [
            "Size limit",
            "Check that files are current, keep required text intact and use the remaining room for excerpts and citations.",
          ],
          [
            "Two destinations",
            "Return the packet to the requester. Save a local record of which excerpts it contains, called a receipt.",
          ],
        ],
        "Indexing is incremental. A request queries the local index and checks sources; it doesn’t send the repository to a model.",
        ["Handoff packet", "Cited excerpts", "Local receipt"],
      )}
      <p>The first search looks for words in the question. SQLite’s full-text search engine, FTS5, uses a ranking method called BM25 to weigh those matches. The second represents each passage as a list of numbers, or vector, and compares it with the question’s vector. The default uses a local calculation called feature hashing. It doesn’t require a hosted model, but it compares the question with every stored vector and can miss similarities in meaning.</p>
      <p>Combining the two searches didn’t always help. In a separate test with 27 questions about Python’s standard library, word search alone put an expected module in the top five 25 times. The combined search did so 23 times. The gateway still uses both by default. That experiment measured search results, not handoffs. Before changing the default, I’d hold the tasks and token budget fixed and compare which callers and tests make it into each packet.</p>`,
    },
    {
      id: "budget",
      title: "A budget has to include the explanation",
      body: `
      <p>Suppose the code excerpts alone fill the budget. Where do the question, file names, line numbers and notes about missing material go? Those cost tokens too.</p>
      <p>I reserve space for that overhead and put required instructions first. Code and notes get initial allowances and can borrow unused room within limits. If a passage won’t fit, the tool can keep just selected lines, list a reference instead or leave it out. It counts the finished packet again. If the required text alone is too large, the result says <code>over_budget</code> rather than quietly cutting an instruction.</p>
      <p>The default strategy, <strong>fill</strong>, tries to use the space available. The optional <strong>compact</strong> strategy asks whether the next passage adds enough to justify including it. One way to estimate that is to count the terms the packet hasn’t already used.</p>
      ${snippet(
        "Python · assembly/engine.py · lines 162–164",
        `terms = _terms(s.cand.content)
if terms:
    novelty = len(terms - self.covered) / len(terms)`,
        2,
        "If a passage has ten distinct terms and only two are new, its novelty score is 20%. That’s below the default compact threshold of 30%.",
      )}
      <p>Compact mode can also skip an optional group if its relevance score is less than half the strongest eligible score. It never drops required instructions this way. I’m cautious about relying on word overlap alone: changing <code>&lt;</code> to <code>&lt;=</code> can change who qualifies for a refund without adding a single word.</p>`,
    },
    {
      id: "tradeoff",
      title: "The cost of leaving out a test",
      body: `
      <p>In a paired run on a later 78-file snapshot, compact mode cut average packet size at the 8,000-token limit from 6,509 to 4,700 estimated tokens. Both strategies still found an expected file on 17 of 18 tasks. But finding a function doesn’t tell me where it’s called or which test protects its behavior. A follow-up measured how many of those supporting files survived.</p>
      ${figure(
        `<table><caption>Follow-up · 105-file snapshot</caption>
      <thead><tr><th scope="col">Budget</th><th scope="col">Fill</th><th scope="col">Compact</th></tr></thead>
      <tbody><tr><th scope="row">2,000</th><td>39.2%</td><td>41.0%</td></tr>
      <tr><th scope="row">4,000</th><td>63.8%</td><td>57.4%</td></tr>
      <tr><th scope="row">8,000</th><td>74.4%</td><td>66.4%</td></tr></tbody></table>`,
        "For each task, what fraction of the expected supporting files contributed text? These averages include code that calls the target, tests and documentation. This was a separate run.",
      )}
      <p>At 8,000 tokens, compact mode lost eight percentage points of supporting-file coverage in that follow-up. At 2,000 it did slightly better. The later run also measured the average fraction of expected primary files included per task. That rose from 86.1% to 94.4% as the budget grew. Finding one target and finding <strong>all</strong> the targets are different tests. I keep the more aggressive stopping rule optional.</p>
      <p>What if you already know where to look? In the original run, sending just the expected files in full averaged 3,418 estimated tokens. With a 4,000-token limit, the average packet was slightly larger at 3,539.</p>`,
    },
    {
      id: "receipts",
      title: "What the next assistant actually knows",
      body: `
      <p>If I edit the restore function after indexing it, the gateway checks a fingerprint of the file’s contents, called a hash. By default, it withholds the stale excerpt and tells me to run the indexer again.</p>
      <p>One test replaces the last letter of <code>total</code> with the digit <code>1</code> and restores the original timestamp. The size and timestamp still match. The hash doesn’t. The test checks that the excerpt is missing and the warning names the file.</p>
      <p>A receipt lists the excerpts, their fingerprints and how much detail the tool sent. If the same assistant asks again, I can use the receipt to skip unchanged excerpts and flag changes. A new assistant still needs the text. The receipt tells me a packet existed, not that this assistant read it.</p>
      <p>Even the text limit needs checking. In a separate sweep, a quick estimate based on character count put all 144 packets within budget. A second counter that splits text into tokens found that only 141 fit. Using that counter while assembling the packets brought all 144 within their limits. That’s evidence about one way of counting text, not a reduction in anyone’s bill.</p>`,
    },
  ],
  skills: [
    [
      "Retrieval engineering",
      "The retrospective isolated a persistent miss to an indexing exclusion. Neither a ranking change nor more tokens could recover a file absent from the index.",
    ],
    [
      "Systems design",
      "I kept source state, delivery history and the recipient’s actual context separate.",
    ],
    [
      "Evaluation",
      "The benchmarks distinguish finding a primary file from including its callers, tests and documentation.",
    ],
  ],
  next: `<p>Does the assistant actually fix more bugs? The project now has a way to test that. It introduces three deliberate bugs, then presents each task twice, with and without a handoff packet. Hidden tests check whether the fix worked and whether anything else broke. So far, a script that knows how to undo the changes has verified the test setup.</p>
    <p>I’d run that comparison with AI assistants on projects I didn’t use to tune the tool. I’d measure successful fixes and total text sent across the entire conversation. A smaller first message can simply push work into the next ten requests.</p>`,
  close:
    "The benchmark I want to win is the one where the next engineer can change the code and explain why it’s safe.",
  evidence: `${sourceLinks("context-gateway", version, [
    ["Handoff workflow", "README.md#L45-L53"],
    ["Task labels", "benchmarks/run_benchmarks.py#L58-L82"],
    ["Counting a hit", "benchmarks/run_benchmarks.py#L315-L351"],
    ["Scanner policy", `${src}/config.py#L87-L92`],
    ["File selection", `${src}/indexing/scanner.py#L104-L149`],
    ["Word search", `${src}/retrieval/chunk_source.py#L99-L111`],
    ["Retrieval", `${src}/retrieval/engine.py#L115-L227`],
    ["Compact admission", `${src}/assembly/engine.py#L129-L195`],
    ["Budget and rollover", `${src}/assembly/engine.py#L506-L670`],
    ["Receipts", `${src}/assembly/receipts.py#L177-L213`],
    ["Freshness test", "tests/test_assembly.py#L68-L86"],
    ["Original measurements", "benchmarks/results/latest.json#L142-L222"],
    ["Strategy comparison", "benchmarks/results/compact.json#L13-L154"],
    ["Supporting files", "benchmarks/results/hardening-pass.json#L800-L883"],
    ["Per-task recall", "benchmarks/secondary_eval.py#L44-L70"],
    ["Search and counting", "docs/BENCHMARKS.md#L69-L176"],
    ["Paired harness", "docs/BENCHMARKS.md#L549-L575"],
  ])}<p>Historical, hand-labeled experiments on a changing repository. The <a href="https://github.com/lynhmochi/context-gateway/blob/9ef2154cc6a80551f7b8b7958cc25e0efb734fb2/README.md#L185">earlier rerun note</a> records the miss. The scanner policy explains the exclusion. I used AI coding assistance on this project. These figures measure retrieval and package size. They don’t tell me whether assistants give better answers, finish more tasks or cost less to use.</p>`,
};
