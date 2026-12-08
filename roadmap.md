# Roadmap

## Latest version and compatibility
- [x] Sophie finale: zoom the existing photo closer while keeping her clear of panels and top controls.
- [x] Keyboard: ArrowDown from a player must skip the new contact link and focus Start; verified with Chromium/Firefox and a regression test.
- [x] Phone plans: keep Review the contract inside the screen at 320/390 pixels for all four clients, preserving its desktop size and centered label.
- [x] Chromium and Firefox: all four journeys completed; phone, tablet, desktop and near-breakpoint layouts checked; fixed plan action rechecked for every client.
- [x] WebKit: all four journeys and 182 viewport checks passed after batching scene fitting, with no layout issues or runtime errors.
- [x] Media: all 87 imported photos, video and audio pointers respond with the expected media type.
- [x] Tests: all 40 tests passed after the final scene-fitting change.
- [ ] Upload the checked source to KaterinaKass/GTA-BELVAL main without overwriting history, and verify the remote files.

Scope: Chromium, Firefox and WebKit browser engines; viewport sizes 320×740, 390×844, 768×1024, 1023×605, 1167×733, 1280×1800 and 844×390. Desktop slide mode fits without scrolling; phones and portrait screens intentionally scroll. Real physical iPhone/Android devices are not covered.
