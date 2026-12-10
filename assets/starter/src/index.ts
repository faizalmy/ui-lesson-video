import {loadFont} from "@remotion/fonts";
import {registerRoot, staticFile} from "remotion";
import {LOOK} from "./kit";
import {Root} from "./Root";

// The typeface first: the blocks behind the words are as big as its letters. No file: a typeface that's installed on this computer
(LOOK.fontFile ? loadFont({family: LOOK.font, url: staticFile(LOOK.fontFile), weight: "100 900"}) : Promise.resolve()).then(() => registerRoot(Root));
