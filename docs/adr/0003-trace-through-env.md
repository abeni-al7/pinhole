# 3. Trace outsider text through env, not only direct expressions

The usual fix for script injection is to move the expression into `env:` and read the variable. That is safe only if the script reads it as a shell variable (`"$TITLE"`). Writing `${{ env.TITLE }}` in the script puts the text straight back into the code.

So a value set from an outsider field at workflow, job or step level marks that variable as tainted, and `${{ env.X }}` in a script counts as the same flow. Reading `$X` in the shell is not flagged. Values written to `$GITHUB_ENV` or step outputs at run time are not followed; that would need running the script.
