# Reproducing a bad key without changing a learner's app

Swapping the before and after destinations in a copy of the timing module caused two of four targeted tests to fail. After reversing the edit, all four passed. The repaired copy matched the original module by hash, and the checkout stayed unchanged.

A Node loader redirects just that module so the regression run uses the ordinary key and review functions. Each rehearsal saves the repair and both test logs in a new artifact directory. It requires no learner profile, model call or merge.

The Windows and Linux developer jobs run this rehearsal separately from the consumer release checks. The result covers one known defect. It gives no estimate for repairs to unfamiliar failures.
