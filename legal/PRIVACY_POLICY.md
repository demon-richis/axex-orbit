# AxexOrbit Privacy Policy

Effective date: 2026-12-12
Last updated: 2026-12-12
Version: 2.0

## Summary

AxexOrbit is the captcha used by the Axex verification portal for higher-risk verification requests. It is designed to keep as little information as possible. It checks how you answer a short visual puzzle, tells the portal whether you passed, and stores only the identifiers it needs to stop the same result from being used twice. It does not intentionally store IP addresses, raw mouse or touch paths, browser fingerprints, or challenge images. We do not sell personal information and we do not use it for advertising.

This policy covers AxexOrbit only. The Axex Bot, the verification portal, and the account-intelligence service have their own privacy documents, listed in the Axex Legal Documents overview.

## 1. Who we are

AxexOrbit is operated by Demon, from India ("we", "us", "Axex"). Contact: axex.support@gmail.com.

## 2. What AxexOrbit processes

| Category | What it is | How it is handled |
| --- | --- | --- |
| Session and challenge details | Your Discord user ID and the server ID for the request, the difficulty, the number of rounds, a challenge ID, and the issue time | Carried inside signed, time-limited tokens that the portal and AxexOrbit exchange. Not kept as a user profile. |
| Your answer | The shape you picked | Checked on the server and not kept after the check |
| Interaction data | A sequence of pointer or touch positions and times from your interaction, the pointer type (touch or mouse), and whether the browser marked the input as a genuine user event | Scored on the server to judge whether the interaction looks human. It is not stored. Only a numeric behavior score goes into the signed result for the portal. |
| Used-token identifiers | Identifiers for the session, challenge, and pass tokens, and when they expire | Stored in PostgreSQL so that a token cannot be reused (replay protection). Expired rows are removed periodically. |
| Rate-limit information | A short-lived count of requests per connection and per token | Held in temporary memory with a bounded size. It can involve your IP address, but only transiently, and it is not written to the database. |
| Technical logs | A request ID and a coarse reason when a request is rejected | Authorization headers and cookies are removed from logs. Logs do not contain challenge answers or interaction data. |
| Service metrics (if turned on) | Counters of challenges created, passed, failed, and replayed, and response-time statistics | Aggregate numbers only, not tied to a person. |

The challenge pictures are generated as images, and the browser receives only pixels. The positions and identity of the target are not sent to your browser.

AxexOrbit does not ask for your Discord password, does not use advertising or tracking cookies, and does not use browser storage to track you.

## 3. How we use the information

We use it to:

- Decide whether a challenge was passed by a person.
- Stop automated tools and replayed results.
- Return a signed pass or fail result to the verification portal.
- Keep the service secure, working, and reliable.

## 4. Who receives the information

- The Axex verification portal, which receives the signed result, including the behavior score and challenge ID, so it can continue your verification. The portal's own privacy policy explains what it does next.
- Our hosting and database providers, which process data to run AxexOrbit for us.
- Authorities, where we are required by law or to protect rights, safety, or security.

We do not give information to third parties for their own marketing.

## 5. How long we keep information

| Information | Retention |
| --- | --- |
| Signed session, challenge, and pass tokens | Short-lived. They expire quickly and are time-limited. |
| Used-token identifiers in PostgreSQL | Kept until the token expires, then removed periodically |
| Interaction data and answers | Not stored |
| Rate-limit information | Temporary, in memory only |
| Technical logs | Kept by our hosting provider for its normal log period. They contain request IDs and coarse reasons only. |
| Metrics | Aggregate only |

Information about the outcome of your verification, such as pass or fail, is kept by the verification portal and the Axex Bot, and is covered by their policies.

## 6. Security

AxexOrbit uses signed tokens with rotating keys, constant-time comparisons, replay protection in PostgreSQL, a secret key between the portal and the service, strict origin and security headers, request size limits, rate limits, and generic error messages to the client. Detailed rejection reasons stay on the server. No system is completely secure, and we cannot promise that every attack will be prevented.

## 7. Automated decisions

AxexOrbit decides automatically whether a challenge was passed. It can be wrong and can reject a real person. A failed challenge is not a final decision about your access. The server's moderators decide, based on the server's settings, and you can ask them for a review using your case ID. You can also contact us. The widget has a Need help option for people who cannot complete the puzzle.

## 8. Your choices and rights

AxexOrbit keeps very little that can be tied to you, and most of what it handles expires on its own. You can still ask about information connected to AxexOrbit, or about an automated decision, by following the Axex Data Requests and Deletion process or writing to axex.support@gmail.com. Please include your case ID and Discord user ID if you are comfortable sharing them. You can also stop at any time by closing the page; no result will be sent for an unfinished challenge.

## 9. Children

AxexOrbit is not directed at children. You must meet Discord's minimum age to use Discord. If you believe a child's information was handled inappropriately, contact us and we will look into it.

## 10. International processing

AxexOrbit and its providers may process information in countries other than the one where you live. By using it you understand that information can be processed outside your country.

## 11. Changes

We may update this policy when AxexOrbit, our providers, or the law change. The current version always shows its effective date and version.

## 12. Contact

Privacy questions and requests: axex.support@gmail.com

Support: [Support Discord server](https://discord.gg/Z7egNYmTYv)

Operator: Demon, India

## Changelog

- 2026-12-12 (v2.0): New separate privacy policy for AxexOrbit.
