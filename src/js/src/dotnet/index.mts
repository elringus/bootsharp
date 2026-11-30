// Modules under the 'src/dotnet' folder are copied when building the C# solution.

import type { ModuleAPI } from "./dotnet.g.d.ts";
import * as dotnet from "./dotnet.js";

export type * from "./dotnet.g.d.ts";
export type { MonoConfig as RuntimeConfig } from "./dotnet.g.d.ts";

export const app = dotnet as unknown as ModuleAPI;
