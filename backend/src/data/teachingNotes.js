/**
 * Curated teaching notes for the AACM RAG pipeline.
 * Each entry has:
 *   - problemId: canonical slug (or "general" for cross-problem heuristics)
 *   - minHintLevel: 1..6 (minimum hint level allowed to see this note)
 *   - source: human-auditable provenance identifier
 *   - title: short topic label
 *   - content: concise pedagogical guidance respecting the level ceiling
 */

export const TEACHING_NOTES = [
  // ── Two Sum ────────────────────────────────────────────────────────────────
  {
    problemId: "two-sum",
    minHintLevel: 1,
    source: "curated/two-sum/l1-nudge.md",
    title: "Avoid redundant re-scanning",
    content:
      "When checking each element, ask yourself what exact value you still need to reach the target, and whether you have already seen that value earlier in the array."
  },
  {
    problemId: "two-sum",
    minHintLevel: 2,
    source: "curated/two-sum/l2-concept.md",
    title: "Constant-time complement lookup",
    content:
      "This problem is a classic application of a Hash Map (dictionary/object) for O(1) average-time membership and index lookup instead of nested O(n^2) loops."
  },
  {
    problemId: "two-sum",
    minHintLevel: 3,
    source: "curated/two-sum/l3-direction.md",
    title: "Single-pass complement strategy",
    content:
      "Try scanning the array once while storing previously visited numbers and their indices. Before inserting the current number, check if its complement (target - current) is already stored."
  },
  {
    problemId: "two-sum",
    minHintLevel: 4,
    source: "curated/two-sum/l4-algorithm.md",
    title: "Step-by-step single-pass algorithm",
    content:
      "Initialize an empty map from value to index. Loop over each index i and value x: compute complement = target - x. If complement exists in the map, return [map[complement], i]. Otherwise store map[x] = i and continue. Checking before inserting prevents using the same element twice."
  },
  {
    problemId: "two-sum",
    minHintLevel: 5,
    source: "curated/two-sum/l5-pseudocode.md",
    title: "Two Sum pseudocode",
    content:
      "seen <- empty map\nfor i from 0 to length(nums) - 1:\n  needed <- target - nums[i]\n  if needed is in seen:\n    return [seen[needed], i]\n  seen[nums[i]] <- i"
  },

  // ── Valid Parentheses ──────────────────────────────────────────────────────
  {
    problemId: "valid-parentheses",
    minHintLevel: 1,
    source: "curated/valid-parentheses/l1-nudge.md",
    title: "Most recent unmatched opener",
    content:
      "Notice that whenever you encounter a closing bracket, it only needs to match the most recently opened bracket that has not been closed yet."
  },
  {
    problemId: "valid-parentheses",
    minHintLevel: 2,
    source: "curated/valid-parentheses/l2-concept.md",
    title: "LIFO Stack pattern",
    content:
      "Bracket matching follows Last-In, First-Out (LIFO) order, which makes a Stack the natural data structure for tracking open delimiters."
  },
  {
    problemId: "valid-parentheses",
    minHintLevel: 3,
    source: "curated/valid-parentheses/l3-direction.md",
    title: "Push openers, pop and verify closers",
    content:
      "Scan left to right: record opening brackets as you see them, and when you hit a closing bracket, verify the most recent opener matches it. At the end, confirm no openers remain unclosed."
  },
  {
    problemId: "valid-parentheses",
    minHintLevel: 4,
    source: "curated/valid-parentheses/l4-algorithm.md",
    title: "Stack validation steps",
    content:
      "Create an empty stack and a lookup table mapping each closing bracket to its matching opener. For each character: if it is an opener, push it. If it is a closer, return false if the stack is empty or the popped top does not equal the expected opener. After the loop, return true only if the stack is empty."
  },

  // ── Binary Search ──────────────────────────────────────────────────────────
  {
    problemId: "binary-search",
    minHintLevel: 1,
    source: "curated/binary-search/l1-nudge.md",
    title: "Exploit sorted order",
    content:
      "Since the input is already sorted, think about how inspecting the middle element lets you rule out half of the remaining candidates in a single comparison."
  },
  {
    problemId: "binary-search",
    minHintLevel: 2,
    source: "curated/binary-search/l2-concept.md",
    title: "Binary Search & loop invariants",
    content:
      "This uses Binary Search (divide-and-conquer on a monotonic range) to achieve O(log n) time. Pay close attention to whether your search bounds are inclusive [left, right] or half-open [left, right)."
  },
  {
    problemId: "binary-search",
    minHintLevel: 3,
    source: "curated/binary-search/l3-direction.md",
    title: "Shrinking inclusive bounds",
    content:
      "Maintain left and right pointers at the ends of the candidate range. Compare the midpoint against the target and move either left past mid or right before mid so the range strictly shrinks every iteration."
  },
  {
    problemId: "binary-search",
    minHintLevel: 4,
    source: "curated/binary-search/l4-algorithm.md",
    title: "Inclusive binary search algorithm",
    content:
      "Set left = 0 and right = length - 1. While left <= right: compute mid = left + floor((right - left) / 2). If nums[mid] == target, return mid. If nums[mid] < target, set left = mid + 1; else set right = mid - 1. Return -1 if the loop ends."
  },

  // ── Maximum Subarray ───────────────────────────────────────────────────────
  {
    problemId: "maximum-subarray",
    minHintLevel: 1,
    source: "curated/maximum-subarray/l1-nudge.md",
    title: "When to restart a running sum",
    content:
      "As you scan left to right, ask yourself: if the sum of the subarray ending just before the current element is negative, does carrying it forward help or hurt?"
  },
  {
    problemId: "maximum-subarray",
    minHintLevel: 2,
    source: "curated/maximum-subarray/l2-concept.md",
    title: "Kadane's Algorithm / 1D Dynamic Programming",
    content:
      "This is a classic 1D Dynamic Programming / greedy scan problem (Kadane's algorithm), tracking the best subarray ending at the current index."
  },
  {
    problemId: "maximum-subarray",
    minHintLevel: 3,
    source: "curated/maximum-subarray/l3-direction.md",
    title: "Extend vs. start fresh",
    content:
      "Keep two variables: the best sum ending at the current position and the global maximum seen so far. At each element, either extend the previous subarray or start a new one at the current element."
  },
  {
    problemId: "maximum-subarray",
    minHintLevel: 4,
    source: "curated/maximum-subarray/l4-algorithm.md",
    title: "Kadane's algorithm steps",
    content:
      "Initialize currentSum = nums[0] and bestSum = nums[0]. For each element x from index 1 onward: set currentSum = max(x, currentSum + x), then set bestSum = max(bestSum, currentSum). Return bestSum. Initializing with nums[0] handles all-negative arrays."
  },

  // ── Merge Intervals ────────────────────────────────────────────────────────
  {
    problemId: "merge-intervals",
    minHintLevel: 1,
    source: "curated/merge-intervals/l1-nudge.md",
    title: "Order intervals before comparing",
    content:
      "Consider how much easier it becomes to tell whether two intervals overlap if they are arranged in a predictable order first."
  },
  {
    problemId: "merge-intervals",
    minHintLevel: 2,
    source: "curated/merge-intervals/l2-concept.md",
    title: "Sort-and-sweep interval merging",
    content:
      "Sorting by start time turns arbitrary interval overlap checks into a single linear sweep comparing each interval against the last merged interval."
  },
  {
    problemId: "merge-intervals",
    minHintLevel: 3,
    source: "curated/merge-intervals/l3-direction.md",
    title: "Compare start with previous end",
    content:
      "Sort intervals by their start coordinate. Walk through them: if the next interval starts at or before the current merged interval ends, extend the end; otherwise start a new interval."
  },

  // ── Reverse Linked List ────────────────────────────────────────────────────
  {
    problemId: "reverse-linked-list",
    minHintLevel: 1,
    source: "curated/reverse-linked-list/l1-nudge.md",
    title: "Save the next link before overwriting",
    content:
      "If you redirect a node's next pointer immediately, what happens to your reference to the rest of the list?"
  },
  {
    problemId: "reverse-linked-list",
    minHintLevel: 2,
    source: "curated/reverse-linked-list/l2-concept.md",
    title: "Three-pointer iterative reversal",
    content:
      "Iterative linked-list reversal uses three pointers (prev, curr, nextTemp) to rewire links in O(1) extra space without losing the remaining nodes."
  },
  {
    problemId: "reverse-linked-list",
    minHintLevel: 3,
    source: "curated/reverse-linked-list/l3-direction.md",
    title: "Stepwise pointer advance",
    content:
      "Start prev at null and curr at head. In each step, save curr.next, point curr.next back to prev, then advance prev and curr forward by one node."
  },

  // ── General Problem-Solving Heuristics (fallback / cross-problem) ──────────
  {
    problemId: "general",
    minHintLevel: 1,
    source: "curated/general/l1-edge-cases.md",
    title: "Trace small inputs and boundaries",
    content:
      "Try tracing your code by hand on the smallest possible input (empty input, single element, or duplicate values) to spot where your assumptions diverge from the problem."
  },
  {
    problemId: "general",
    minHintLevel: 2,
    source: "curated/general/l2-complexity.md",
    title: "Trade space for time",
    content:
      "If your current solution uses nested loops to repeatedly search for information, consider whether precomputing or caching results in a hash map, set, or prefix structure can eliminate the inner scan."
  },
  {
    problemId: "general",
    minHintLevel: 3,
    source: "curated/general/l3-invariants.md",
    title: "Check loop invariants and off-by-one bounds",
    content:
      "Verify what remains true at the start of every loop iteration (your invariant), and double-check inclusive vs. exclusive index bounds and base-case initialization."
  }
];

const PROBLEM_MATCHERS = [
  { id: "two-sum", patterns: [/two\s*sum/i, /indices of the two numbers/i, /add up to target/i] },
  { id: "valid-parentheses", patterns: [/valid\s*parentheses/i, /brackets.*valid/i, /open brackets must be closed/i] },
  { id: "binary-search", patterns: [/binary\s*search/i, /sorted.*target.*log\s*n/i, /o\(log\s*n\)/i] },
  { id: "maximum-subarray", patterns: [/maximum\s*subarray/i, /largest\s*sum.*contiguous/i, /kadane/i] },
  { id: "merge-intervals", patterns: [/merge\s*intervals/i, /overlapping\s*intervals/i] },
  { id: "reverse-linked-list", patterns: [/reverse\s*(a\s*)?linked\s*list/i, /singly\s*linked\s*list.*reverse/i] }
];

/**
 * Infer a canonical problemId slug from pasted problem text so Atlas Vector Search
 * can pre-filter curated notes for that problem (falling back to "general").
 */
export function inferProblemId(problemText = "") {
  const text = String(problemText || "").trim();
  for (const entry of PROBLEM_MATCHERS) {
    if (entry.patterns.some((re) => re.test(text))) {
      return entry.id;
    }
  }
  return "general";
}
