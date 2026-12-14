import { architecture, figure, snippet, sourceLinks, type Story } from "./editorial.ts";

const version = "622a47dee101e564394a558ab5fcfb53be6501e7";
const refinement = "src/diagnet/meta_refinement";

function lineage() {
  const row = [0, 1, 2, 3];
  const branches = row
    .map(
      (i) =>
        `<path d="M96 165 C142 165 140 ${70 + i * 63} 198 ${70 + i * 63} M238 70 C319 70 302 ${70 + i * 63} 375 ${70 + i * 63}" ${i === 0 ? 'class="chosen"' : ""}/>`,
    )
    .join("");
  const nodes = [0, 1]
    .map((col) =>
      row
        .map(
          (
            i,
          ) => `<g transform="translate(${218 + 177 * col} ${70 + i * 63})" ${i === 0 ? 'class="selected"' : ""}>
    <circle r="20"/><text y="6">v${col * 4 + i}</text></g>`,
        )
        .join(""),
    )
    .join("");
  return figure(
    `<svg viewBox="0 0 500 322" role="img" aria-label="Two rounds of four prompt variants. The template led to v0, then v0 led to v4. All eight scored 0.71875.">
    <g class="wires" fill="none">${branches}</g>
    <g text-anchor="middle">
      <text x="218" y="28">Round 1</text><text x="395" y="28">Round 2</text>
      <text x="54" y="171">Template</text>${nodes}
      <text x="250" y="305">All eight scores: 0.71875</text>
    </g></svg>`,
    "Each circle is a version of the instructions. DiagNet chose v0 in the first round and v4 in the second. All eight versions earned the same score on a scale from 0 to 1.",
    "lineage",
  );
}

export const diagnet: Story = {
  id: "diagnet",
  projectPeriod: ["2025-06"],
  headline: ["When an AI optimizer", "learns nothing"],
  description:
    "I built DiagNet to try different ways of giving an AI coding assistant the same task. It rewrites the instructions, scores each version and picks one to revise again.",
  visual: lineage(),
  lead: `<p class="opening">Ask an AI to “add a test” and you leave a lot up to it. Which behavior should it test? What should it leave alone? What should it send back?</p>
    <p>The instructions you give an AI are called a <strong>prompt</strong>. If I keep asking for code changes, I can reuse part of that prompt. For example, I might always want the assistant to show only the lines it would change. A list of those changes is called a <strong>diff</strong>.</p>
    <p>DiagNet is my Python experiment in improving that reusable wording. A rule called <code>clarify_diff</code> looks for “Output ONLY the diff” and replaces it with “Output ONLY the unified diff patch (no prose)”. The idea is to ask for a specific format that other software can apply.</p>
    <p>In a saved experiment, that rule won twice. All eight scores were identical. Before trusting the winner, I wanted to know something more basic: <strong>did the rule change a single character?</strong></p>`,
  sections: [
    {
      id: "no-change",
      title: "Reconstructing the missing edit",
      body: `
      <p>DiagNet keeps a step-by-step log called a <strong>trace</strong>. This one gives the length of each version but doesn’t include the full text. One edit gives us a reference point: it adds the same 64-character safety instruction at the end. In each round that version measured 433 characters. Subtract 64 and the starting text was 369 characters long.</p>
      ${figure(
        `<table><caption>Both rounds · characters per candidate</caption>
        <thead><tr><th scope="col">Operation</th><th scope="col">If applied once</th><th scope="col">Recorded</th></tr></thead>
        <tbody><tr><th scope="row">Clarify diff</th><td>394</td><td>369</td></tr>
        <tr><th scope="row">Narrow scope</th><td>400</td><td>369</td></tr>
        <tr><th scope="row">Append safety text</th><td>433</td><td>433</td></tr>
        <tr><th scope="row">Tighten empty diff</th><td>391</td><td>369</td></tr></tbody></table>`,
        "The middle column shows how long each version would be if its edit worked once, using the rules in the current code. The last column shows the length saved in both rounds.",
      )}
      <p>The winning rule adds 25 characters each time it finds its target phrase. Both winners, <code>v0</code> and <code>v4</code>, stayed at 369. If the saved run used the rules in this version of the code, the phrase wasn’t there to replace. I can infer that from the lengths, but without the original text I can’t compare the versions directly.</p>
      <p>Two things went wrong in different places. An edit that apparently did nothing could win. An edit that demonstrably changed the text got no extra credit. I needed to understand the generator and the judge separately.</p>`,
    },
    {
      id: "boundary",
      title: "Where the experiment stops",
      body: `
      <p>The inspiration was the Darwin Gödel Machine, a research project about coding agents that modify themselves. DiagNet has a much narrower scope. It edits a template for writing instructions. It doesn’t rewrite its own software or test the code another AI might produce.</p>
      <p>I split the work into two commands. The first revises the wording of the template. The second takes an idea for improving a software project and fills in the template with details such as which files to examine and what a successful change should do. The developer can read that plan before handing it to an AI.</p>
      ${architecture(
        [
          [
            "Template on disk",
            "The first command reads the saved instructions and checks the settings for Azure, the service hosting the AI model.",
          ],
          [
            "Rewrite and score",
            "Try different edits. Combine local rules with AI scores when available. Use the winning text to start the next round.",
          ],
          [
            "Two outputs",
            "Save the final instructions and log each decision on its own line in a JSONL file. The graph viewer reads that log.",
          ],
          [
            "Planning command",
            "The second command combines a model’s suggested improvement with a saved template, code excerpts and criteria for success.",
          ],
          [
            "Ready for review",
            "Write a plan and instructions for a coding assistant. Optionally open a GitHub pull request containing the instructions.",
          ],
        ],
        "The commands share a template file. The graph reads events; it never decides the winner. The planning command does not automatically consume an arbitrary refinement output.",
        ["Refinement loop", "Text to file", "Events to viewer"],
      )}
      <p>A pull request normally lets developers review a proposed code change. Here, the file under review contains instructions for making a change. Nobody has demonstrated that the resulting code works. If the scanner finds no improvement ideas, the command stops before it writes a plan.</p>`,
    },
    {
      id: "score",
      title: "What earns 0.71875?",
      body: `
      <p>The first scoring method is a checklist that runs on my computer. Each check earns a score from 0 to 1. The weight tells you how much it contributes to the total. For example, the template has eight slots for information such as a title and a list of steps. The first version contained seven of those eight placeholders, so it earned 0.875 for that check.</p>
      ${figure(
        `<table>
        <caption>First candidate · heuristic score</caption><thead><tr><th scope="col">Check</th><th scope="col">Score</th><th scope="col">Weight</th><th scope="col">Points</th></tr></thead>
        <tbody>${[
          ["Section headings", "0", "25%", "0"],
          ["Placeholders", "0.875", "25%", "0.21875"],
          ["Diff instructions", "1", "20%", "0.20"],
          ["Length", "1", "15%", "0.15"],
          ["Risk language", "1", "15%", "0.15"],
        ]
          .map(
            ([label, value, weight, points]) =>
              `<tr><th scope="row">${label}</th><td>${value}</td><td>${weight}</td><td>${points}</td></tr>`,
          )
          .join("")}</tbody>
        <tfoot><tr><th scope="row" colspan="3">Weighted total</th><td>0.71875</td></tr></tfoot></table>`,
        "Recorded components, multiplied by their rubric weights. This is a prompt score, not a probability of success.",
      )}
      <p>The local rules count exact template fields and look for phrases in the instructions. The risk component reaches its ceiling after two matching terms. In this run, adding a safety sentence took one candidate from the common length of 369 characters to 433. It earned no additional credit for risk language, and both lengths fell well inside the shortest length band.</p>
      <p>The rubric measures the presence of certain words. It can’t tell whether an instruction is useful in the situation where a coding agent needs it.</p>`,
    },
    {
      id: "selection",
      title: "A sort is a policy",
      body: `
      ${snippet(
        "Python · loop.py · lines 121–124",
        `scored.sort(key=lambda x: x["eval"].score, reverse=True)
winners = scored[:top_k]
best = winners[0]
current_base = best["variant"].text`,
        2,
        "The loop retains a slice but takes just the first candidate forward. A larger top_k does not create parallel lineages.",
      )}
      <p>Python keeps tied items in their original order when it sorts them. That property is called a stable sort. In the default mode, DiagNet tries edits in the same order every round. When every score tied, the first edit in the list won both times. Changing the order could change the winner without changing the quality of a single instruction.</p>
      <p>I also implemented an optional weighted sampler. It keeps a moving average per edit, measures the latest score relative to the updated average and scales the edit’s weight. When the difference is almost zero, the implementation supplies a small positive nudge. That means even a flat history can move the weights. I wouldn’t read a higher sampling weight as evidence that the edit helped.</p>
      <p>A second detail makes the trace more interesting. The first selection record names <code>v0</code>. The next evaluation lists <code>v3</code> as its parent. The generator records the last item in its history, whereas the loop passes the selected text. To recover the actual decision, the graph builder prefers the previous round’s explicit selection over the parent field.</p>
      ${figure(
        `<a class="trace-image" href="/stories/diagnet-viewer.webp" aria-label="Open full-size DiagNet graph"><img src="/stories/diagnet-viewer.webp" width="2826" height="2493" loading="lazy" alt="DiagNet viewer: the selected route runs from Start to v0 to v4 to Final. Six other variants branch off that path."></a>`,
        "The actual D3 viewer, rendered locally from the saved CLI trace. The branches were spaced with the viewer’s drag control. The green path shows selection, not improvement.",
      )}
      <p>That distinction is why I keep a selection event even though every candidate has a score. Reconstructing a decision from scores would require reproducing the tie-breaker. Reading the decision takes one event.</p>`,
    },
    {
      id: "fallback",
      title: "When the second judge goes quiet",
      body: `
      <p>The example above used only local rules, sometimes called heuristics. The current program also asks an AI model to judge the wording. You can use the local scorer on its own, but the full command checks for Azure configuration before it starts.</p>
      <p>When both judges respond, the default blend gives the model 60% and the local rules 40% of each check. The program limits model scores to the range from 0 to 1. If the model returns nothing, DiagNet asks once more for a structured reply. If a score is missing, it uses only the local checklist for that version. That’s the fallback.</p>
      ${snippet(
        "Python · llm_evaluator.py · lines 138–141",
        `for k in heuristic.components.keys():
    hv = heuristic.components[k]
    lv = llm_res.components.get(k, hv)
    blended_components[k] = alpha * lv + (1 - alpha) * hv`,
        3,
        "Here hv is the local score, lv is the model’s score and alpha is the model’s share. The program blends each check before applying the weights in the table.",
      )}
      <p>How often did the model actually contribute? A review of the committed traces at the revision below counted each evaluation record once, excluding the two demo files. Of 93 records, 26 were heuristic-only. Of the remaining 67, <strong>66 recorded a fallback and just one recorded a model contribution.</strong> These are saved development traces, including repeated runs and debugging sessions. They don’t estimate the reliability of Azure.</p>
      <p>The clearest example is a two-candidate trace. One record says <code>hybrid_llm</code>. The other says <code>hybrid_fallback</code> after an empty response. Both scored 1.0. The total alone hides that the candidates faced different judges. For a controlled comparison I’d repeat the affected batch under one scoring policy rather than silently rank the two together.</p>`,
    },
    {
      id: "tests",
      title: "What the tests can settle",
      body: `
      <p>One test simulates missing Azure settings and checks that the program refuses to start. Another supplies a complete model reply and checks that the log credits the model. Others check that the program can tell an incomplete answer from a failed request. An AI coding assistant ran six additional offline checks for this article using simulated responses, separate from the project’s test suite. Those checks covered error handling, ties and which version advanced. They didn’t assess the live service.</p>
      <p>In every saved non-demo run with more than one evaluation, all the scores within that run were equal. The demo files show different scores, but someone wrote those examples by hand. I can defend how the program picked a candidate. I can’t show from these runs that it picked a better one.</p>`,
    },
  ],
  skills: [
    [
      "Evaluation design",
      "A five-part rubric makes each score inspectable. The saved tie exposes how generation order can decide the winner.",
    ],
    [
      "Failure analysis",
      "The trace distinguishes a model judgment from a local fallback, even when both scores read 1.0.",
    ],
    [
      "Debugging with traces",
      "The viewer uses explicit selection events to reconstruct the chosen path rather than assuming the last candidate advanced.",
    ],
  ],
  next: `<p>I’d keep the original instructions in every round and let them win any tie. I’d also save a fingerprint of each version and an identifier for each run. Then I could tell whether an edit changed the wording without storing the entire prompt.</p>
    <p>The real test is what happens next. Give the same AI assistant the original and revised instructions on coding tasks it hasn’t seen during refinement. Keep its tools and budget fixed. Count how often the proposed code changes apply cleanly and pass the tests. That’s the result I’d want before adding another editing rule.</p>`,
  close:
    "A useful optimizer should be able to finish a round with a perfectly good answer: keep what we have.",
  evidence: `${sourceLinks("Darwin-Godel-Machine", version, [
    ["Recorded CLI run", "traces/meta_refine_run_cli.jsonl#L1-L14"],
    ["Mixed evaluation modes", "traces/meta_refine.jsonl#L3-L4"],
    ["Second heuristic run", "traces/meta_refine_run_cli2.jsonl#L1-L28"],
    ["Demo mode", "src/diagnet/cli.py#L41-L53"],
    ["Heuristic rubric", `${refinement}/evaluator.py#L18-L72`],
    ["Generation and weights", `${refinement}/variants.py#L31-L109`],
    ["Configuration and selection", `${refinement}/loop.py#L36-L151`],
    ["Hybrid evaluation", `${refinement}/llm_evaluator.py#L60-L151`],
    ["Graph construction", "src/diagnet/meta_refine_graph_generator.py#L49-L146"],
    ["Plan rendering", "src/diagnet/self_extension/plan_generator.py#L50-L116"],
    ["Handoff", "src/diagnet/self_extension/orchestrator.py#L29-L73"],
    ["Configuration tests", "tests/test_refinement_llm_integration.py#L14-L76"],
    ["Fallback tests", "tests/test_hybrid_fallback_reasons.py#L6-L40"],
  ])}<p>To reproduce the count, group <a href="https://github.com/lynhmochi/Darwin-Godel-Machine/tree/${version}/traces">the saved JSONL files</a> by file, then by configuration event. Exclude filenames containing <code>demo</code>. Count only <code>evaluation</code> events by mode, not selection or summary events. The review used no live Azure inference or automated pull requests.</p>`,
};
