# Apollo 11 widget

An 8-bit pixel-art Home Screen widget that follows the Apollo 11 mission from liftoff to splashdown, built for Claude widgets on iPhone and iPad (iOS 26.4 or later).

## How it works

- The mission starts at liftoff when the widget is first added.
- It runs through 13 stages: liftoff, staging, Earth orbit, Moon burn, docking with Eagle, coasting, lunar orbit, landing, moonwalk, Moon liftoff, heading home, re-entry and splashdown.
- Every stage lasts the same time, about 15 hours, so one trip takes Apollo 11's real 195 h 18 min. After splashdown it starts again.
- The picture changes about every 5 hours, 3 frames per stage. The T+ mission clock shows the real Apollo 11 time for each moment.

## Sizes

- **Small and medium:** the pixel scene, the stage name and the mission clock. Medium also shows 13 progress squares.
- **Large:** the scene plus a list of the stages with the time each one starts.
- **Extra large and iPad:** a bigger scene, the mission day, the splashdown date and the list of stages.
- **Lock Screen:** a stage gauge, a line with a progress bar, or one line of text.

## Files

- `widget.js`: the widget code. The pixel scenes are drawn in code, with no images.
- `widget.json`: the widget's name, look and update settings.
