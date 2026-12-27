# Security Policy

Secure DNS Manager stores data people expect to stay private, so security reports are very welcome. Thank you for taking the time.

## Supported versions

Security fixes go into the latest version of the `main` branch, which is also what runs at [dns.quimalborch.com](https://dns.quimalborch.com/). If you host your own instance, [keep it up to date](README.md#updating).

| Version | Supported |
| --- | --- |
| Latest `main` | Yes |
| Older commits and modified copies | No |

## Reporting a vulnerability

**Please don't open a public issue, discussion or pull request for a security problem.**

[**Report it privately on GitHub**](https://github.com/quimalborch/secure-dns-manager/security/advisories/new). Only you and the maintainer can see the report.

It helps to include:

- What the problem is and what an attacker could do with it
- Steps to reproduce it, or a proof of concept
- The commit you tested, and whether it was your own instance or the hosted one
- Any fix or workaround you have in mind

Never include real passwords, session cookies, anondns.net tokens or other people's data. Use a test vault instead.

## What to expect

This project is maintained by one person, so these are goals rather than guarantees:

1. **Within 7 days:** a first reply confirming the report was received.
2. **Within 14 days:** an assessment of whether it's a vulnerability and how serious it is.
3. **After that:** updates until it's fixed, with priority given to the most serious problems.

Please keep the details private until a fix is available, so people have time to update. Once it's out, you'll be credited in the advisory unless you'd rather stay anonymous. There is no paid bug bounty.

## Scope

**Of particular interest**

- Reading, changing or deleting records in someone else's vault
- Recovering a password, key or readable record from the contents of the database
- Weaknesses in key derivation, encryption or session handling
- Injection, cross-site scripting or cross-site request forgery
- Leaks of passwords, tokens or decrypted records through logs, errors or responses

**Already known, or outside this project**

- [Documented limits](README.md#how-it-stays-private): encryption happens on the server, there's no built-in rate limiting, and two people who choose the same password open the same vault. Ideas for improving these are welcome as regular issues.
- Vulnerabilities in anondns.net itself. Please report those to [anondns.net](https://anondns.net/).
- Problems caused by how a particular instance is set up, such as running it without HTTPS
- Reports from automated scanners that don't show a real impact

## Testing responsibly

Whenever possible, test on [your own instance](README.md#self-hosting). On the hosted one:

- Use only vaults you created
- Don't run denial-of-service, password-guessing or high-volume automated tests
- Don't access, change or keep other people's data. If you come across any, stop and report it
- Don't register large numbers of names at anondns.net, which is an independent service

Research carried out in good faith and within this policy is welcome, and the maintainer won't pursue legal action over it.
