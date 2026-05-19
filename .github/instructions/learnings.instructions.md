---
description: Cross-session learnings and pitfalls discovered during development of this project.
---

# Learnings

## PowerShell + glab: use a variable for multi-line descriptions with backticks

When passing a description to `glab mr create` or `glab mr update --description`, **never interpolate the string directly on the command line in PowerShell**. The backtick (`` ` ``) is PowerShell's escape character, so any backtick-wrapped code in the description (e.g., `` `version_tag` ``) gets silently consumed, leaving broken formatting in GitLab.

**Wrong:**
```powershell
glab mr create --description "adds `version_tag` column"
```

**Right — read the description from a file into a variable first:**
```powershell
$desc = Get-Content "path\to\description.md" -Raw
glab mr create --description $desc
```

Write the description to a temp file, read it into a variable, then pass the variable. Clean up the temp file afterward. This preserves all backticks and special characters exactly.
