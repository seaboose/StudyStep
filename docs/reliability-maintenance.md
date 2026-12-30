# Reproducing a bad key without changing a learner's app

Swapping the before and after destinations in a copy of the timing module broke two of four targeted tests. All four passed after the edit was reversed. The repaired copy matched the original module by hash, and the checkout stayed unchanged.

A Node loader redirects just that module so the regression run uses the ordinary key and review functions. Each rehearsal saves the repair and both test logs in a new artifact directory. It requires no learner profile, model call or merge.

The Windows and Linux developer jobs run this rehearsal separately from the consumer release checks. Because it repeats one known defect, the result can’t predict how often a repair would work on an unfamiliar failure.
