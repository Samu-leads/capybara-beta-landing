#!/bin/bash
# Double-click this file to view the Capybara Uprising beta landing page.
# Keep the Terminal window open while you look at it. Press Ctrl+C to stop.
cd "$(dirname "$0")" || exit 1

PORT=8765
while lsof -i ":$PORT" >/dev/null 2>&1; do
  PORT=$((PORT + 1))
done

echo "Opening the beta landing page at http://localhost:$PORT ..."
echo "Keep this window open while you review. Press Ctrl+C when you're done."
python3 -m http.server "$PORT" >/dev/null 2>&1 &
SERVER_PID=$!
sleep 1
open "http://localhost:$PORT/"
wait $SERVER_PID
