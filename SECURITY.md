# Security

## Forms

An enquiry has to pass, in this order: the same site as origin, a size limit, an empty trap
field, valid values with no web links, a signed pass that is at least three seconds old and
used once, limits for each connection, and an email domain that exists.

It is then recorded and sent. **The visitor sees "recebido" only after the email service
accepts the message.** If it fails, the form says so, keeps the text and shows the phone number.

- The confirmation email repeats nothing the visitor typed, so the form cannot be used to write to third parties.
- Every message to the firm starts with `[Site]` and carries a reference such as `IK-261224-AB2C`.
- Files are not accepted. Do not add uploads before there is private storage, access control and a deletion policy.
- Connections are counted with a code that changes daily. Addresses are not stored.

## Register

`/registo` lists enquiries and contact links opened. It has one password, sessions of 12 hours, a limit on
attempts and a CSV export. Records are deleted after 12 months, as the privacy page says.
Row level security is on with no policies, so a host that publishes tables shows nothing.

## Headers

Set in `next.config.ts`: content security policy, HSTS, no framing, no sniffing, strict
referrer, no camera, microphone or location. `'unsafe-inline'` stays for scripts because the
pages are built ahead of time.

## What this does not cover

There has been no outside security test. One shared password does not say who changed a
record. The host must overwrite `x-forwarded-for`, as Vercel does, or the limits can be avoided.
The privacy notice needs the firm's legal approval.
