import {Config} from "@remotion/cli/config";

Config.setOverwriteOutput(true);
Config.setEntryPoint("src/index.ts");
// The picture is rendered nearly lossless and without sound. tools/finish.py adds the mix and makes the file you post,
// so a change to the sound never needs a new render.
