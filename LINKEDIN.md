For Future Interns Cyber Security Task 1 (2026), I built WebGuard and used it to review the homepage of a website I own.

One detail changed how I think about security reports. My saved observation and the HTTP response carried different timestamps. I could reproduce the difference by entering a GMT time in a local-time field. I kept both records and documented what I could verify.

I reviewed three low-severity gaps in the response headers and proposed fixes for HTTPS enforcement, content policy and page embedding. The assessment covered a single response, so I kept the conclusions specific to that evidence.

I built the local dashboard with React, TypeScript, Express and SQLite. It links each finding to sanitized evidence and records the reason behind each review decision.

My project and redacted report are at https://github.com/anshupeter/FUTURE_CS_01

#FutureInterns #CyberSecurity #WebSecurity #OWASP #TypeScript
