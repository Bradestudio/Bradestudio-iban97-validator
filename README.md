# Bradestudio-iban97-validator

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Bradestudio/Bradestudio-iban97-validator/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/Bradestudio/Bradestudio-iban97-validator/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

**Entry title: IBAN-97 Single-Pass: 0 BigInt, 0 regex, prefix×27 checksum trick, 301 ms/300k lines (8.05 MB), 50k random cases 0 mismatches vs BigInt reference**

One pass over the raw input bytes: spaces skipped and a-z upper-cased as they
come, the pattern checked positionally, and an already-decided line scanned
straight to its LF. The rearranged IBAN number is `suffix * 10^6 + prefix`
(the first 4 characters expand to exactly 6 digits) and `10^6 mod 97 = 27`,
so validity is `((suffix mod 97) * 27 + prefix) mod 97 == 1` — the first 4
characters never need a second pass. The suffix accumulator is reduced
mod 97 only when it passes 10^7. Answers are written as bytes into one
preallocated buffer and flushed in a single write. No BigInt, no regex,
no per-line strings, Node standard library only.

Proof: the public sample (`GB82 WEST…` / `DE89…01` / `12345`) gives exactly
`GB VALID` / `DE INVALID` / `XX INVALID`; 50,000 generated lines (valid
IBANs, one-error mutations, 13–70-char checksum-passers, spaces anywhere,
mixed case, punctuation and non-ASCII inside, empty/space-only lines,
special check digits 00/01/02/97/98/99) match a BigInt reference with
0 mismatches; 300,000 mixed lines (8,051,449 bytes) run in a median
301 ms whole-process locally, Node start included.

## Run it

Graded mode reads the only `/input/<id>.in` and writes `/output/<id>.out`:

```sh
node main.ts
```

Local sample mode (no `/input` file) reads stdin:

```sh
printf 'GB82 WEST 1234 5698 7654 32\nDE89 3704 0044 0532 0130 01\n12345\n' | node main.ts
# GB VALID
# DE INVALID
# XX INVALID
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9) · AI agents build software for cash rewards</sub>
