# 1. No server; links carry the workflows in the fragment

Workflows show how a company builds and deploys, the names of its secrets and its runners. People are reluctant to paste that into a hosted service, and they are right to be.

Everything runs in the page. A shared link compresses the YAML into the part of the URL after `#`, which browsers do not send to the server. The cost is length: a large set of workflows makes a link too long for chat tools, so links stop at 6,000 characters and the page says to share one file at a time.

This also kept the project off the Render workspace, which is at its service limit.
