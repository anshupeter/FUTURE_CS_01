# Submission checklist
Public GitHub repository: README, report/Vulnerability-Assessment.pdf, evidence/public/ redacted artifacts, optional source and docs. Keep .env, database, private evidence, node_modules and builds ignored. Review screenshots and git history for secrets; do not publish client weaknesses without permission. Use owned demo or approved disclosure target.
```bash
git init
git add .
git diff --cached --stat
git diff --cached
git commit -m "Add read-only website assessment project"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```
Create the repository on GitHub first; inspect binary artifacts separately before committing.
## LinkedIn draft (after completion)
I completed Cyber Security Task 1 (2026) with Future Interns, developing WebGuard, a read-only website vulnerability assessment workflow. I reviewed authorized public-facing configuration, documented evidence, classified verified risks and prepared business-friendly remediation recommendations. [Add actual outcome and approved demo/client context.] The dashboard organizes evidence and review status to simplify reporting. GitHub: [URL]. #FutureInterns #CyberSecurity #VulnerabilityAssessment #OWASP
Do not imply an agency client if none exists; say self-directed demo. Share only approved redacted screenshots.
