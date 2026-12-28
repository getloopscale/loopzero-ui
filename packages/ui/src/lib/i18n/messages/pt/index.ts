import { agent } from "./agent.js";
import { bot } from "./bot.js";
import { card } from "./card.js";
import { chat } from "./chat.js";
import { code } from "./code.js";
import { data } from "./data.js";
import { form } from "./form.js";
import { shell } from "./shell.js";
import { slide } from "./slide.js";

/** Every word the components bring with them, in Brazilian Portuguese. */
export const ptMessages = {
  ...agent,
  ...bot,
  ...card,
  ...chat,
  ...code,
  ...data,
  ...form,
  ...shell,
  ...slide,
};
