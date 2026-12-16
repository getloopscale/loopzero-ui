---
"loopzero-ui": minor
---

A `UIMessage` from AI SDK 7 can be passed to `AgentStreamItem`, `ChatMessage` and the other message props without an adapter ([#18](https://github.com/getloopscale/loopzero-ui/issues/18)). The part union now includes `SteeringMessageUIPart` (`type: "steering-message"`), the message a user sends while the agent runs. `ChatMessage` renders its text and file parts inside a bordered block, `partRenderers["steering-message"]` replaces that block, and `isSteeringMessageUIPart` is exported with the other part guards.
