# 4. Rewrite the parsed YAML, not the text

A fix that loses comments or reorders keys will not be committed. Regex edits on YAML break on block scalars, quotes and anchors.

The rewrite edits the `yaml` library's document tree, which keeps comments, key order and most formatting, then prints it with flow lists unpadded and lines unwrapped. Inside block scalars (scripts), it replaces expressions in the string and swallows the quotes around them so `"${{ x }}"` becomes `"${X}"` rather than `""${X}""`. Documents with YAML errors are passed through as they were pasted, sliced from the source by document range.

Pins are only marked, with a comment on the line, because finding a tag's commit needs the network. Splitting a `pull_request_target` or `workflow_run` workflow in two is described in the finding rather than attempted.
