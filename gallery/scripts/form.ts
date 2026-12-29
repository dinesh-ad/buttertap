import { FORMS } from "../lib/copy-as.ts";
import { Setting } from "./setting.ts";

/** The form in which designs are copied: one choice for every page. */
export const form = new Setting("buttertap-form", FORMS, "html");
