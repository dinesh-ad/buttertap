import { COLOURS } from "../lib/recolour.ts";
import { Setting } from "./setting.ts";

/** The colour of every design: one choice for the previews and for what is copied. */
export const colour = new Setting("buttertap-colour", COLOURS, "original");
