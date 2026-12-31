# Setup (everything here is free)

## 1. Download
| What | Where | Note |
|---|---|---|
| Google Antigravity (free plan) | antigravity.google | Gemini models only, weekly limit |
| Node.js 24 LTS | nodejs.org | runs the website |
| Blender | blender.org | open it while the agent works |
| uv | docs.astral.sh/uv | runs the Blender connector |
| Git | git-scm.com | save a checkpoint after each phase |

## 2. Install (terminal, inside this folder)
```
npm install
npx playwright install chromium
uvx mcp-for-blender install-addon
```
Blender: Edit > Preferences > Add-ons > enable "MCP for Blender".
In the 3D viewport press N, open the MCP for Blender tab, start the server.

## 3. Connect Antigravity
Open this folder. `.agents/mcp_config.json` is already filled in.
If the server does not show up, copy its contents into `~/.gemini/config/mcp_config.json`
(Windows: `%USERPROFILE%\.gemini\config\mcp_config.json`) and restart.
On Windows, if `uvx` is not found, put the full path to `uvx.exe` in "command".

## 4. Start
Pick the Gemini model your free plan offers, copy your two reference videos into `refs/`,
then type: `Read BRIEF.md and the images in refs/. Do Phase 1 only, then stop.`
