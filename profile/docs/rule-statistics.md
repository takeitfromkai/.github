[Kai](../README.md) / Content platform · [Русский](rule-statistics.ru.md)

# When may a rule ban an idea?

Three posts based on the same idea performed poorly in a row. Drop it? That sounds sensible, so I made the rule prove itself on past posts before it could block anything.

## Why the usual test lies

Say one account is weak at everything and all the "tired" ideas happened to run there. Pooled together, tired ideas look worse. On the weaker account, none of the posts succeeded.

```text
weak account holds all 12 cases, 0 hits
pooled Fisher     p = 0.0232   ban
within accounts   p = 1.0000   no evidence
```
*Synthetic data, same functions as in production.*

I compute a distribution for each account and combine them by convolution. For comparison, I first run Fisher’s exact test on the pooled counts.

```python
from collections import defaultdict
from math import comb

def stratified_less(groups, observed):
    # groups: (posts, hits, flagged) per account
    dist = {0: 1.0}
    for n, hits, flagged in groups:
        step = defaultdict(float)
        lo = max(0, hits - (n - flagged))
        hi = min(hits, flagged)
        for total, w in dist.items():
            for k in range(lo, hi + 1):
                step[total + k] += (w * comb(flagged, k)
                    * comb(n - flagged, hits - k)
                    / comb(n, hits))
        dist = step
    return sum(w for t, w in dist.items() if t <= observed)

groups = [(40, 0, 12), (40, 20, 0)]
observed = 0
pooled = [tuple(map(sum, zip(*groups)))]
print(f"pooled      p = {stratified_less(pooled, observed):.4f}")
print(f"stratified  p = {stratified_less(groups, observed):.4f}")
```

## The switch

A warning becomes a ban at p < 0.1 with at least 10 cases:

```text
ideas recover after 3 weak runs     12 cases  p=0.52  WARN
ideas stay dead after 3 weak runs   12 cases  p=0.006 BLOCK
same, only 9 cases                   9 cases  p=0.012 WARN
```

On real posts in December 2026 there are 14 cases and p = 0.79. The rule stays a warning. Of 13 hypotheses on file none is confirmed and six didn't hold up.

## What a statistician will object to

- The test reruns on every update. On pure noise it would switch the ban on at least once in 17 to 21% of simulated histories. The next run can switch it off again, but there's no correction for repeated looks yet.
- There's no correction for testing 13 hypotheses either.
- The replay uses today's numbers for old posts, not the numbers known at the time.
